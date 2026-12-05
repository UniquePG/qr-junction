"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Globe, Hand, Instagram, Mail, Phone, Star } from "lucide-react";
import { formatTableLabel } from "@/lib/orders/displayId";
import type { MenuItem } from "@/components/menu/types";
import type { BookLeaf } from "@/components/menu/book/paginate";
import { BookPageFace, type BookSocials } from "@/components/menu/book/BookPage";
import {
  BookCallWaiterButton,
  type BookCallWaiterTarget,
} from "@/components/menu/book/BookCallWaiter";
import { BookFilterButton } from "@/components/menu/book/BookFilters";

/**
 * Skip re-render while the same page moves under↔flip during a turn.
 * `version` changes when leaves/filters change so content can refresh.
 */
const BookPageSlot = memo(
  function BookPageSlot({
    pageIndex,
    version: _version,
    children,
  }: {
    pageIndex: number;
    version: unknown;
    children: ReactNode;
  }) {
    return (
      <div className="h-full w-full" data-book-page={pageIndex}>
        {children}
      </div>
    );
  },
  (prev, next) => prev.pageIndex === next.pageIndex && prev.version === next.version,
);

type CoverInfo = {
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
};

type Props = {
  leaves: BookLeaf[];
  cover: CoverInfo;
  currencySymbol: string;
  socials: BookSocials;
  onOpenItem: (item: MenuItem) => void;
  filterCount?: number;
  onOpenFilters?: () => void;
  callWaiter?: BookCallWaiterTarget | null;
  onJumpToCategory?: (categoryId: number) => void;
  /** When set, open the chapter page for this category (cover is index 0). */
  focusCategoryId?: number | null;
  onFocusCategoryHandled?: () => void;
};

type DragState = {
  active: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  /** +1 = turning forward (grab right, swipe left), -1 = turning back */
  dir: 1 | -1;
  /** Swipe past first/last page — rubber-band instead of a flip */
  edge: "start" | "end" | null;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function CoverFace({
  cover,
  filterCount = 0,
  onOpenFilters,
  callWaiter,
}: {
  cover: CoverInfo;
  filterCount?: number;
  onOpenFilters?: () => void;
  callWaiter?: BookCallWaiterTarget | null;
}) {
  return (
    <div className="menu-book-cover menu-book-sheen relative flex h-full w-full flex-col overflow-hidden text-[#f7f0e4]">
      <div className="pointer-events-none absolute inset-[10px] rounded-[8px] border border-[#c4a574]/35" />
      <div className="pointer-events-none absolute inset-[18px] rounded-[6px] border border-[#c4a574]/18" />

      <div className="relative z-[1] flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-8 text-center">
        {cover.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover.logoUrl}
            alt=""
            className="h-20 w-20 rounded-full object-cover ring-2 ring-[#c4a574]/55 sm:h-24 sm:w-24"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#c4a574]/55 bg-[#1a100c]/45 text-2xl font-semibold text-[#c4a574] sm:h-24 sm:w-24">
            {cover.restaurantName.slice(0, 1).toUpperCase()}
          </div>
        )}

        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.32em] text-[#c4a574]">The menu of</p>
        <h1 className="mt-2 max-w-[16ch] text-[clamp(1.75rem,7vw,2.55rem)] font-semibold leading-tight tracking-tight">
          {cover.restaurantName}
        </h1>
        <div className="mx-auto mt-4 h-px w-24 bg-gradient-to-r from-transparent via-[#c4a574] to-transparent" />
        <p className="mt-4 text-base italic text-[#e8dcc6]">{cover.menuName}</p>
        {cover.menuDescription ? (
          <p className="mx-auto mt-2 max-w-xs text-[13px] leading-relaxed text-[#cbb9a0]">{cover.menuDescription}</p>
        ) : null}

        {cover.ratingAvg != null && (cover.ratingCount || 0) > 0 ? (
          <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#c4a574]/35 px-3 py-1 text-[12px] text-[#e8dcc6]">
            <Star className="h-3.5 w-3.5 fill-[#c4a574] text-[#c4a574]" />
            {Number(cover.ratingAvg).toFixed(1)} · {cover.ratingCount} reviews
          </p>
        ) : null}

        {cover.tableNumber ? (
          <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-[#c4a574]">
            {formatTableLabel(cover.tableNumber)}
          </p>
        ) : null}

        <div className="mt-6 flex items-center justify-center gap-3 text-[#c4a574]">
          {cover.instagram ? <Instagram className="h-4 w-4" /> : null}
          {cover.whatsapp || cover.phone ? <Phone className="h-4 w-4" /> : null}
          {cover.website ? <Globe className="h-4 w-4" /> : null}
          {cover.email ? <Mail className="h-4 w-4" /> : null}
        </div>

        <p className="mt-8 text-[11px] uppercase tracking-[0.18em] text-[#c4a574]/90">Swipe left for contents</p>
      </div>

      {onOpenFilters || callWaiter ? (
        <div className="relative z-[2] flex shrink-0 items-center justify-start gap-1.5 px-4 pb-4">
          {onOpenFilters ? <BookFilterButton count={filterCount} onClick={onOpenFilters} /> : null}
          {callWaiter ? <BookCallWaiterButton {...callWaiter} /> : null}
        </div>
      ) : null}
    </div>
  );
}

