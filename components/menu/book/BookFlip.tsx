"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import { ChevronLeft, ChevronRight, Hand } from "lucide-react";
import type { MenuItem } from "@/components/menu/types";
import type { BookLeaf } from "@/components/menu/book/paginate";
import { BookPageFace, type BookSocials } from "@/components/menu/book/BookPage";

type Props = {
  pages: BookLeaf[];
  index: number;
  restaurantName: string;
  currencySymbol: string;
  socials: BookSocials;
  onIndexChange: (next: number) => void;
  onOpenItem: (item: MenuItem) => void;
  onBackToCover: () => void;
};

export function BookFlip({
  pages,
  index,
  restaurantName,
  currencySymbol,
  socials,
  onIndexChange,
  onOpenItem,
  onBackToCover,
}: Props) {
  const touchX = useRef<number | null>(null);
  const busy = useRef(false);
  const controls = useAnimation();
  const [hintVisible, setHintVisible] = useState(true);

  const current = pages[index] || null;
  const nextPage = pages[index + 1] || null;
  const total = Math.max(pages.length, 1);
  const pageLabel = pages.length ? `${index + 1} / ${total}` : "0 / 0";
  const canForward = index < pages.length - 1;
  const emptyMessage =
    !pages.length ? "Add dishes in your restaurant menu to fill this book." : undefined;

  useEffect(() => {
    if (!hintVisible) return;
    const timer = window.setTimeout(() => setHintVisible(false), 5500);
    return () => window.clearTimeout(timer);
  }, [hintVisible]);

  useEffect(() => {
    void controls.set({ rotateY: 0 });
  }, [index, controls]);

  const flipForward = async () => {
    if (busy.current || !canForward) return;
    busy.current = true;
    setHintVisible(false);
    await controls.start({
      rotateY: -180,
      transition: { duration: 0.7, ease: [0.22, 0.61, 0.36, 1] },
    });
    onIndexChange(index + 1);
    await controls.set({ rotateY: 0 });
    busy.current = false;
  };

  const flipBack = async () => {
    if (busy.current) return;
    if (index <= 0) {
      onBackToCover();
      return;
    }
    busy.current = true;
    setHintVisible(false);
    await controls.set({ rotateY: -180 });
    onIndexChange(index - 1);
    await controls.start({
      rotateY: 0,
      transition: { duration: 0.7, ease: [0.22, 0.61, 0.36, 1] },
    });
    busy.current = false;
  };

  const handleSwipe = (delta: number) => {
    if (Math.abs(delta) < 42) return;
    if (delta < 0) void flipForward();
    else void flipBack();
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col px-3 pb-2 pt-2 sm:px-5">
      <div className="menu-book-stage relative min-h-0 flex-1">
        <div
          className="menu-book-shell h-full w-full"
          onTouchStart={(event) => {
            touchX.current = event.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchX.current;
            const end = event.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start == null || end == null) return;
            handleSwipe(end - start);
          }}
        >
          {/* Under page (next) */}
          <div className="absolute inset-0 z-0 ml-[12px] overflow-hidden rounded-r-[12px]">
            <BookPageFace
              leaf={nextPage || current}
              restaurantName={restaurantName}
              currencySymbol={currencySymbol}
              socials={socials}
              pageLabel={canForward ? `${index + 2} / ${total}` : pageLabel}
              onOpenItem={onOpenItem}
              emptyMessage={emptyMessage}
            />
          </div>

          {/* Flipping page */}
          <motion.div
            className="absolute inset-0 z-10 ml-[12px]"
            style={{ transformStyle: "preserve-3d", transformOrigin: "left center" }}
            animate={controls}
            initial={{ rotateY: 0 }}
          >
            <div className="menu-book-page-face !rounded-r-[12px]">
              <BookPageFace
                leaf={current}
                restaurantName={restaurantName}
                currencySymbol={currencySymbol}
                socials={socials}
                pageLabel={pageLabel}
                onOpenItem={onOpenItem}
                emptyMessage={emptyMessage}
              />
            </div>
            <div className="menu-book-page-back" aria-hidden>
              <div className="menu-book-paper flex h-full flex-col items-center justify-center rounded-l-[12px] p-6">
                <p className="text-center text-[10px] uppercase tracking-[0.22em] text-[#a08b7c]">
                  {restaurantName}
                </p>
                <div className="mt-6 h-1/2 w-px bg-[#c4a574]/4" />
              </div>
            </div>
          </motion.div>

          {hintVisible && pages.length > 0 ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-20 z-30 flex justify-center px-4">
              <div className="menu-book-swipe-hint flex items-center gap-2 rounded-full border border-[#c4a574]/5 bg-[#1a100c]/85 px-3.5 py-2 text-[#f7f0e4] shadow-xl backdrop-blur">
                <Hand className="h-3.5 w-3.5" />
                <span className="text-[11px] font-semibold tracking-wide">Swipe left to turn</span>
                <ChevronLeft className="h-3.5 w-3.5 opacity-80" />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => void flipBack()}
          className="inline-flex h-10 items-center gap-1 rounded-full border border-[#c4a574]/45 bg-[#1a100c]/55 px-3.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e8dcc6]"
        >
          <ChevronLeft className="h-4 w-4" />
          {index === 0 ? "Cover" : "Prev"}
        </button>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#c4a574]">{pageLabel}</p>
        <button
          type="button"
          disabled={!canForward}
          onClick={() => void flipForward()}
          className="inline-flex h-10 items-center gap-1 rounded-full border border-[#c4a574]/45 bg-[#1a100c]/55 px-3.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#e8dcc6] disabled:opacity-35"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
