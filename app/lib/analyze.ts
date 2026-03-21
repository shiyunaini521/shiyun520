export type SkinTone = { name: string; hex: string };

function rgbToHsl(r: number, g: number, b: number) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

/**
 * Analyze skin tone from image.
 * If noBgImg is provided (background removed), use it for more accurate analysis.
 * Only non-transparent pixels are sampled from the noBg image.
 */
export function analyzeSkinTone(
  originalImg: HTMLImageElement,
  noBgImg?: HTMLImageElement | null
): SkinTone {
  const img = noBgImg || originalImg;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const w = Math.min(img.naturalWidth, 400);
  const h = Math.min(img.naturalHeight, 400);
  canvas.width = w;
  canvas.height = h;
  ctx.drawImage(img, 0, 0, w, h);

  // If we have a no-bg image, sample ALL non-transparent pixels (much more accurate)
  // Otherwise fall back to center region sampling
  let rS = 0, gS = 0, bS = 0, count = 0;

  if (noBgImg) {
    // Sample entire image, skip transparent pixels
    const data = ctx.getImageData(0, 0, w, h).data;
    for (let i = 0; i < data.length; i += 8) { // every 2nd pixel
      const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      if (a < 128) continue; // skip transparent (background removed)
      // Skin detection filter
      if (r > 60 && g > 40 && b > 20 && r > g && r > b && (r - g) > 10) {
        rS += r; gS += g; bS += b; count++;
      }
    }
  } else {
    // Center region sampling (face area approximation)
    const sx = Math.floor(w * 0.3), sy = Math.floor(h * 0.15);
    const sw = Math.floor(w * 0.4), sh = Math.floor(h * 0.35);
    const data = ctx.getImageData(sx, sy, sw, sh).data;
    for (let i = 0; i < data.length; i += 16) {
      const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
      if (a < 128) continue;
      if (r > 60 && g > 40 && b > 20 && r > g && r > b && (r - g) > 10) {
        rS += r; gS += g; bS += b; count++;
      }
    }
  }

  // Fallback if not enough skin pixels detected
  if (count < 10) {
    const data = ctx.getImageData(0, 0, w, h).data;
    rS = 0; gS = 0; bS = 0; count = 0;
    for (let i = 0; i < data.length; i += 16) {
      if (data[i + 3] < 128) continue;
      rS += data[i]; gS += data[i + 1]; bS += data[i + 2]; count++;
    }
  }

  const avgR = rS / count, avgG = gS / count, avgB = bS / count;
  const hsl = rgbToHsl(avgR, avgG, avgB);

  let depth: string;
  if (hsl.l > 65) depth = "Fair";
  else if (hsl.l > 45) depth = "Medium";
  else depth = "Deep";

  let warmth: string;
  if (hsl.h >= 15 && hsl.h <= 45 && (avgR - avgB) > 40) warmth = "Warm";
  else if (hsl.h < 15 || hsl.h > 340) warmth = "Cool";
  else warmth = hsl.s > 30 ? "Warm" : "Cool";

  const hex = "#" + [avgR, avgG, avgB]
    .map((v) => Math.round(v).toString(16).padStart(2, "0"))
    .join("");

  return { name: `${depth} ${warmth}`, hex };
}
