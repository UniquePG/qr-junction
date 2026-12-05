"use client";

import { useRef, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import { Globe, Instagram, Mail, Phone, Star } from "lucide-react";
import { formatTableLabel } from "@/lib/orders/displayId";
import type { MenuItem } from "@/components/menu/types";
import type { BookLeaf } from "@/components/menu/book/paginate";
import { BookPageFace, type BookSocials } from "@/components/menu/book/BookPage";

type Props = {
  restaurantName: string;
  menuName: string;
  menuDescription?: string | null;
  logoUrl?: string | null;
  ratingAvg?: number | null;
  ratingCount?: number;
  tableNumber?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  instagram?: string | null;
  firstPage: BookLeaf | null;
  currencySymbol: string;
  socials: BookSocials;
  onOpenItem: (item: MenuItem) => void;
  onOpened: () => void;
};

export function BookCover({
  restaurantName,
  menuName,
  menuDescription,
  logoUrl,
  ratingAvg,
  ratingCount,
  tableNumber,
  phone,
  whatsapp,
  email,
  website,
  instagram,
  firstPage,
  currencySymbol,
  socials,
  onOpenItem,
  onOpened,
}: Props) {
  const touchX = useRef<number | null>(null);
  const busy = useRef(false);
  const controls = useAnimation();
  const [opening, setOpening] = useState(false);

  const openBook = async () => {
    if (busy.current) return;
    busy.current = true;
    setOpening(true);
    await controls.start({
      rotateY: -180,
      transition: { duration: 0.85, ease: [0.22, 0.61, 0.36, 1] },
    });
    onOpened();
    busy.current = false;
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col px-3 py-3 sm:px-5">
      <div className="menu-book-stage min-h-0 flex-1">
        <div
          className="menu-book-shell relative h-full w-full overflow-hidden"
          onTouchStart={(event) => {
            touchX.current = event.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchX.current;
            const end = event.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start == null || end == null) return;
            if (start - end > 42) void openBook();
          }}
        >
          {/* First menu page waiting under the cover */}
          <div className="absolute inset-0 z-0 ml-[12px] overflow-hidden rounded-r-[12px]">
            <BookPageFace
              leaf={firstPage}
              restaurantName={restaurantName}
              currencySymbol={currencySymbol}
              socials={socials}
              pageLabel="1"
              onOpenItem={onOpenItem}
              emptyMessage="Add dishes in your restaurant menu to fill this book."
            />
          </div>

          {/* Cover leaf that flips open */}
          <motion.div
            className="absolute inset-0 z-10 ml-[12px]"
            style={{ transformStyle: "preserve-3d", transformOrigin: "left center" }}
            animate={controls}
            initial={{ rotateY: 0 }}
          >
            <div className="menu-book-page-face menu-book-cover menu-book-sheen !rounded-r-[12px] overflow-hidden">
              <div className="relative flex h-full w-full flex-col items-center justify-center px-6 py-8 text-center text-[#f7f0e4]">
                <div className="pointer-events-none absolute inset-4 rounded-sm border border-[#c4a574]/35" />
                <div className="pointer-events-none absolute inset-6 rounded-sm border border-[#c4a574]/18" />

                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt=""
                    className="relative z-[1] h-20 w-20 rounded-full object-cover ring-2 ring-[#c4a574]/55 sm:h-24 sm:w-24"
                  />
                ) : (
                  <div className="relative z-[1] flex h-20 w-20 items-center justify-center rounded-full border border-[#c4a574]/55 bg-[#1a100c]/45 text-2xl font-semibold text-[#c4a574] sm:h-24 sm:w-24">
                    {restaurantName.slice(0, 1).toUpperCase()}
                  </div>
                )}

                <p className="relative z-[1] mt-6 text-[10px] font-bold uppercase tracking-[0.32em] text-[#c4a574]">
                  The menu of
                </p>
                <h1 className="relative z-[1] mt-2 max-w-[16ch] text-[clamp(1.75rem,7vw,2.6rem)] font-semibold leading-tight tracking-tight">
                  {restaurantName}
                </h1>
                <div className="relative z-[1] mx-auto mt-4 h-px w-24 bg-gradient-to-r from-transparent via-[#c4a574] to-transparent" />
                <p className="relative z-[1] mt-4 text-base italic text-[#e8dcc6]">{menuName}</p>
                {menuDescription ? (
                  <p className="relative z-[1] mx-auto mt-2 max-w-xs text-[13px] leading-relaxed text-[#cbb9a0]">
                    {menuDescription}
                  </p>
                ) : null}

                {ratingAvg != null && (ratingCount || 0) > 0 ? (
                  <p className="relative z-[1] mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#c4a574]/35 px-3 py-1 text-[12px] text-[#e8dcc6]">
                    <Star className="h-3.5 w-3.5 fill-[#c4a574] text-[#c4a574]" />
                    {Number(ratingAvg).toFixed(1)} · {ratingCount} reviews
                  </p>
                ) : null}

                {tableNumber ? (
                  <p className="relative z-[1] mt-3 text-[11px] uppercase tracking-[0.2em] text-[#c4a574]">
                    {formatTableLabel(tableNumber)}
                  </p>
                ) : null}

                <div className="relative z-[1] mt-6 flex items-center justify-center gap-3 text-[#c4a574]">
                  {instagram ? <Instagram className="h-4 w-4" /> : null}
                  {whatsapp || phone ? <Phone className="h-4 w-4" /> : null}
                  {website ? <Globe className="h-4 w-4" /> : null}
                  {email ? <Mail className="h-4 w-4" /> : null}
                </div>

                <button
                  type="button"
                  disabled={opening}
                  onClick={() => void openBook()}
                  className="relative z-[2] mt-8 inline-flex cursor-pointer items-center justify-center rounded-sm border border-[#c4a574] bg-[#c4a574]/15 px-6 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#f7f0e4] disabled:opacity-70"
                >
                  {opening ? "Opening…" : "Open the menu"}
                </button>
                <p className="relative z-[1] mt-3 text-[11px] text-[#a08b7c]">Swipe left to open the book</p>
              </div>
            </div>

            <div className="menu-book-page-back" aria-hidden>
              <div className="menu-book-paper flex h-full flex-col items-center justify-center rounded-l-[12px] p-6">
                <p className="text-center text-[10px] uppercase tracking-[0.22em] text-[#a08b7c]">{restaurantName}</p>
                <div className="mt-6 h-1/2 w-px bg-[#c4a574]/4" />
                <p className="mt-6 text-[11px] italic text-[#a08b7c]">Welcome</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
