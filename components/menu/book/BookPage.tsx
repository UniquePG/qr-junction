"use client";

import { Globe, Instagram, Mail, Phone } from "lucide-react";
import type { MenuItem } from "@/components/menu/types";
import type { BookLeaf } from "@/components/menu/book/paginate";
import { BookDish } from "@/components/menu/book/BookDish";
import {
  BookCallWaiterButton,
  type BookCallWaiterTarget,
} from "@/components/menu/book/BookCallWaiter";
import { BookContents } from "@/components/menu/book/BookContents";
import { BookFilterButton } from "@/components/menu/book/BookFilters";

export type BookSocials = {
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  instagram?: string | null;
};

function SocialFooter({ socials }: { socials: BookSocials }) {
  const links = [
    socials.instagram
      ? {
          href: socials.instagram.startsWith("http")
            ? socials.instagram
            : `https://instagram.com/${socials.instagram.replace(/^@/, "")}`,
          icon: Instagram,
          label: "Instagram",
        }
      : null,
    socials.whatsapp || socials.phone
      ? {
          href: `https://wa.me/${(socials.whatsapp || socials.phone || "").replace(/\D/g, "")}`,
          icon: Phone,
          label: "WhatsApp",
        }
      : null,
    socials.website
      ? {
          href: socials.website.startsWith("http") ? socials.website : `https://${socials.website}`,
          icon: Globe,
          label: "Website",
        }
      : null,
    socials.email
      ? {
          href: `mailto:${socials.email}`,
          icon: Mail,
          label: "Email",
        }
      : null,
  ].filter(Boolean) as Array<{ href: string; icon: typeof Instagram; label: string }>;

  if (!links.length) {
    return (
      <p className="text-center text-[9px] uppercase tracking-[0.18em] text-[#a08b7c]">Handcrafted for your table</p>
    );
  }

  // Plain glyphs only — radius/bg boxes alias into uneven rings under shell 3D tilt.
  return (
    <div className="menu-book-socials flex items-center justify-end gap-3.5">
      {links.map((link) => {
        const Icon = link.icon;
        return (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            aria-label={link.label}
            className="menu-book-social-link text-[#8a3f1a] no-underline opacity-80 transition-opacity hover:opacity-100 focus-visible:opacity-100"
            onClick={(event) => event.stopPropagation()}
          >
            <Icon className="block h-4 w-4" strokeWidth={1.65} aria-hidden />
          </a>
        );
      })}
    </div>
  );
}

export function BookPageFace({
  leaf,
  restaurantName,
  currencySymbol,
  socials,
  pageLabel,
  onOpenItem,
  emptyMessage,
  filterCount = 0,
  onOpenFilters,
  callWaiter,
  onJumpToCategory,
}: {
  leaf: BookLeaf | null;
  restaurantName: string;
  currencySymbol: string;
  socials: BookSocials;
  pageLabel: string;
  onOpenItem: (item: MenuItem) => void;
  emptyMessage?: string;
  filterCount?: number;
  onOpenFilters?: () => void;
  callWaiter?: BookCallWaiterTarget | null;
  onJumpToCategory?: (categoryId: number) => void;
}) {
  return (
    <div className="menu-book-paper relative flex h-full min-h-0 flex-col">
      {/* Soft plastic-sleeve sheen — flush to parent clip, no competing radius */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-br from-white/35 via-transparent to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[8px] z-[1] rounded-[8px] border border-[#c4a574]/22"
      />

      <header className="relative z-[2] flex shrink-0 items-center justify-between gap-3 border-b border-[#d4c4a8]/80 px-3.5 py-2.5">
        <p className="min-w-0 truncate text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1c1410]">
          {restaurantName}
        </p>
        <p className="shrink-0 text-[9px] tabular-nums tracking-wide text-[#a08b7c]">{pageLabel}</p>
      </header>

      <div className="relative z-[2] min-h-0 flex-1 overflow-hidden px-3.5 py-3">
        {!leaf ? (
          <div className="flex h-full items-center justify-center px-3 text-center">
            <p className="text-sm italic text-[#a08b7c]">
              {emptyMessage || "This menu book has no dishes yet."}
            </p>
          </div>
        ) : leaf.kind === "toc" ? (
          <BookContents entries={leaf.entries} onJumpToCategory={onJumpToCategory} />
        ) : leaf.kind === "category" ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#c4a574]">Chapter</p>
            <h2 className="mt-3 text-[clamp(1.45rem,6vw,2rem)] font-semibold leading-tight text-[#1c1410]">
              {leaf.name}
            </h2>
            <div className="mt-5 h-px w-16 bg-gradient-to-r from-transparent via-[#c4a574] to-transparent" />
            <p className="mt-4 text-[12px] italic text-[#6b5a50]">Swipe left to turn the page</p>
          </div>
        ) : (
          <div className="flex h-full min-h-0 flex-col">
            <p className="mb-2 shrink-0 text-center text-[10px] font-bold uppercase tracking-[0.22em] text-[#8a3f1a]">
              {leaf.categoryName}
            </p>
            <div
              className={`flex min-h-0 flex-1 flex-col ${
                leaf.items.length === 1 ? "gap-0" : "justify-evenly gap-5"
              }`}
            >
              {leaf.items.map((item, i) => (
                <div
                  key={item.id}
                  className={`min-h-0 ${leaf.items.length === 1 ? "flex-1" : "flex-[1.15] basis-0"}`}
                >
                  <BookDish
                    item={item}
                    currencySymbol={currencySymbol}
                    onOpen={onOpenItem}
                    imageSide={i % 2 === 0 ? "left" : "right"}
                    layout={leaf.items.length === 1 ? "column" : "row"}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <footer className="relative z-[2] shrink-0 border-t border-[#d4c4a8]/80 px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 shrink-0 items-center gap-1.5">
            {onOpenFilters ? <BookFilterButton count={filterCount} onClick={onOpenFilters} /> : null}
            {callWaiter ? <BookCallWaiterButton {...callWaiter} /> : null}
          </div>
          <div className="min-w-0 flex-1">
            <SocialFooter socials={socials} />
          </div>
        </div>
      </footer>
    </div>
  );
}
