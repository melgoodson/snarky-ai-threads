import { useEffect, useState } from "react";
import { COLOR_HEX_MAP, getOverlayStyle } from "@/lib/variantUtils";

interface LiveProductPreviewProps {
  productTitle: string;
  productColor?: string | null;
  baseMockupUrl: string;
  designImageUrl: string;
  alt: string;
}

// In-memory cache of color-tinted garment data URLs keyed by `${url}|${hex}`
const tintedGarmentCache = new Map<string, string>();

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Tints a studio white/light-grey blank garment photo to the chosen garment hex color
 * while keeping the outer pure-white studio background completely untouched.
 */
function renderTintedGarment(mockupUrl: string, hexColor: string): Promise<string> {
  const cacheKey = `${mockupUrl}|${hexColor.toLowerCase()}`;
  const cached = tintedGarmentCache.get(cacheKey);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(mockupUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        // 1. Flood-fill from corners to mark studio white background pixels
        const isBg = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isNearWhite = (idx: number) => {
          const off = idx * 4;
          return data[off] >= 242 && data[off + 1] >= 242 && data[off + 2] >= 242;
        };

        const seed = (x: number, y: number) => {
          const idx = y * w + x;
          if (!isBg[idx] && isNearWhite(idx)) {
            isBg[idx] = 1;
            queue[tail++] = idx;
          }
        };

        seed(0, 0);
        seed(w - 1, 0);
        seed(0, h - 1);
        seed(w - 1, h - 1);

        while (head < tail) {
          const idx = queue[head++];
          const x = idx % w;
          const y = (idx - x) / w;
          if (x > 0) {
            const n = idx - 1;
            if (!isBg[n] && isNearWhite(n)) {
              isBg[n] = 1;
              queue[tail++] = n;
            }
          }
          if (x < w - 1) {
            const n = idx + 1;
            if (!isBg[n] && isNearWhite(n)) {
              isBg[n] = 1;
              queue[tail++] = n;
            }
          }
          if (y > 0) {
            const n = idx - w;
            if (!isBg[n] && isNearWhite(n)) {
              isBg[n] = 1;
              queue[tail++] = n;
            }
          }
          if (y < h - 1) {
            const n = idx + w;
            if (!isBg[n] && isNearWhite(n)) {
              isBg[n] = 1;
              queue[tail++] = n;
            }
          }
        }

        // 2. Measure average garment highlight luminance so grey hoodies & white tees tint consistently
        let maxLum = 0;
        let sampleCount = 0;
        let lumSum = 0;
        for (let i = 0; i < w * h; i++) {
          if (isBg[i]) continue;
          const off = i * 4;
          const lum = 0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2];
          if (lum > maxLum) maxLum = lum;
          lumSum += lum;
          sampleCount++;
        }
        const avgLum = sampleCount > 0 ? lumSum / sampleCount : 210;
        // Reference highlight (normalizes light-grey hoodie up toward white before tinting)
        const refLum = Math.max(avgLum * 1.15, maxLum * 0.92, 160);

        const [tr, tg, tb] = hexToRgb(hexColor);
        const targetLum = 0.299 * tr + 0.587 * tg + 0.114 * tb;
        // For very dark garments (Black, Navy), preserve visible fabric fold contrast
        const isVeryDark = targetLum < 35;

        for (let i = 0; i < w * h; i++) {
          if (isBg[i]) continue;
          const off = i * 4;
          const lum = 0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2];
          const shade = Math.min(1.08, Math.max(0.2, lum / refLum));

          if (isVeryDark) {
            // Subtle charcoal fold highlights so black/navy garments still show realistic folds
            const baseR = Math.max(tr, 22);
            const baseG = Math.max(tg, 22);
            const baseB = Math.max(tb, 25);
            const foldBoost = Math.pow(shade, 1.35);
            data[off] = Math.min(255, Math.round(baseR * foldBoost + (shade > 0.85 ? (shade - 0.85) * 45 : 0)));
            data[off + 1] = Math.min(255, Math.round(baseG * foldBoost + (shade > 0.85 ? (shade - 0.85) * 45 : 0)));
            data[off + 2] = Math.min(255, Math.round(baseB * foldBoost + (shade > 0.85 ? (shade - 0.85) * 48 : 0)));
          } else {
            data[off] = Math.min(255, Math.round(tr * shade));
            data[off + 1] = Math.min(255, Math.round(tg * shade));
            data[off + 2] = Math.min(255, Math.round(tb * shade));
          }
        }

        ctx.putImageData(imgData, 0, 0);
        const outUrl = canvas.toDataURL("image/jpeg", 0.9);
        tintedGarmentCache.set(cacheKey, outUrl);
        resolve(outUrl);
      } catch {
        resolve(mockupUrl);
      }
    };
    img.onerror = () => resolve(mockupUrl);
    img.src = mockupUrl;
  });
}

export const LiveProductPreview = ({
  productTitle,
  productColor,
  baseMockupUrl,
  designImageUrl,
  alt,
}: LiveProductPreviewProps) => {
  const [renderedBaseUrl, setRenderedBaseUrl] = useState<string>(baseMockupUrl);

  const lowerTitle = productTitle.toLowerCase();
  const isApparel =
    lowerTitle.includes("tee") ||
    lowerTitle.includes("shirt") ||
    lowerTitle.includes("hoodie") ||
    lowerTitle.includes("sweatshirt");

  const resolvedHex = productColor ? COLOR_HEX_MAP[productColor] : undefined;
  const shouldTint =
    isApparel &&
    Boolean(resolvedHex) &&
    resolvedHex?.toLowerCase() !== "#ffffff" &&
    productColor?.toLowerCase() !== "white";

  useEffect(() => {
    let active = true;
    if (!shouldTint || !resolvedHex) {
      setRenderedBaseUrl(baseMockupUrl);
      return;
    }
    renderTintedGarment(baseMockupUrl, resolvedHex).then((tintedUrl) => {
      if (active) setRenderedBaseUrl(tintedUrl);
    });
    return () => {
      active = false;
    };
  }, [baseMockupUrl, resolvedHex, shouldTint]);

  const overlay = getOverlayStyle(productTitle, "large");
  const isPngDesign = designImageUrl.toLowerCase().includes(".png");

  return (
    <div className="relative aspect-square bg-white rounded-xl overflow-hidden flex items-center justify-center border border-border">
      <img
        src={renderedBaseUrl}
        alt={alt}
        className="w-full h-full object-contain"
      />
      <div className={overlay.containerClass}>
        <img
          src={designImageUrl}
          alt={alt}
          className={overlay.imageClass}
          style={{
            mixBlendMode: isPngDesign ? "normal" : "multiply",
            filter: isPngDesign
              ? "drop-shadow(0px 1px 2px rgba(0,0,0,0.18))"
              : "none",
            opacity: isPngDesign ? 0.97 : 0.93,
          }}
        />
      </div>
      {productColor && isApparel && (
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/75 text-white text-[11px] font-bold px-2.5 py-1 backdrop-blur-sm">
          {resolvedHex && (
            <span
              className="w-2.5 h-2.5 rounded-full border border-white/50"
              style={{ backgroundColor: resolvedHex }}
            />
          )}
          {productColor}
        </span>
      )}
    </div>
  );
};
