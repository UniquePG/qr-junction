/**
 * Client-side full-card export helpers for restaurant QR stands.
 * Compact table-sticker size — content-tight, no empty bottom padding.
 */

export type QrCardExportFormat = "png" | "svg" | "pdf";

const PRINT_DPI = 300;
/** Fixed sticker width; height follows content. */
const STICKER_MM_W = 68;

/** Layout width in SVG units. Height is computed from content. */
const LAYOUT_W = 280;

function mmToPt(mm: number) {
  return (mm / 25.4) * 72;
}

function mmToPx(mm: number, dpi = PRINT_DPI) {
  return Math.round((mm / 25.4) * dpi);
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function saveDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseColor(input: string, fallback = "#ffffff"): string {
  const v = (input || "").trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v)) return v;
  if (/^rgb/i.test(v)) return v;
  return fallback;
}

async function urlToDataUrl(url: string): Promise<string> {
  if (!url || url.startsWith("data:")) return url;
  try {
    const res = await fetch(url, { mode: "cors", credentials: "omit" });
    if (res.ok) {
      const blob = await res.blob();
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => reject(new Error("Could not read logo"));
        reader.readAsDataURL(blob);
      });
    }
  } catch {
    // fall through to image+canvas
  }

  return await new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, img.naturalWidth || 64);
        canvas.height = Math.max(1, img.naturalHeight || 64);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unsupported"));
          return;
        }
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error("Logo image failed to load"));
    img.src = url;
  });
}

/**
 * Serialize the QR SVG that lives inside a card.
 * Inlines any external <image href> (custom logos) as data URLs so PNG/PDF export keeps them.
 */
export async function serializeInnerQrSvg(qrSvgId: string): Promise<string | null> {
  const el = document.getElementById(qrSvgId);
  if (!el || el.tagName.toLowerCase() !== "svg") return null;

  const clone = el.cloneNode(true) as SVGElement;
  const images = Array.from(clone.querySelectorAll("image"));
  await Promise.all(
    images.map(async (image) => {
      const href =
        image.getAttribute("href") ||
        image.getAttributeNS("http://www.w3.org/1999/xlink", "href") ||
        "";
      if (!href) return;

      // Always keep explicit logo box size (qrcode.react sets these in viewBox units).
      const w = image.getAttribute("width");
      const h = image.getAttribute("height");
      if (!w || !h) {
        image.setAttribute("width", w || "24");
        image.setAttribute("height", h || "24");
      }
      image.setAttribute("preserveAspectRatio", "xMidYMid meet");

      if (href.startsWith("data:")) return;
      try {
        const dataUrl = await urlToDataUrl(href);
        image.setAttribute("href", dataUrl);
        image.setAttributeNS("http://www.w3.org/1999/xlink", "href", dataUrl);
        image.removeAttribute("crossorigin");
        image.removeAttribute("crossOrigin");
      } catch {
        // Drop broken external logos rather than leaving a huge broken paint.
        image.remove();
      }
    }),
  );

  // Ensure xmlns so standalone SVG files open cleanly.
  if (!clone.getAttribute("xmlns")) {
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  }
  if (!clone.getAttribute("xmlns:xlink")) {
    clone.setAttribute("xmlns:xlink", "http://www.w3.org/1999/xlink");
  }

  return new XMLSerializer().serializeToString(clone);
}

type CardChrome = {
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  borderStyle: string;
  cornerRadius: number;
  accentColor: string;
  titleColor: string;
  subtitleColor: string;
  headline: string;
  title: string;
  subtitle?: string | null;
  showSubtitle: boolean;
};

function readCardChrome(cardEl: HTMLElement): CardChrome {
  const cs = getComputedStyle(cardEl);
  const borderWidth = Number.parseFloat(cs.borderTopWidth) || 0;
  const titleEls = cardEl.querySelectorAll("p");
  const headline = titleEls[0]?.textContent?.trim() || "SCAN MENU";
  const title = titleEls[1]?.textContent?.trim() || "Table";
  const subtitle = titleEls[2]?.textContent?.trim() || null;

  return {
    backgroundColor: parseColor(cs.backgroundColor, "#ffffff"),
    borderColor: parseColor(cs.borderTopColor, "#E7DDD2"),
    borderWidth,
    borderStyle: cs.borderTopStyle || "solid",
    cornerRadius: Number.parseFloat(cs.borderTopLeftRadius) || 16,
    accentColor: parseColor(
      (titleEls[0] as HTMLElement | undefined)?.style.color || "#C4622D",
      "#C4622D",
    ),
    titleColor: parseColor(
      (titleEls[1] as HTMLElement | undefined)?.style.color || "#2A211C",
      "#2A211C",
    ),
    subtitleColor: parseColor(
      (titleEls[2] as HTMLElement | undefined)?.style.color || "#6B5A50",
      "#6B5A50",
    ),
    headline,
    title,
    subtitle,
    showSubtitle: Boolean(subtitle),
  };
}

