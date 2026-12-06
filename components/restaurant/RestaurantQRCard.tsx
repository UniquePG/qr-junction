"use client";

import CustomizableQRCode from "@/components/CustomizableQRCode";
import {
  borderCss,
  cardFrameClass,
  type QrCardDesign,
} from "@/lib/restaurant/qrCardDesign";

export type RestaurantQRCardProps = {
  design: QrCardDesign;
  qrValue: string;
  title: string;
  subtitle?: string | null;
  qrSize?: number;
  /** DOM id for the inner QR SVG (used by exporters). */
  qrSvgId?: string;
  /** DOM id on the outer card article (used by exporters / print). */
  cardId?: string;
  className?: string;
  /** Hide interactive-only chrome when printing/exporting. */
  exportMode?: boolean;
};

/**
 * Shared table/menu QR stand card — preview, print, and download all use this layout.
 */
export function RestaurantQRCard({
  design,
  qrValue,
  title,
  subtitle,
  qrSize = 168,
  qrSvgId,
  cardId,
  className = "",
  exportMode = false,
}: RestaurantQRCardProps) {
  const radius = `${design.cornerRadius}px`;
  const frameExtra =
    design.cardFrameId === "chalkboard"
      ? { boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }
      : design.cardFrameId === "gold_foil"
        ? { boxShadow: "0 0 0 1px rgba(196,165,116,0.45), 0 10px 24px rgba(0,0,0,0.18)" }
        : undefined;

  return (
    <article
      id={cardId}
      className={`table-print-card restaurant-qr-card flex flex-col items-center px-4 py-4 text-center print:px-5 print:py-6 print:shadow-none ${cardFrameClass(design.cardFrameId)} ${className}`}
      style={{
        backgroundColor: design.backgroundColor,
        border: borderCss(design.borderStyle, design.borderColor),
        borderRadius: radius,
        ...frameExtra,
      }}
      data-qr-card="true"
    >
      <p
        className="text-[10px] font-semibold uppercase tracking-[0.16em]"
        style={{ color: design.accentColor }}
      >
        {design.headline || "SCAN MENU"}
      </p>

      <div
        className={`my-2 max-w-full [&_svg]:h-auto [&_svg]:max-w-full [&_svg]:w-full ${exportMode ? "" : "print:my-4"}`}
        style={{ width: qrSize }}
      >
        <CustomizableQRCode
          id={qrSvgId}
          value={qrValue}
          fgColor={design.fgColor}
          bgColor={design.bgColor}
          logoUrl={design.logoUrl}
          logoPreset={design.logoPreset}
          frameId="no_frame"
          size={qrSize}
        />
      </div>

      <p
        className="max-w-full break-words text-lg font-semibold leading-tight"
        style={{ color: design.titleColor }}
      >
        {title}
      </p>

      {design.showSubtitle && subtitle ? (
        <p className="mt-1 text-xs" style={{ color: design.subtitleColor }}>
          {subtitle}
        </p>
      ) : null}
    </article>
  );
}
