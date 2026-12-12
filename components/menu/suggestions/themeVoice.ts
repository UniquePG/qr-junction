/** Creative suggestion copy + presentation voice per guest menu theme. */

export type SuggestionLayout =
  | "soft-card"
  | "serif-card"
  | "chalk"
  | "night"
  | "street"
  | "magazine"
  | "ticket"
  | "neon"
  | "thali"
  | "garden"
  | "stamp"
  | "playbill"
  | "board"
  | "lantern"
  | "polaroid"
  | "bento"
  | "book";

export type SuggestionThemeVoice = {
  dishTitle: string;
  cartTitle: string;
  addLabel: string;
  emptyReason: string;
  layout: SuggestionLayout;
  titleClass: string;
  cardClass: string;
  imageClass: string;
  reasonClass: string;
  ctaClass: string;
  showIndex?: boolean;
  indexLabel?: (index: number) => string;
};

const VOICES: Record<string, SuggestionThemeVoice> = {
  "menu-book": {
    dishTitle: "Turn the page to…",
    cartTitle: "Keep this chapter going",
    addLabel: "Slip in",
    emptyReason: "Printed beside this dish",
    layout: "book",
    titleClass: "font-serif text-[13px] font-semibold italic tracking-normal normal-case",
    cardClass: "rounded-sm border border-[#d4c4a8] bg-[#fffaf2] shadow-[2px_3px_0_rgba(28,20,16,0.06)]",
    imageClass: "h-[4.75rem] rounded-none",
    reasonClass: "font-serif italic text-[11px]",
    ctaClass: "rounded-sm border border-[#8a3f1a]/35 bg-[#8a3f1a]/08 text-[#8a3f1a]",
  },
  "nye-2027": {
    dishTitle: "Toast-worthy pairings",
    cartTitle: "Round out the midnight plate",
    addLabel: "Add",
    emptyReason: "A 2027 favourite",
    layout: "soft-card",
    titleClass: "text-[10px] font-bold uppercase tracking-[0.2em] text-[#dbbf88]",
    cardClass: "rounded-2xl border border-[#dbbf88]/35 bg-[#343f58]",
    imageClass: "h-20 rounded-t-2xl",
    reasonClass: "text-[10px] text-[#c4b396]",
    ctaClass: "rounded-full border border-[#dbbf88]/45 bg-[#dbbf88]/15 text-[#faf6ec]",
  },
  modern: {
    dishTitle: "Matches the mood",
    cartTitle: "Round out the plate",
    addLabel: "Add",
    emptyReason: "Studio pick",
    layout: "soft-card",
    titleClass: "text-[10px] font-bold uppercase tracking-[0.18em]",
    cardClass: "rounded-2xl border border-teal-900/10 bg-white shadow-sm",
    imageClass: "h-20 rounded-t-2xl",
    reasonClass: "text-[10px]",
    ctaClass: "rounded-full",
  },
  minimal: {
    dishTitle: "Quiet companions",
    cartTitle: "A little more?",
    addLabel: "Add",
    emptyReason: "Soft pairing",
    layout: "soft-card",
    titleClass: "text-[11px] font-medium tracking-[0.04em] normal-case",
    cardClass: "rounded-xl border border-neutral-200/80 bg-white",
    imageClass: "h-[4.5rem] rounded-t-xl",
    reasonClass: "text-[10px] tracking-wide",
    ctaClass: "rounded-md border border-neutral-300 bg-transparent",
  },
  premium: {
    dishTitle: "Chef’s accompaniment",
    cartTitle: "Finish the tasting",
    addLabel: "Add",
    emptyReason: "House pairing",
    layout: "serif-card",
    titleClass: "font-serif text-[12px] font-semibold tracking-[0.08em] uppercase",
    cardClass: "rounded-2xl border border-[#e2c4b0]/80 bg-[#fff9f5] shadow-[0_8px_20px_rgba(90,58,50,0.06)]",
    imageClass: "h-20 rounded-t-2xl",
    reasonClass: "font-serif italic text-[11px]",
    ctaClass: "rounded-full bg-[#9c4a56] text-[#fff9f5] border-[#9c4a56]",
  },
  cafe: {
    dishTitle: "Barista’s nudge",
    cartTitle: "One more sip?",
    addLabel: "Grab",
    emptyReason: "Counter favorite",
    layout: "chalk",
    titleClass: "font-serif text-[13px] font-bold tracking-normal normal-case",
    cardClass: "rounded-xl border border-dashed border-[#6f4e37]/35 bg-[#fffaf5]",
    imageClass: "h-[4.75rem] rounded-t-xl",
    reasonClass: "text-[10px]",
    ctaClass: "rounded-full bg-[#6f4e37] text-[#fffaf5] border-[#6f4e37]",
  },
  gourmet: {
    dishTitle: "Tasting companions",
    cartTitle: "Complete the course",
    addLabel: "Plate",
    emptyReason: "Sommelier’s nod",
    layout: "night",
    titleClass: "font-serif text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4c4a0]",
    cardClass: "rounded-2xl border border-[#d4c4a0]/25 bg-[#161310]",
    imageClass: "h-20 rounded-t-2xl",
    reasonClass: "text-[10px] text-[#9a9084]",
    ctaClass: "rounded-full border border-[#d4c4a0]/40 bg-[#d4c4a0]/12 text-[#d4c4a0]",
  },
  street: {
    dishTitle: "Hit different with…",
    cartTitle: "Don’t leave hungry",
    addLabel: "Add",
    emptyReason: "Stall classic",
    layout: "street",
    titleClass: "text-[12px] font-black uppercase tracking-[0.04em]",
    cardClass: "rounded-xl border-2 border-[#2a211c] bg-[#fffaf4] shadow-[3px_3px_0_#2a211c]",
    imageClass: "h-[5rem] rounded-t-[0.6rem]",
    reasonClass: "text-[10px] font-semibold",
    ctaClass: "rounded-md bg-[#a84b2f] text-[#fffaf4] border-[#a84b2f]",
  },
  editorial: {
    dishTitle: "Featured alongside",
    cartTitle: "Also in this issue",
    addLabel: "Clip",
    emptyReason: "Cover story pick",
    layout: "magazine",
    titleClass: "font-serif text-[13px] font-black italic tracking-normal normal-case",
    cardClass: "rounded-none border border-[#d8cfc0] bg-[#faf6ee]",
    imageClass: "h-[5.25rem] rounded-none",
    reasonClass: "font-serif italic text-[11px]",
    ctaClass: "rounded-none border border-[#2b241c] bg-[#2b241c] text-[#faf6ee]",
  },
  ticket: {
    dishTitle: "Kitchen recommends",
    cartTitle: "Punch another item",
    addLabel: "Punch",
    emptyReason: "On the check",
    layout: "ticket",
    titleClass: "font-mono text-[10px] font-bold uppercase tracking-[0.14em]",
    cardClass: "rounded-sm border border-dashed border-[#1f1a14]/50 bg-[#fffdf7] shadow-[inset_0_1px_0_rgba(0,0,0,0.04)]",
    imageClass: "h-16 rounded-none",
    reasonClass: "font-mono text-[10px]",
    ctaClass: "rounded-sm border border-[#1f1a14] bg-[#1f1a14] text-[#fffdf7] font-mono",
  },
  neon: {
    dishTitle: "After-dark picks",
    cartTitle: "Keep the night going",
    addLabel: "Glow",
    emptyReason: "Night-market heat",
    layout: "neon",
    titleClass: "text-[10px] font-black uppercase tracking-[0.22em] text-fuchsia-300",
    cardClass: "rounded-2xl border border-fuchsia-400/40 bg-[#120816] shadow-[0_0_18px_rgba(232,121,249,0.18)]",
    imageClass: "h-20 rounded-t-2xl",
    reasonClass: "text-[10px] text-cyan-200/80",
    ctaClass: "rounded-full border border-cyan-300/50 bg-cyan-400/15 text-cyan-100",
  },
  thali: {
    dishTitle: "Fill your thali",
    cartTitle: "One more katori",
    addLabel: "Serve",
    emptyReason: "Home-kitchen match",
    layout: "thali",
    titleClass: "text-[11px] font-bold uppercase tracking-[0.12em]",
    cardClass: "rounded-[1.75rem] border border-[#c4a484]/55 bg-[#fbf4ea]",
    imageClass: "mx-auto mt-2 h-[4.25rem] w-[4.25rem] rounded-full",
    reasonClass: "text-[10px]",
    ctaClass: "rounded-full",
  },
  garden: {
    dishTitle: "From the same garden",
    cartTitle: "Gather a little more",
    addLabel: "Pick",
    emptyReason: "Pressed-leaf pick",
    layout: "garden",
    titleClass: "font-serif text-[12px] font-semibold tracking-normal normal-case text-emerald-900/80",
    cardClass: "rounded-2xl border border-emerald-900/15 bg-[#f4f7ef]",
    imageClass: "h-[4.75rem] rounded-t-2xl",
    reasonClass: "text-[10px] text-emerald-900/60",
    ctaClass: "rounded-full border border-emerald-800/25 bg-emerald-900/8 text-emerald-950",
  },
  stamp: {
    dishTitle: "Collect these next",
    cartTitle: "Stamp another dish",
    addLabel: "Stamp",
    emptyReason: "Postmark pick",
    layout: "stamp",
    titleClass: "text-[10px] font-bold uppercase tracking-[0.16em]",
    cardClass:
      "rotate-[0.6deg] rounded-sm border-2 border-dashed border-[#5b4636] bg-[#fff8ef] shadow-[0_1px_0_rgba(0,0,0,0.04)]",
    imageClass: "h-[4.5rem] rounded-none",
    reasonClass: "font-mono text-[10px]",
    ctaClass: "rounded-sm border border-[#5b4636] bg-[#5b4636] text-[#fff8ef]",
    showIndex: true,
    indexLabel: (i) => `No. ${String(i + 1).padStart(2, "0")}`,
  },
  playbill: {
    dishTitle: "Supporting cast",
    cartTitle: "Encore, please",
    addLabel: "Cast",
    emptyReason: "Programme note",
    layout: "playbill",
    titleClass: "font-serif text-[12px] font-black uppercase tracking-[0.14em]",
    cardClass: "rounded-none border border-[#1d1a16] bg-[#f7f1e4]",
    imageClass: "h-[4.75rem] rounded-none",
    reasonClass: "font-serif italic text-[11px]",
    ctaClass: "rounded-none border border-[#1d1a16] bg-[#1d1a16] text-[#f7f1e4]",
    showIndex: true,
    indexLabel: (i) => `Act ${i + 1}`,
  },
  board: {
    dishTitle: "Next departure",
    cartTitle: "Add a destination",
    addLabel: "Board",
    emptyReason: "On the flap",
    layout: "board",
    titleClass: "font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-amber-200",
    cardClass: "rounded-md border border-amber-200/25 bg-[#11150f]",
    imageClass: "h-16 rounded-t-md",
    reasonClass: "font-mono text-[10px] uppercase tracking-wide text-amber-100/70",
    ctaClass: "rounded-sm border border-amber-200/40 bg-amber-200/10 text-amber-100 font-mono",
  },
  lantern: {
    dishTitle: "Lit with this",
    cartTitle: "Keep the fest warm",
    addLabel: "Add",
    emptyReason: "Festival glow",
    layout: "lantern",
    titleClass: "text-[11px] font-bold uppercase tracking-[0.14em]",
    cardClass: "rounded-[1.5rem] border border-orange-300/40 bg-[#fff5e8] shadow-[0_8px_24px_rgba(194,98,32,0.12)]",
    imageClass: "h-[4.75rem] rounded-t-[1.4rem]",
    reasonClass: "text-[10px]",
    ctaClass: "rounded-full bg-orange-700 text-orange-50 border-orange-700",
  },
  polaroid: {
    dishTitle: "Snap these too",
    cartTitle: "Pin one more",
    addLabel: "Pin",
    emptyReason: "Wall favorite",
    layout: "polaroid",
    titleClass: "text-[11px] font-semibold tracking-normal normal-case",
    cardClass: "rotate-[-1.2deg] rounded-sm border border-neutral-200 bg-white shadow-[0_10px_24px_rgba(0,0,0,0.12)]",
    imageClass: "mx-2 mt-2 h-[5.5rem] rounded-sm",
    reasonClass: "px-2 pb-1 text-center font-serif italic text-[11px]",
    ctaClass: "rounded-full",
  },
  bento: {
    dishTitle: "Fill the box",
    cartTitle: "Another compartment",
    addLabel: "Pack",
    emptyReason: "Box mate",
    layout: "bento",
    titleClass: "text-[10px] font-bold uppercase tracking-[0.16em]",
    cardClass: "rounded-xl border-2 border-[#1f1a14] bg-[#f6efe4]",
    imageClass: "h-[4.5rem] rounded-t-[0.65rem]",
    reasonClass: "text-[10px]",
    ctaClass: "rounded-md border border-[#1f1a14] bg-[#1f1a14] text-[#f6efe4]",
  },
};

const FALLBACK = VOICES.modern;

export function getSuggestionThemeVoice(themeId?: string | null): SuggestionThemeVoice {
  if (!themeId) return FALLBACK;
  return VOICES[themeId] || FALLBACK;
}