function PageBack({ restaurantName }: { restaurantName: string }) {
  return (
    <div className="menu-book-paper flex h-full flex-col items-center justify-center p-6">
      <p className="text-center text-[10px] uppercase tracking-[0.22em] text-[#a08b7c]">{restaurantName}</p>
      <div className="mt-6 h-[45%] w-px bg-[#c4a574]/4" />
      <p className="mt-6 text-[11px] italic text-[#a08b7c]">Menu Book</p>
    </div>
  );
}

export function RealisticBook({
  leaves,
  cover,
  currencySymbol,
  socials,
  onOpenItem,
  filterCount = 0,
  onOpenFilters,
  callWaiter = null,
  onJumpToCategory,
  focusCategoryId = null,
  onFocusCategoryHandled,
}: Props) {
  // index 0 = cover, 1..n = leaves (or one empty filter page)
  const hasEmptyFilterPage = !leaves.length && filterCount > 0;
  const contentCount = hasEmptyFilterPage ? 1 : leaves.length;
  const total = contentCount + 1;
  const [index, setIndex] = useState(0);
  const [angle, setAngle] = useState(0); // 0..-180 during turn
  const [turning, setTurning] = useState(false);
  const [turnDir, setTurnDir] = useState<1 | -1>(1);
  const [hintVisible, setHintVisible] = useState(true);
  const [boundHint, setBoundHint] = useState<"start" | "end" | null>(null);
  const [edgeNudge, setEdgeNudge] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState | null>(null);
  const animFrame = useRef<number | null>(null);
  const angleRef = useRef(0);
  const turnLive = useRef(false);
  const indexRef = useRef(0);
  const edgeNudgeRef = useRef(0);
  const boundHintTimer = useRef<number | null>(null);

  const showBoundHint = useCallback((kind: "start" | "end") => {
    setBoundHint(kind);
    if (boundHintTimer.current) window.clearTimeout(boundHintTimer.current);
    boundHintTimer.current = window.setTimeout(() => setBoundHint(null), 1800);
  }, []);

  const springEdge = useCallback((kind: "start" | "end") => {
    const start = edgeNudgeRef.current;
    const startTime = performance.now();
    const duration = 320;
    const tick = (now: number) => {
      const t = clamp((now - startTime) / duration, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = start * (1 - eased);
      edgeNudgeRef.current = next;
      setEdgeNudge(next);
      setAngle(kind === "end" ? -16 * next : 10 * next);
      angleRef.current = kind === "end" ? -16 * next : 10 * next;
      if (t < 1) {
        animFrame.current = requestAnimationFrame(tick);
        return;
      }
      edgeNudgeRef.current = 0;
      setEdgeNudge(0);
      setAngle(0);
      angleRef.current = 0;
      setTurning(false);
      turnLive.current = false;
      drag.current = null;
      showBoundHint(kind);
    };
    animFrame.current = requestAnimationFrame(tick);
  }, [showBoundHint]);

  useEffect(() => {
    angleRef.current = angle;
  }, [angle]);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    // Open the category chapter page (start of that section), not the last dish page.
    if (focusCategoryId != null) {
      const leafIndex = leaves.findIndex(
        (leaf) => leaf.kind === "category" && leaf.categoryId === focusCategoryId,
      );
      if (leafIndex >= 0) {
        const nextIndex = leafIndex + 1; // +1 accounts for cover
        if (animFrame.current) cancelAnimationFrame(animFrame.current);
        drag.current = null;
        edgeNudgeRef.current = 0;
        setEdgeNudge(0);
        setBoundHint(null);
        setIndex(nextIndex);
        indexRef.current = nextIndex;
        setAngle(0);
        angleRef.current = 0;
        setTurning(false);
        turnLive.current = false;
        onFocusCategoryHandled?.();
        return;
      }
      // Wait until filtered leaves include this chapter.
      return;
    }
    // Filters shrink/grow the book — keep the reader on a valid page.
    setIndex((current) => {
      const next = Math.min(current, Math.max(0, total - 1));
      indexRef.current = next;
      return next;
    });
  }, [total, leaves, focusCategoryId, onFocusCategoryHandled]);

  useEffect(() => {
    if (!hintVisible) return;
    const t = window.setTimeout(() => setHintVisible(false), 6000);
    return () => window.clearTimeout(t);
  }, [hintVisible]);

  const buildPageContent = useCallback(
    (pageIndex: number) => {
      if (pageIndex <= 0) {
        return (
          <CoverFace
            cover={cover}
            filterCount={filterCount}
            onOpenFilters={onOpenFilters}
            callWaiter={callWaiter}
          />
        );
      }
      const leaf = leaves[pageIndex - 1] || null;
      return (
        <BookPageFace
          leaf={leaf}
          restaurantName={cover.restaurantName}
          currencySymbol={currencySymbol}
          socials={socials}
          pageLabel={
            leaf?.kind === "toc"
              ? "Contents"
              : `${pageIndex} / ${Math.max(contentCount, 1)}`
          }
          onOpenItem={onOpenItem}
          emptyMessage={
            leaves.length
              ? undefined
              : filterCount
                ? "No dishes match these filters. Reset filters to browse the full menu."
                : "Add dishes in your restaurant menu to fill this book."
          }
          filterCount={filterCount}
          onOpenFilters={onOpenFilters}
          callWaiter={callWaiter}
          onJumpToCategory={onJumpToCategory}
        />
      );
    },
    [
      callWaiter,
      contentCount,
      cover,
      currencySymbol,
      filterCount,
      leaves,
      onJumpToCategory,
      onOpenFilters,
      onOpenItem,
      socials,
    ],
  );

  const pageContentByIndex = useMemo(() => {
    const map = new Map<number, ReactNode>();
    // Always keep prev/current/next ready so category jumps + flips never reveal an empty leaf.
    const start = Math.max(0, index - 1);
    const end = Math.min(total - 1, index + 2);
    for (let pageIndex = start; pageIndex <= end; pageIndex += 1) {
      map.set(pageIndex, buildPageContent(pageIndex));
    }
    return map;
  }, [buildPageContent, index, total]);

  const renderPageContent = (pageIndex: number) =>
    pageContentByIndex.get(pageIndex) ?? buildPageContent(pageIndex);

  /**
   * Forward: leaf starts at 0 → settles to -180 (commit) or 0 (cancel).
   * Backward: leaf starts at -180 → settles to 0 (commit) or -180 (cancel).
   * Snappy ease — cubic ease-out felt like a hang at the end of the turn.
   */
  const settle = useCallback((dir: 1 | -1, progress: number) => {
    const shouldFlip = progress > 0.28;
    const target = dir === 1 ? (shouldFlip ? -180 : 0) : shouldFlip ? 0 : -180;
    const start = angleRef.current;
    const distance = Math.abs(target - start);
    // Short finish: remaining distance only, no heavy base delay.
    const duration = Math.max(120, Math.min(280, 90 + distance * 0.85));
    const startTime = performance.now();

    const tick = (now: number) => {
      const t = clamp((now - startTime) / duration, 0, 1);
      // Ease-in-out quad — steady through the end instead of lingering.
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const next = start + (target - start) * eased;
      setAngle(next);
      angleRef.current = next;
      if (t < 1) {
        animFrame.current = requestAnimationFrame(tick);
        return;
      }

      // Batch index + flatten together. Pages are keyed by index so the revealed
      // page stays mounted as it moves from the under slot to the flip slot.
      if (shouldFlip) {
        const nextIndex = clamp(indexRef.current + dir, 0, total - 1);
        indexRef.current = nextIndex;
        setIndex(nextIndex);
      }
      setAngle(0);
      angleRef.current = 0;
      turnLive.current = false;
      setTurning(false);
      drag.current = null;
    };
    animFrame.current = requestAnimationFrame(tick);
  }, [total]);

  const beginDrag = (clientX: number, clientY: number) => {
    if (animFrame.current) cancelAnimationFrame(animFrame.current);
    turnLive.current = false;
    drag.current = {
      active: true,
      startX: clientX,
      startY: clientY,
      currentX: clientX,
      currentY: clientY,
      dir: 1,
      edge: null,
    };
    setHintVisible(false);
  };

  const moveDrag = (clientX: number, clientY: number) => {
    const d = drag.current;
    if (!d?.active) return;
    d.currentX = clientX;
    d.currentY = clientY;
    const width = stageRef.current?.clientWidth || 320;
    const delta = clientX - d.startX;
    const deltaY = clientY - d.startY;
    const currentIndex = indexRef.current;

    // Prefer horizontal page turns over tiny vertical noise.
    if (!turnLive.current && Math.abs(delta) > 10 && Math.abs(delta) >= Math.abs(deltaY) * 0.65) {
      const dir: 1 | -1 = delta < 0 ? 1 : -1;
      if (dir === 1 && currentIndex >= total - 1) {
        d.dir = dir;
        d.edge = "end";
        turnLive.current = true;
        setTurning(true);
      } else if (dir === -1 && currentIndex <= 0) {
        d.dir = dir;
        d.edge = "start";
        turnLive.current = true;
        setTurning(true);
      } else {
        d.dir = dir;
        d.edge = null;
        turnLive.current = true;
        setTurnDir(dir);
        setTurning(true);
        // Forward peels current page from flat; back peels previous page from fully folded.
        const startAngle = dir === -1 ? -180 : 0;
        setAngle(startAngle);
        angleRef.current = startAngle;
      }
    }

    if (!turnLive.current) return;

    if (d.edge) {
      const raw = d.edge === "end" ? clamp(-delta / (width * 0.55), 0, 1) : clamp(delta / (width * 0.55), 0, 1);
      const resisted = 1 - Math.pow(1 - raw, 2);
      edgeNudgeRef.current = resisted;
      setEdgeNudge(resisted);
      const nextAngle = d.edge === "end" ? -16 * resisted : 10 * resisted;
      setAngle(nextAngle);
      angleRef.current = nextAngle;
      return;
    }

    let nextAngle: number;
    if (d.dir === 1) {
      const progress = clamp(-delta / (width * 0.72), 0, 1);
      nextAngle = -180 * progress;
    } else {
      const progress = clamp(delta / (width * 0.72), 0, 1);
      nextAngle = -180 + 180 * progress;
    }
    setAngle(nextAngle);
    angleRef.current = nextAngle;
  };

  const endDrag = () => {
    const d = drag.current;
    if (!d?.active) return;
    d.active = false;
    if (!turnLive.current) {
      // Leave taps alone — native click on Add / + / − / TOC still fires once.
      drag.current = null;
      return;
    }
    if (d.edge) {
      springEdge(d.edge);
      return;
    }
    const width = stageRef.current?.clientWidth || 320;
    const delta = d.currentX - d.startX;
    const progress =
      d.dir === 1 ? clamp(-delta / (width * 0.72), 0, 1) : clamp(delta / (width * 0.72), 0, 1);
    settle(d.dir, progress);
  };

  const flipTo = (dir: 1 | -1) => {
    if (turnLive.current || turning) return;
    if (dir === 1 && index >= total - 1) {
      showBoundHint("end");
      edgeNudgeRef.current = 0.55;
      setEdgeNudge(0.55);
      setAngle(-10);
      angleRef.current = -10;
      setTurning(true);
      springEdge("end");
      return;
    }
    if (dir === -1 && index <= 0) {
      showBoundHint("start");
      edgeNudgeRef.current = 0.55;
      setEdgeNudge(0.55);
      setAngle(8);
      angleRef.current = 8;
      setTurning(true);
      springEdge("start");
      return;
    }
    setHintVisible(false);
    drag.current = {
      active: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      dir,
      edge: null,
    };
    turnLive.current = true;
    setTurnDir(dir);
    setTurning(true);
    const startAngle = dir === 1 ? 0 : -180;
    setAngle(startAngle);
    angleRef.current = startAngle;
    requestAnimationFrame(() => settle(dir, 1));
  };

  useEffect(() => {
    return () => {
      if (boundHintTimer.current) window.clearTimeout(boundHintTimer.current);
    };
  }, []);

  // Forward: flip current leaf away, reveal next underneath.
  // Backward: flip previous leaf back onto the book; keep current page underneath.
  // Edge rubber-band keeps the current page in place (no under-page swap).
  const edgePulling = edgeNudge > 0;
  const frontIndex = !edgePulling && turning && turnDir === -1 ? Math.max(index - 1, 0) : index;
  const underIndex = edgePulling
    ? index
    : turning
      ? turnDir === 1
        ? Math.min(index + 1, total - 1)
        : index
      : Math.min(index + 1, total - 1);

  const fold = Math.abs(angle) / 180;
  const shadow = 0.15 + fold * 0.55;

  const pageLayers = useMemo(() => {
    const layers: Array<{ pageIndex: number; role: "under" | "flip" }> = [];
    if (underIndex !== frontIndex) layers.push({ pageIndex: underIndex, role: "under" });
    layers.push({ pageIndex: frontIndex, role: "flip" });
    return layers;
  }, [underIndex, frontIndex]);

  const canPrev = !turning && index > 0;
  const canNext = !turning && index < total - 1;

  return (
    <div className="flex h-full min-h-0 w-full flex-col px-2 pb-1 pt-2 sm:px-4">
      <div className="menu-book-stage relative min-h-0 flex-1" ref={stageRef}>
        <div className="menu-book-stack" aria-hidden />

        <div
          className="menu-book-shell menu-book-shell-3d h-full w-full"
          style={
            edgeNudge
              ? {
                  transform: `rotateX(2.5deg) rotateY(${-1.25 + (angle > 0 ? edgeNudge * 1.5 : -edgeNudge * 1.5)}deg) translateX(${edgeNudge * (angle >= 0 ? 8 : -8)}px)`,
                }
              : undefined
          }
          onPointerDown={(event) => {
            const target = event.target as HTMLElement;
            // Keep native single-click on controls (Add / + / − / links). Capturing here
            // was double-firing those clicks and changing quantity by 2.
            if (target.closest("button, a, input, textarea, select")) return;
            (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
            beginDrag(event.clientX, event.clientY);
          }}
          onPointerMove={(event) => moveDrag(event.clientX, event.clientY)}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {/*
            Pages are keyed by pageIndex so the revealed page stays mounted when it
            moves from the under slot to the flip slot — prevents image/content remount flicker.
          */}
          {pageLayers.map(({ pageIndex, role }) => {
            const isFlip = role === "flip";
            return (
              <div
                key={pageIndex}
                className="menu-book-flip-leaf absolute inset-0 ml-[14px]"
                style={{
                  zIndex: isFlip ? 10 : 0,
                  transform: isFlip ? `rotateY(${angle}deg)` : "rotateY(0deg)",
                  transformOrigin: "left center",
                  transformStyle: "preserve-3d",
                  // Clip to the shared radius at rest; open during the peel so 3D isn't cut off.
                  overflow: isFlip && turning ? "visible" : "hidden",
                  // Prevent buried page controls from receiving taps (would double +/-).
                  pointerEvents: isFlip ? "auto" : "none",
                }}
              >
                <div
                  className="menu-book-page-face relative"
                  style={
                    isFlip && turning
                      ? { boxShadow: `inset 8px 0 18px rgba(0,0,0,${0.06 + shadow * 0.12})` }
                      : undefined
                  }
                >
                  <BookPageSlot pageIndex={pageIndex} version={leaves}>
                    {renderPageContent(pageIndex)}
                  </BookPageSlot>
                  {isFlip ? (
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 z-[5] w-6"
                      style={{
                        background: `linear-gradient(90deg, rgba(0,0,0,${0.08 + fold * 0.14}), transparent)`,
                        opacity: turning ? 1 : 0.35,
                      }}
                    />
                  ) : null}
                </div>
                <div
                  className="menu-book-page-back"
                  aria-hidden={!isFlip}
                  style={{ visibility: isFlip ? "visible" : "hidden" }}
                >
                  <PageBack restaurantName={cover.restaurantName} />
                </div>
              </div>
            );
          })}

          {/* Compact edge page turns — no dedicated bottom bar */}
          <button
            type="button"
            data-no-flip
            aria-label="Previous page"
            disabled={!canPrev}
            onClick={() => flipTo(-1)}
            className="absolute left-3 top-1/2 z-20 flex h-11 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-r-md border border-[#c4a574]/35 bg-[#1a100c]/55 text-[#f7f0e4] backdrop-blur-sm transition enabled:hover:bg-[#1a100c]/75 disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            data-no-flip
            aria-label={index === 0 ? "Open menu" : "Next page"}
            disabled={!canNext}
            onClick={() => flipTo(1)}
            className="absolute right-2 top-1/2 z-20 flex h-11 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-l-md border border-[#c4a574]/35 bg-[#1a100c]/55 text-[#f7f0e4] backdrop-blur-sm transition enabled:hover:bg-[#1a100c]/75 disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {boundHint ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-10 z-30 flex justify-center px-4">
              <div className="menu-book-bound-hint flex items-center gap-2 rounded-full border border-[#c4a574]/5 bg-[#1a100c]/92 px-3.5 py-2 text-[#f7f0e4] shadow-xl backdrop-blur">
                <BookOpen className="h-3.5 w-3.5 text-[#c4a574]" />
                <span className="text-[11px] font-semibold tracking-wide">
                  {boundHint === "end" ? "You’ve reached the end of the menu" : "You’re at the start of the book"}
                </span>
              </div>
            </div>
          ) : hintVisible ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-10 z-30 flex justify-center px-4">
              <div className="menu-book-swipe-hint flex items-center gap-2 rounded-full border border-[#c4a574]/5 bg-[#1a100c]/88 px-3.5 py-2 text-[#f7f0e4] shadow-xl backdrop-blur">
                <Hand className="h-3.5 w-3.5" />
                <span className="text-[11px] font-semibold tracking-wide">
                  {index === 0 ? "Drag left to open the book" : "Drag or tap edges to turn"}
                </span>
                <ChevronLeft className="h-3.5 w-3.5 opacity-80" />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
