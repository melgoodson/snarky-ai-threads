import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { AiCustomGiftCTA } from "@/components/AiCustomGiftCTA";
import { Button } from "@/components/ui/button";
import { Gift, Palette, Shirt, Sparkles, Snowflake, ArrowRight } from "lucide-react";

interface HolidayDesign {
  id: string;
  title: string;
  description: string;
  image_url: string;
  category: string;
  vibe: "snarky" | "cozy" | "newyear";
  badge: string;
  price: number;
  originalPrice: number;
}

export const HOLIDAY_DESIGNS: HolidayDesign[] = [
  {
    id: "50d629ae-8be9-4840-a8d4-73f3e32e1922",
    title: "Dear Santa, Just Don't Bring Stupid People",
    description:
      "Cool Santa in sunglasses holding a 'Ho Ho Nope.' mug — crossed-out wish list: peace, money, abs... Nah, just don't bring stupid people.",
    image_url: "/images/designs/holiday-dear-santa-no-stupid-people.png",
    category: "SNARKY SANTA",
    vibe: "snarky",
    badge: "🔥 NEW HOLIDAY DROP",
    price: 15.69,
    originalPrice: 35.69,
  },
  {
    id: "67fb1012-7e34-4fba-937d-27207165165e",
    title: 'Snarky Christmas — Dear Santa... Define "Naughty"',
    description:
      "Rock-on Santa wrapped in Christmas lights with a 'Not a Morning Person' cocoa mug and bold 'Dear Santa... Define Naughty' holiday attitude.",
    image_url: "/images/designs/holiday-snarky-christmas-define-naughty.png",
    category: "SNARKY SANTA",
    vibe: "snarky",
    badge: "🔥 NEW HOLIDAY DROP",
    price: 15.69,
    originalPrice: 35.69,
  },
  {
    id: "4b84d998-d78e-4ffd-9a17-695400245b4b",
    title: "Hot Cocoa, Fuzzy Socks & Christmas Vibes",
    description:
      "Festive snowflake hot cocoa mug piled with marshmallows and candy cane, plaid scarf, fuzzy red socks, cookies, gifts, and Christmas tree.",
    image_url: "/images/designs/holiday-hot-cocoa-christmas-vibes.png",
    category: "COZY CHRISTMAS",
    vibe: "cozy",
    badge: "🎄 HOLIDAY PICK",
    price: 15.69,
    originalPrice: 35.69,
  },
  {
    id: "abad305f-2bd8-40a3-b8a0-7fa06b62bff7",
    title: "Merry Christmas — Joy, Love, Peace & Good Vibes",
    description:
      "Winking Santa giving a thumbs up with a Merry Christmas cocoa mug beside a glowing North Pole signpost of Joy, Love, Peace & Good Vibes.",
    image_url: "/images/designs/holiday-merry-christmas-good-vibes.png",
    category: "FESTIVE CLASSIC",
    vibe: "cozy",
    badge: "🎄 HOLIDAY PICK",
    price: 15.69,
    originalPrice: 35.69,
  },
  {
    id: "eac11d9e-43ac-4c23-b36f-cb88fbaf142d",
    title: "Just a Christmas Girl — Making Memories & Spreading Joy",
    description:
      "Cozy Christmas girl in an oversized red knit sweater and fuzzy snowflake socks sipping from a Merry & Bright mug next to the tree.",
    image_url: "/images/designs/holiday-just-a-christmas-girl.png",
    category: "COZY CHRISTMAS",
    vibe: "cozy",
    badge: "🎄 HOLIDAY PICK",
    price: 15.69,
    originalPrice: 35.69,
  },
  {
    id: "b1d52273-c359-411e-9e42-ace988e97066",
    title: "It's the Most Wonderful Time of the Year — Cozy Snowman",
    description:
      "Cheerful snowman in a Santa hat and plaid scarf holding a snowflake cocoa mug beside a glowing tree, presents, and Christmas Cheer signpost.",
    image_url: "/images/designs/holiday-most-wonderful-time-snowman.png",
    category: "FESTIVE CLASSIC",
    vibe: "cozy",
    badge: "🎄 HOLIDAY PICK",
    price: 15.69,
    originalPrice: 35.69,
  },
  {
    id: "140c70f6-c1d4-41cb-9333-4a2f1e5611cf",
    title: "Happy New Year 2026 — Champagne & Fireworks",
    description:
      "Festive gold and silver glitter 'Happy New Year' celebration artwork with popping champagne, clinking flutes, fireworks, black top hat, midnight clock, and 2026 calendar.",
    image_url: "/images/designs/holiday-happy-new-year-champagne-2026.png",
    category: "NEW YEAR'S",
    vibe: "newyear",
    badge: "🥂 NEW YEAR DROP",
    price: 15.69,
    originalPrice: 35.69,
  },
  {
    id: "b7d46178-0b1e-49d7-9d11-89914e05084e",
    title: "Goodbye 2026, Hello 2027 — Bigger Goals, Less BS",
    description:
      "Bold gold-and-black 'Goodbye 2026, Hello 2027' New Year graphic with a steaming 'New Year. Fresh Vibes. Bigger Goals. Less BS.' coffee mug, golden hourglass, and Less Drama checklist.",
    image_url: "/images/designs/holiday-goodbye-2026-hello-2027-less-bs.png",
    category: "NEW YEAR'S",
    vibe: "newyear",
    badge: "🥂 NEW YEAR DROP",
    price: 15.69,
    originalPrice: 35.69,
  },
  {
    id: "8abc7c74-2132-4bbb-8c4b-5b3e1a4ee065",
    title: "New Year 2027 — New Chapter. Same Me. Just Better.",
    description:
      "Glamorous gold-and-black 'New Year 2027' party graphic with foil balloon numbers, gold disco ball, champagne flute, skyline-fireworks sunglasses, and 'New Chapter. Same Me. Just Better.' lettering.",
    image_url: "/images/designs/holiday-new-year-2027-same-me-just-better.png",
    category: "NEW YEAR'S",
    vibe: "newyear",
    badge: "🥂 NEW YEAR DROP",
    price: 15.69,
    originalPrice: 35.69,
  },
  {
    id: "71b18428-cebb-4d94-8f5d-20fe4eff689d",
    title: "New Year 2027 Cat — Same Me. Bigger Dreams. Less Drama.",
    description:
      "Unbothered cat wearing a glitter 2027 top hat and fireworks sunglasses lounging with a champagne flute alongside bold gold 'New Year 2027 — Same Me. Bigger Dreams. Less Drama.' lettering.",
    image_url: "/images/designs/holiday-new-year-2027-cat-less-drama.png",
    category: "NEW YEAR'S",
    vibe: "newyear",
    badge: "🥂 NEW YEAR DROP",
    price: 15.69,
    originalPrice: 35.69,
  },
];