type BuiltCard = {
  svg: string;
  layoutW: number;
  layoutH: number;
  mmW: number;
  mmH: number;
};

/**
 * Compact stand card — height hugs content (headline + QR + table name).
 * No tall empty band under the title.
 */
export async function buildCardSvg(cardId: string, qrSvgId: string): Promise<string | null> {
  const built = await buildCardArtifact(cardId, qrSvgId);
  return built?.svg ?? null;
}

async function buildCardArtifact(cardId: string, qrSvgId: string): Promise<BuiltCard | null> {
  const cardEl = document.getElementById(cardId);
  if (!cardEl) return null;
  const qrSvg = await serializeInnerQrSvg(qrSvgId);
  if (!qrSvg) return null;

  const chrome = readCardChrome(cardEl);
  const W = LAYOUT_W;
  const inset = 12;
  const qrSize = 196;
  const qrX = (W - qrSize) / 2;
  const qrY = 38;
  const radius = Math.min(16, Math.max(4, chrome.cornerRadius * 0.85));
  const hasSub = Boolean(chrome.showSubtitle && chrome.subtitle);
  const titleY = qrY + qrSize + 22;
  // Bottom of content + equal bottom padding to top inset
  const contentBottom = titleY + (hasSub ? 20 : 6);
  const H = contentBottom + inset + 10;

  const mmW = STICKER_MM_W;
  const mmH = Math.round(((mmW * H) / W) * 10) / 10;

  // Only rewrite the root <svg> size — never strip width/height from nested
  // <image> (custom logos). Doing so made logos render at intrinsic size and
  // cover most of the QR in PNG/PDF exports.
  const embedded = qrSvg.replace(/<\?xml[^>]*>/i, "").replace(/<svg\b([^>]*)>/i, (_match, attrs: string) => {
    const cleaned = String(attrs)
      .replace(/\s(width|height)="[^"]*"/gi, "")
      .replace(/\s(x|y)="[^"]*"/gi, "");
    return `<svg width="${qrSize}" height="${qrSize}" x="${qrX}" y="${qrY}"${cleaned}>`;
  });

  const strokeDash = chrome.borderStyle === "dashed" ? `stroke-dasharray="6 5"` : "";
  const strokeWidth =
    chrome.borderWidth <= 0
      ? 0
      : chrome.borderWidth >= 3
        ? 2.5
        : chrome.borderStyle === "double"
          ? 2
          : 1.25;

  const subtitleBlock = hasSub
    ? `<text x="${W / 2}" y="${titleY + 18}" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="11" fill="${escapeXml(chrome.subtitleColor!)}">${escapeXml(chrome.subtitle!)}</text>`
    : "";

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${mmW}mm" height="${mmH}mm" viewBox="0 0 ${W} ${H}">
  <rect x="${inset}" y="${inset}" width="${W - inset * 2}" height="${H - inset * 2}" rx="${radius}" ry="${radius}" fill="${escapeXml(chrome.backgroundColor)}" stroke="${escapeXml(chrome.borderColor)}" stroke-width="${strokeWidth}" ${strokeDash} />
  <text x="${W / 2}" y="30" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="9" font-weight="700" letter-spacing="2.2" fill="${escapeXml(chrome.accentColor)}">${escapeXml(chrome.headline.toUpperCase())}</text>
  ${embedded}
  <text x="${W / 2}" y="${titleY}" text-anchor="middle" font-family="system-ui,Segoe UI,sans-serif" font-size="15" font-weight="700" fill="${escapeXml(chrome.titleColor)}">${escapeXml(chrome.title)}</text>
  ${subtitleBlock}
</svg>`;

  return { svg, layoutW: W, layoutH: H, mmW, mmH };
}

function svgToPngDataUrl(svgText: string, targetW: number, targetH: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error("Canvas unsupported"));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/png"));
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to rasterize SVG"));
    };
    img.src = url;
  });
}

async function pngToStickerPdf(
  dataUrl: string,
  mmW: number,
  mmH: number,
): Promise<Uint8Array> {
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();
  const pngBytes = await fetch(dataUrl).then((r) => r.arrayBuffer());
  const png = await pdf.embedPng(pngBytes);
  const pageW = mmToPt(mmW);
  const pageH = mmToPt(mmH);
  const page = pdf.addPage([pageW, pageH]);
  page.drawImage(png, { x: 0, y: 0, width: pageW, height: pageH });
  return pdf.save();
}

export async function exportQrCard(options: {
  cardId: string;
  qrSvgId: string;
  filenameBase: string;
  format: QrCardExportFormat;
}): Promise<boolean> {
  const { cardId, qrSvgId, filenameBase, format } = options;
  const safe = filenameBase.replace(/[^\w\-]+/g, "_").slice(0, 60) || "qr-card";
  const built = await buildCardArtifact(cardId, qrSvgId);
  if (!built) return false;

  if (format === "svg") {
    saveBlob(new Blob([built.svg], { type: "image/svg+xml;charset=utf-8" }), `${safe}.svg`);
    return true;
  }

  const pxW = mmToPx(built.mmW);
  const pxH = mmToPx(built.mmH);
  const pngDataUrl = await svgToPngDataUrl(built.svg, pxW, pxH);

  if (format === "png") {
    saveDataUrl(pngDataUrl, `${safe}.png`);
    return true;
  }

  const pdfBytes = await pngToStickerPdf(pngDataUrl, built.mmW, built.mmH);
  saveBlob(new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" }), `${safe}.pdf`);
  return true;
}

/** A4 sheet — cards tiled in rows (2-up), matching print view. */
const SHEET_MM_W = 210;
const SHEET_MM_H = 297;
const SHEET_MARGIN_MM = 12;
const SHEET_GAP_MM = 8;
const SHEET_COLS = 2;

/** Bulk PDF — all table cards on shared A4 pages in a 2-column grid. */
export async function exportQrCardsPdf(
  cards: Array<{ cardId: string; qrSvgId: string }>,
  filenameBase: string,
): Promise<boolean> {
  if (!cards.length) return false;
  const { PDFDocument } = await import("pdf-lib");
  const pdf = await PDFDocument.create();

  const embedded: Array<{ png: Awaited<ReturnType<typeof pdf.embedPng>>; wPt: number; hPt: number }> = [];
  for (const card of cards) {
    const built = await buildCardArtifact(card.cardId, card.qrSvgId);
    if (!built) continue;
    const pxW = mmToPx(built.mmW);
    const pxH = mmToPx(built.mmH);
    const pngDataUrl = await svgToPngDataUrl(built.svg, pxW, pxH);
    const pngBytes = await fetch(pngDataUrl).then((r) => r.arrayBuffer());
    const png = await pdf.embedPng(pngBytes);
    embedded.push({
      png,
      wPt: mmToPt(built.mmW),
      hPt: mmToPt(built.mmH),
    });
  }

  if (!embedded.length) return false;

  const pageW = mmToPt(SHEET_MM_W);
  const pageH = mmToPt(SHEET_MM_H);
  const margin = mmToPt(SHEET_MARGIN_MM);
  const gap = mmToPt(SHEET_GAP_MM);
  const usableW = pageW - margin * 2;
  const usableH = pageH - margin * 2;
  const maxCardW = Math.max(...embedded.map((c) => c.wPt));
  const maxCardH = Math.max(...embedded.map((c) => c.hPt));

  // Prefer 2-up like print; use 3-up when packing many cards onto fewer sheets.
  const cols = embedded.length >= 7 ? 3 : SHEET_COLS;
  const colW = (usableW - gap * (cols - 1)) / cols;
  const naturalScale = Math.min(1, colW / maxCardW);
  const naturalCellH = maxCardH * naturalScale;
  const rowsPerPage = Math.max(
    1,
    Math.floor((usableH + gap) / (naturalCellH + gap)),
  );
  const perPage = rowsPerPage * cols;

  // If everything fits one sheet, shrink slightly so the grid stays even.
  const fitsOnePage = embedded.length <= perPage;
  const rows = fitsOnePage ? Math.ceil(embedded.length / cols) : rowsPerPage;
  const rowH = fitsOnePage
    ? (usableH - gap * (rows - 1)) / rows
    : naturalCellH;
  const scale = Math.min(naturalScale, rowH / maxCardH);
  const cellH = maxCardH * scale;
  const pageCount = fitsOnePage ? 1 : Math.ceil(embedded.length / perPage);

  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    const page = pdf.addPage([pageW, pageH]);
    const start = pageIndex * perPage;
    const slice = embedded.slice(start, start + perPage);

    slice.forEach((item, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      const drawW = item.wPt * scale;
      const drawH = item.hPt * scale;
      const x = margin + col * (colW + gap) + (colW - drawW) / 2;
      const y = pageH - margin - (row + 1) * cellH - row * gap + (cellH - drawH) / 2;
      page.drawImage(item.png, { x, y, width: drawW, height: drawH });
    });
  }

  const bytes = await pdf.save();
  const safe = filenameBase.replace(/[^\w\-]+/g, "_").slice(0, 60) || "table-cards";
  saveBlob(new Blob([new Uint8Array(bytes)], { type: "application/pdf" }), `${safe}.pdf`);
  return true;
}
