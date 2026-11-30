import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { withAllowedOrigin } from '../_shared/cors.ts';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(withAllowedOrigin(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Use service role key to bypass RLS since we verify auth ourselves
  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  try {
    console.log("Starting checkout process...");

    // Auth is optional — guests can checkout without signing in
    let userId: string | null = null;
    let userEmail: string | null = null;

    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data: { user }, error: authError } = await supabaseClient.auth.getUser(token);

      if (!authError && user) {
        userId = user.id;
        userEmail = user.email || null;
        console.log("Authenticated user:", userEmail);
      }
    }

    const { cartItems, shippingAddress, guestEmail, couponCode, discountAlreadyApplied } = await req.json();

    // Use authenticated email or fall back to guest email from form
    const email = userEmail || guestEmail;
    if (!email) {
      throw new Error("Email is required for checkout");
    }

    if (!cartItems || cartItems.length === 0) {
      throw new Error("Cart is empty");
    }

    console.log("Checkout email:", email, "| User ID:", userId || "GUEST");

    // Calculate subtotal and automatic promotional discount (BFCM 25% Off Sitewide vs. Storewide Buy 3, Get 1 Free — best offer applied automatically, non-stacking)
    const unitPrices: number[] = [];
    for (const item of cartItems) {
      const p = Number(item.price) || 0;
      const q = Math.max(1, Number(item.quantity) || 1);
      for (let i = 0; i < q; i++) {
        unitPrices.push(p);
      }
    }
    unitPrices.sort((a, b) => a - b);
    const subtotalAmount = Number(unitPrices.reduce((sum, p) => sum + p, 0).toFixed(2));
    const freeItemsCount = Math.floor(unitPrices.length / 4);
    const rawBogoDiscount = Number(
      unitPrices.slice(0, freeItemsCount).reduce((sum, p) => sum + p, 0).toFixed(2)
    );

    // BFCM 25% Off Sitewide technical expiration: Dec 1, 2026 at 12:00 a.m. America/Los_Angeles (2026-12-01T08:00:00.000Z)
    const BFCM_EXPIRATION_UTC_MS = Date.UTC(2026, 11, 1, 8, 0, 0, 0);
    const bfcmActive = Date.now() < BFCM_EXPIRATION_UTC_MS;
    const bfcm25Discount = bfcmActive ? Number((subtotalAmount * 0.25).toFixed(2)) : 0;

    const promoDiscount = discountAlreadyApplied ? 0 : Math.max(bfcm25Discount, rawBogoDiscount);
    const activePromoLabel =
      discountAlreadyApplied
        ? null
        : bfcmActive && bfcm25Discount >= rawBogoDiscount
        ? "Cyber Monday 25% Off Sitewide"
        : rawBogoDiscount > 0
        ? "Buy 3, Get 1 Free"
        : null;

    let totalAmount = Number(Math.max(0, subtotalAmount - promoDiscount).toFixed(2));
    const discountRatio = subtotalAmount > 0 ? totalAmount / subtotalAmount : 1;

    const isTestPurchase = couponCode?.trim().toUpperCase() === "TESTPURCHASE";
    if (isTestPurchase) {
      console.log("Applying TESTPURCHASE coupon discount. Setting totalAmount to 0.50 USD");
      totalAmount = 0.50;
    }


    // Create order in database FIRST to avoid Stripe metadata size limits
    const { data: orderData, error: orderError } = await supabaseClient
      .from("orders")
      .insert({
        user_id: userId,
        email: email,
        total_amount: totalAmount,
        shipping_address: shippingAddress,
        status: "pending",
      })
      .select()
      .single();

    if (orderError || !orderData) {
      console.error("Failed to create order:", orderError);
      throw new Error("Failed to create order in database");
    }

    console.log("Order created:", orderData.id);

    // Helper to extract URL string from various formats
    const extractUrl = (value: any): string | null => {
      if (!value) return null;
      if (typeof value === 'string') {
        if (value === '[object Object]') return null; // Already stringified object
        return value;
      }
      if (typeof value === 'object') {
        return value.src || value.url || value.image_url || null;
      }
      return null;
    };

    // UUID v4 regex for validation
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    // Create order items
    const origin = req.headers.get("origin") || "https://snarkyasshumans.com";
    const orderItems = cartItems.map((item: any) => {
      // Extract design image URL - ensure it's a string, not an object
      let designUrl = extractUrl(item.designImageUrl) || extractUrl(item.artworkUrl);

      // Fallback to image if it's a valid string URL
      if (!designUrl) {
        const imageUrl = extractUrl(item.image);
        if (imageUrl && !imageUrl.startsWith('data:')) {
          designUrl = imageUrl;
        }
      }

      // Make relative URLs absolute so Printify can access them
      if (designUrl && !designUrl.startsWith('http') && !designUrl.startsWith('data:')) {
        designUrl = `${origin}${designUrl.startsWith('/') ? '' : '/'}${designUrl}`;
      }

      // Validate product_id is a real UUID to avoid FK constraint failures
      const productId = item.productId && UUID_RE.test(item.productId) ? item.productId : null;

      console.log(`Order item: product_id=${productId}, design URL=${designUrl}`);

      return {
        order_id: orderData.id,
        product_id: productId,
        printify_product_id: item.printifyProductId || "placeholder",
        variant_id: item.variantId || "placeholder",
        quantity: item.quantity,
        price: item.price,
        design_image_url: designUrl,
      };
    });

    const { error: itemsError } = await supabaseClient
      .from("order_items")
      .insert(orderItems);

    if (itemsError) {
      console.error("Failed to create order items:", JSON.stringify(itemsError));
      throw new Error(`Failed to create order items: ${itemsError.message || itemsError.code}`);
    }

    console.log("Order items created");

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Check if customer exists
    const customers = await stripe.customers.list({ email: email, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      console.log("Found existing customer:", customerId);
    }

    // Convert cart items to Stripe line items using dynamic price_data
    // This supports all product types without needing pre-created Stripe price IDs
    let lineItems;
    if (isTestPurchase) {
      // Create a single consolidated line item for the test checkout to guarantee total is exactly $0.50
      // This prevents potential stripe issues with minimum amount checks and fractional cent adjustments
      const titleDescription = cartItems.length === 1 
        ? `${cartItems[0].title || "Custom Product"} (TESTPURCHASE)` 
        : "Test Purchase Discounted Order";
        
      lineItems = [{
        price_data: {
          currency: "usd",
          product_data: {
            name: titleDescription,
          },
          unit_amount: 50, // 0.50 USD in cents
        },
        quantity: 1,
      }];
    } else {
      lineItems = cartItems.map((item: any) => {
        const rawUnitCents = Math.round((Number(item.price) || 0) * 100);
        const discountedUnitCents = Math.max(1, Math.round(rawUnitCents * discountRatio));
        const promoSuffix = activePromoLabel ? ` (${activePromoLabel})` : "";

        return {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${item.title || "Custom Product"}${promoSuffix}`,
            },
            unit_amount: discountedUnitCents,
          },
          quantity: item.quantity,
        };
      });
    }

    console.log("Line items:", lineItems);

    // Only store order ID in metadata (stays well under 500 char limit)
    const metadata = {
      order_id: orderData.id,
    };

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : email,
      line_items: lineItems,
      mode: "payment",
      success_url: `${req.headers.get("origin")}/order-confirmation/{CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get("origin")}/checkout`,
      metadata,
    });

    console.log("Checkout session created:", session.id);

    // Store Stripe session ID on the order for admin reference
    await supabaseClient
      .from("orders")
      .update({ stripe_session_id: session.id })
      .eq("id", orderData.id);

    return new Response(JSON.stringify({ url: session.url, sessionId: session.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("Error in create-checkout:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
}));