const Holidays = () => {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<"all" | "snarky" | "cozy" | "newyear">("all");
  const [showOnShirt, setShowOnShirt] = useState(false);

  const snarkyCount = HOLIDAY_DESIGNS.filter((d) => d.vibe === "snarky").length;
  const cozyCount = HOLIDAY_DESIGNS.filter((d) => d.vibe === "cozy").length;
  const newYearCount = HOLIDAY_DESIGNS.filter((d) => d.vibe === "newyear").length;

  const visibleDesigns =
    filter === "all"
      ? HOLIDAY_DESIGNS
      : HOLIDAY_DESIGNS.filter((d) => d.vibe === filter);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Snarky Humans Holidays, Christmas & New Year Collection",
    url: "https://www.snarkyhumans.com/holidays",
    description:
      "Shop Snarky Humans Holiday, Christmas & New Year designs on heavyweight tees, cozy hoodies, mugs, journals, and tote bags. Buy 3, Get 1 Free storewide.",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: HOLIDAY_DESIGNS.map((d, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: d.title,
        url: `https://www.snarkyhumans.com/designs/${d.id}`,
      })),
    },
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>Holiday, Christmas &amp; New Year Shirts | Snarky Humans</title>
        <meta
          name="description"
          content="Shop Snarky Humans Christmas & New Year 2026–2027 designs on funny tees, cozy hoodies, mugs, and custom gifts. Buy 3, Get 1 FREE storewide."
        />
        <link rel="canonical" href="https://www.snarkyhumans.com/holidays" />
        <meta
          property="og:title"
          content="Holiday, Christmas & New Year Shirts | Snarky Humans"
        />
        <meta
          property="og:description"
          content="Shop Snarky Humans Christmas & New Year 2026–2027 designs on funny tees, cozy hoodies, mugs, and custom gifts. Buy 3, Get 1 FREE storewide."
        />
        <meta property="og:url" content="https://www.snarkyhumans.com/holidays" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">
          {JSON.stringify(collectionSchema)}
        </script>
      </Helmet>

      <Header />

      <main className="flex-1">
        {/* Festive Holiday Hero */}
        <section className="relative overflow-hidden bg-[#111111] text-white border-b border-white/10 py-12 md:py-20">
          <div className="container px-4 mx-auto max-w-6xl">
            <div className="text-center max-w-3xl mx-auto space-y-5">
              <div className="inline-flex flex-wrap items-center justify-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F5C43] border border-white/15 px-3.5 py-1 text-xs font-extrabold uppercase tracking-widest text-white">
                  <Snowflake className="h-3.5 w-3.5" />
                  Holiday Collection
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C62828] px-3.5 py-1 text-xs font-black uppercase tracking-wider text-white">
                  <Gift className="h-3.5 w-3.5" />
                  Buy 3, Get 1 FREE Storewide
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none">
                SNARKY <span className="text-[#ef5350]">HOLIDAYS</span>: CHRISTMAS &amp; NEW YEAR&apos;S
              </h1>

              <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl mx-auto">
                From unfiltered Santa sarcasm and cozy hot-cocoa Christmas vibes to bold New Year&apos;s 2026–2027 party drops—pick any design below and print it on heavyweight cotton tees, fleece hoodies, ceramic mugs, hardcover journals, or tote bags.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button
                  size="lg"
                  className="bg-[#C62828] hover:bg-[#b71c1c] text-white font-black"
                  onClick={() => {
                    const el = document.getElementById("holiday-designs");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  Shop Holiday Designs
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/25 bg-white/5 text-white hover:bg-white/15 font-bold"
                  onClick={() => navigate("/custom-design")}
                >
                  <Sparkles className="mr-2 h-4 w-4 text-[#ef5350]" />
                  Make a Custom Holiday Gift
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Holiday Designs Grid */}
        <section id="holiday-designs" className="py-12 md:py-16">
          <div className="container px-4 mx-auto max-w-6xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
                  CHRISTMAS &amp; NEW YEAR{" "}
                  <span className="text-primary">DESIGNS</span>
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground mt-1">
                  Click any artwork to choose your product (Tee, Hoodie, Mug, Journal, Tote &amp; more), color, and size.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Vibe Filter Pills */}
                <div className="inline-flex flex-wrap items-center rounded-lg border border-border bg-card p-1">
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                      filter === "all"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    All ({HOLIDAY_DESIGNS.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter("snarky")}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                      filter === "snarky"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Snarky Santa ({snarkyCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter("cozy")}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                      filter === "cozy"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    Cozy Christmas ({cozyCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilter("newyear")}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                      filter === "newyear"
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    New Year&apos;s ({newYearCount})
                  </button>
                </div>

                {/* Design Art vs Preview on Tee toggle */}
                <div className="inline-flex items-center rounded-lg border border-border bg-card p-1">
                  <button
                    type="button"
                    onClick={() => setShowOnShirt(false)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                      !showOnShirt
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Palette className="h-3.5 w-3.5" />
                    Design Art
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOnShirt(true)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                      showOnShirt
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Shirt className="h-3.5 w-3.5" />
                    Preview on Tee
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleDesigns.map((design, idx) => (
                <ProductCard
                  key={design.id}
                  id={design.id}
                  title={design.title}
                  price={design.price}
                  originalPrice={design.originalPrice}
                  priceLabel="From"
                  image={design.image_url}
                  category={design.category}
                  badge={design.badge}
                  href={`/designs/${design.id}`}
                  priority={idx < 3}
                  showOnShirt={showOnShirt}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Holiday Gift Guides Strip */}
        <section className="py-12 bg-muted/30 border-y border-border/60">
          <div className="container px-4 mx-auto max-w-6xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                MORE HOLIDAY GIFT SHORTCUTS
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Mix and match any 4 items across our holiday &amp; everyday collections — your 4th item is automatically FREE in cart.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  title: "White Elephant Gifts",
                  desc: "Funny gifts everyone fights to steal at the party.",
                  to: "/category/white-elephant-gifts",
                },
                {
                  title: "Coworker Gifts",
                  desc: "Snarky office mugs & tees for your work besties.",
                  to: "/category/funny-coworker-gifts",
                },
                {
                  title: "Gifts Under $25",
                  desc: "Big holiday laughs on a manageable budget.",
                  to: "/category/funny-gifts-under-25",
                },
                {
                  title: "Custom Photo Blankets",
                  desc: "Plush sherpa & fleece blankets printed with your photos.",
                  to: "/product/personalization-blanket",
                },
              ].map((card) => (
                <Link
                  key={card.to}
                  to={card.to}
                  className="group rounded-xl border border-border bg-card p-5 hover:border-primary/60 transition-all shadow-sm"
                >
                  <h3 className="font-black text-base group-hover:text-primary transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {card.desc}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <AiCustomGiftCTA location="holidays_page" variant="compact" />
      </main>

      <Footer />
    </div>
  );
};

export default Holidays;
