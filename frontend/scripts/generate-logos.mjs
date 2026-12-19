import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  WORDMARK_LAYOUT,
  MARK_LAYOUT,
  isAccentCell,
} from "../src/lib/binaryLogo.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, "../public");

function renderBitSvg(cell, strokeColor, strokeWidth = 1.85) {
  const { x, y, bit } = cell;
  if (bit === "0") {
    return `<rect x="${(x + 1.6).toFixed(2)}" y="${(y + 1.2).toFixed(2)}" width="6.80" height="9.60" rx="3.40" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}"/>`;
  }
  return `<path d="M ${(x + 2.9).toFixed(2)} ${(y + 3.1).toFixed(2)} L ${(x + 5.1).toFixed(2)} ${(y + 1.3).toFixed(2)} L ${(x + 5.1).toFixed(2)} ${(y + 10.6).toFixed(2)} M ${(x + 2.8).toFixed(2)} ${(y + 10.6).toFixed(2)} L ${(x + 7.4).toFixed(2)} ${(y + 10.6).toFixed(2)}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function buildWordmarkSvg({ primary, accent, paddingX = 8, paddingY = 8 }) {
  const { width, height, cells } = WORDMARK_LAYOUT;
  const vbWidth = width + paddingX * 2;
  const vbHeight = height + paddingY * 2;

  const bits = cells
    .map((cell) => {
      const color = isAccentCell(cell, "wordmark") ? accent : primary;
      return `    ${renderBitSvg(cell, color)}`;
    })
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbWidth} ${vbHeight}" width="${vbWidth}" height="${vbHeight}" role="img" aria-label="kritzbitz">
  <title>kritzbitz</title>
  <g transform="translate(${paddingX}, ${paddingY})">
${bits}
  </g>
</svg>
`;
}

function buildMarkTileSvg({
  bg,
  border,
  primary,
  accent,
  scale = 1.0,
  strokeWidth = 2.6,
  mode = "normal",
}) {
  const { width, height, cells } = MARK_LAYOUT;
  const size = 200;
  const tx = (size - width * scale) / 2;
  const ty = (size - height * scale) / 2;

  const bits = cells
    .map((cell) => {
      const color = isAccentCell(cell, "mark") ? accent : primary;
      if (mode === "tiny") {
        // Crisp high-contrast dot-matrix cells for 16x16 browser tabs
        return `    <rect x="${(cell.x + 1.0).toFixed(2)}" y="${(cell.y + 1.0).toFixed(2)}" width="8.00" height="10.00" rx="3.00" fill="${color}"/>`;
      }
      if (mode === "micro") {
        // Bolder 0/1 geometry for 32x32 favicons
        if (cell.bit === "0") {
          return `    <rect x="${(cell.x + 0.9).toFixed(2)}" y="${(cell.y + 0.9).toFixed(2)}" width="8.20" height="10.20" rx="4.10" fill="none" stroke="${color}" stroke-width="3.5"/>`;
        }
        return `    <rect x="${(cell.x + 3.1).toFixed(2)}" y="${(cell.y + 0.7).toFixed(2)}" width="3.80" height="10.60" rx="1.60" fill="${color}"/>`;
      }
      return `    ${renderBitSvg(cell, color, strokeWidth)}`;
    })
    .join("\n");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="kb">
  <title>kritzbitz</title>
  <rect x="2" y="2" width="${size - 4}" height="${size - 4}" rx="42" fill="${bg}" stroke="${border}" stroke-width="4"/>
  <g transform="translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${scale})">
${bits}
  </g>
</svg>
`;
}

function rasterizeSvg(svgString, size) {
  return execFileSync(
    "rsvg-convert",
    ["-w", String(size), "-h", String(size), "-f", "png"],
    { input: svgString }
  );
}

// Pack PNG buffers into a standard multi-size .ico file
function buildIco(pngEntries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type: 1 = ICO
  header.writeUInt16LE(pngEntries.length, 4);

  const dirEntries = [];
  let offset = 6 + pngEntries.length * 16;

  for (const { size, buffer } of pngEntries) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // Width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // Height
    entry.writeUInt8(0, 2); // Color palette
    entry.writeUInt8(0, 3); // Reserved
    entry.writeUInt16LE(1, 4); // Color planes
    entry.writeUInt16LE(32, 6); // Bits per pixel
    entry.writeUInt32LE(buffer.length, 8); // Image size
    entry.writeUInt32LE(offset, 12); // Data offset
    dirEntries.push(entry);
    offset += buffer.length;
  }

  return Buffer.concat([header, ...dirEntries, ...pngEntries.map((e) => e.buffer)]);
}

// 1. Write standalone static SVGs
fs.writeFileSync(
  path.join(publicDir, "kritzbitz-logo.svg"),
  buildWordmarkSvg({ primary: "#f8fafc", accent: "#34d399" })
);

fs.writeFileSync(
  path.join(publicDir, "kritzbitz-logo-dark.svg"),
  buildWordmarkSvg({ primary: "#0f172a", accent: "#059669" })
);

const markSvg = buildMarkTileSvg({
  bg: "#0b1120",
  border: "#1e293b",
  primary: "#f8fafc",
  accent: "#34d399",
  scale: 1.0,
  strokeWidth: 2.5,
  mode: "normal",
});

const microMarkSvg = buildMarkTileSvg({
  bg: "#0b1120",
  border: "#1e293b",
  primary: "#f8fafc",
  accent: "#34d399",
  scale: 1.04,
  mode: "micro",
});

const tinyMarkSvg = buildMarkTileSvg({
  bg: "#0b1120",
  border: "#1e293b",
  primary: "#f8fafc",
  accent: "#34d399",
  scale: 1.04,
  mode: "tiny",
});

fs.writeFileSync(path.join(publicDir, "kritzbitz-mark.svg"), markSvg);

// 2. Rasterize PNG favicons & app icons + multi-resolution favicon.ico
const png16 = rasterizeSvg(tinyMarkSvg, 16);
const png32 = rasterizeSvg(microMarkSvg, 32);
const png48 = rasterizeSvg(markSvg, 48);
const png180 = rasterizeSvg(markSvg, 180);
const png192 = rasterizeSvg(markSvg, 192);
const png512 = rasterizeSvg(markSvg, 512);

fs.writeFileSync(path.join(publicDir, "favicon-16x16.png"), png16);
fs.writeFileSync(path.join(publicDir, "favicon-32x32.png"), png32);
fs.writeFileSync(path.join(publicDir, "apple-touch-icon.png"), png180);
fs.writeFileSync(path.join(publicDir, "android-chrome-192x192.png"), png192);
fs.writeFileSync(path.join(publicDir, "android-chrome-512x512.png"), png512);
fs.writeFileSync(
  path.join(publicDir, "favicon.ico"),
  buildIco([
    { size: 16, buffer: png16 },
    { size: 32, buffer: png32 },
    { size: 48, buffer: png48 },
  ])
);

console.log("Generated static binary logos & favicons in frontend/public/:");
console.log("  - kritzbitz-logo.svg, kritzbitz-logo-dark.svg, kritzbitz-mark.svg");
console.log("  - favicon.ico (16/32/48), favicon-16x16.png, favicon-32x32.png");
console.log("  - apple-touch-icon.png (180), android-chrome-192x192.png, android-chrome-512x512.png");
