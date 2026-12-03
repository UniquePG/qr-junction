"use client";

import { QRCodeSVG } from "qrcode.react";

/** Real, scannable QR used inside mockups. Fills its parent. */
export default function QrSvg({
  value = "https://qrjunction.in/r/spice-garden",
  fg = "#001b50",
  bg = "#ffffff",
  className = "",
}: {
  value?: string;
  fg?: string;
  bg?: string;
  className?: string;
}) {
  return (
    <QRCodeSVG
      value={value}
      size={128}
      level="M"
      marginSize={0}
      fgColor={fg}
      bgColor={bg}
      className={className}
      style={{ width: "100%", height: "100%", display: "block" }}
      aria-hidden
    />
  );
}
