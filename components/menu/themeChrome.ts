export type ThemeChrome = {
  page: string;
  card: string;
  title: string;
  sticky: string;
  input: string;
  footer: string;
  empty: string;
  menuChip: string;
  catPill: (active: boolean) => string;
  dietPill: (type: "ALL" | "VEG" | "NON_VEG", active: boolean) => string;
  popularPill: (active: boolean) => string;
  modal: string;
  modalMuted: string;
};

const baseDiet = (type: "ALL" | "VEG" | "NON_VEG", active: boolean, on: string, off: string) => {
  if (active) {
    if (type === "VEG") return "bg-emerald-600 text-white border-transparent";
    if (type === "NON_VEG") return "bg-red-600 text-white border-transparent";
    return on;
  }
  return off;
};

export function getThemeChrome(theme: string): ThemeChrome {
  if (theme === "gourmet") {
    return {
      page: "bg-[#0f0d0b] text-[#f3ebe0]",
      card: "bg-[#161310] border-[#d4c4a0]/15 text-[#f3ebe0]",
      title: "text-[#d4c4a0] font-serif font-black",
      sticky: "bg-[#0f0d0b]/95 border-[#2a241c]",
      input: "bg-[#161310] border-[#2a241c] focus:ring-[#d4c4a0]/20 focus:border-[#d4c4a0] text-[#f3ebe0] placeholder-[#9a9084]",
      footer: "border-[#2a241c] bg-[#0f0d0b] text-[#9a9084]",
      empty: "bg-[#161310] border-[#2a241c] text-[#f3ebe0]",
      menuChip: "bg-[#d4c4a0]/12 text-[#d4c4a0] border-[#d4c4a0]/30",
      catPill: (active) =>
        active ? "bg-[#d4c4a0] text-[#0f0d0b] border-[#d4c4a0] font-bold" : "bg-[#161310] border-[#d4c4a0]/25 text-[#d4c4a0]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#d4c4a0] text-[#0f0d0b] border-transparent font-bold", "bg-[#161310] border border-[#d4c4a0]/25 text-[#d4c4a0]"),
      popularPill: (active) =>
        active ? "bg-[#d4c4a0] text-[#0f0d0b] border-transparent font-bold" : "bg-[#161310] border border-[#d4c4a0]/30 text-[#d4c4a0]",
      modal: "bg-[#161310] text-[#f3ebe0] border border-[#d4c4a0]/15",
      modalMuted: "text-[#9a9084]",
    };
  }

  if (theme === "street") {
    return {
      page: "bg-[#f4ebe0] text-[#2a211c]",
      card: "bg-[#fffaf4] border-[#2a211c]/10 text-[#2a211c]",
      title: "text-[#a84b2f] font-black",
      sticky: "bg-[#f4ebe0]/95 border-[#2a211c]/10",
      input: "bg-[#fffaf4] border-[#2a211c]/12 focus:ring-[#a84b2f]/20 focus:border-[#a84b2f] text-[#2a211c]",
      footer: "border-[#2a211c]/10 bg-[#e8ddd0] text-[#6b5c50]",
      empty: "bg-[#fffaf4] border-[#2a211c]/10 text-[#2a211c]",
      menuChip: "bg-[#2a211c] text-[#fffaf4] border-[#2a211c]",
      catPill: (active) =>
        active ? "bg-[#a84b2f] text-[#fffaf4] border-[#a84b2f]" : "bg-[#fffaf4] border-[#2a211c]/15 text-[#2a211c]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#a84b2f] text-[#fffaf4] border-transparent font-bold", "bg-[#fffaf4] border border-[#2a211c]/15 text-[#2a211c]"),
      popularPill: (active) =>
        active ? "bg-[#c9a24d] text-[#2a211c] border-transparent font-bold" : "bg-[#fffaf4] border border-[#c9a24d] text-[#8a6a20]",
      modal: "bg-[#fffaf4] text-[#2a211c]",
      modalMuted: "text-[#6b5c50]",
    };
  }

  if (theme === "premium") {
    return {
      page: "bg-[#faf3ee] text-[#5a3a32]",
      card: "bg-[#fff9f5] border-[#e2c4b0]/70 text-[#5a3a32]",
      title: "text-[#5a3a32] font-serif font-black",
      sticky: "bg-[#faf3ee]/95 border-[#e2c4b0]/50",
      input: "bg-[#fff9f5] border-[#e2c4b0] focus:ring-[#c4876a]/25 focus:border-[#c4876a] text-[#5a3a32] placeholder-[#8a6e64]",
      footer: "border-[#e2c4b0]/55 bg-[#f3e7df] text-[#8a6e64]",
      empty: "bg-[#fff9f5] border-[#e2c4b0]/70 text-[#5a3a32]",
      menuChip: "bg-[#9c4a56] text-[#fff9f5] border-[#9c4a56]",
      catPill: (active) =>
        active ? "bg-[#9c4a56] text-[#fff9f5] border-[#9c4a56] font-bold" : "bg-[#fff9f5] border-[#e2c4b0] text-[#5a3a32]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#9c4a56] text-[#fff9f5] border-transparent font-bold", "bg-[#fff9f5] border border-[#e2c4b0] text-[#5a3a32]"),
      popularPill: (active) =>
        active ? "bg-[#c4876a] text-[#fff9f5] border-transparent font-bold" : "bg-[#fff9f5] border border-[#c4876a]/55 text-[#9c4a56]",
      modal: "bg-[#fff9f5] text-[#5a3a32]",
      modalMuted: "text-[#8a6e64]",
    };
  }

  if (theme === "cafe") {
    return {
      page: "bg-[#f3ebe3] text-[#3d2a1c]",
      card: "bg-[#fffaf5] border-[#6f4e37]/15 text-[#3d2a1c]",
      title: "text-[#6f4e37] font-serif font-black",
      sticky: "bg-[#f3ebe3]/95 border-[#6f4e37]/12",
      input: "bg-[#fffaf5] border-[#6f4e37]/18 focus:ring-[#6f4e37]/20 focus:border-[#6f4e37] text-[#3d2a1c]",
      footer: "border-[#6f4e37]/12 bg-[#e8ddd2] text-[#7a6554]",
      empty: "bg-[#fffaf5] border-[#6f4e37]/15 text-[#3d2a1c]",
      menuChip: "bg-[#6f4e37] text-[#fffaf5] border-[#6f4e37]",
      catPill: (active) =>
        active ? "bg-[#6f4e37] text-[#fffaf5] border-[#6f4e37]" : "bg-[#fffaf5] border-[#6f4e37]/25 text-[#3d2a1c]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#6f4e37] text-[#fffaf5] border-transparent", "bg-[#fffaf5] border border-[#6f4e37]/25 text-[#3d2a1c]"),
      popularPill: (active) =>
        active ? "bg-[#c4a484] text-[#3d2a1c] border-transparent font-bold" : "bg-[#fffaf5] border border-[#c4a484] text-[#6f4e37]",
      modal: "bg-[#fffaf5] text-[#3d2a1c]",
      modalMuted: "text-[#7a6554]",
    };
  }

  if (theme === "editorial") {
    return {
      page: "bg-[#efe7da] text-[#2b241c]",
      card: "bg-[#faf6ee] border-[#d8cfc0] text-[#2b241c]",
      title: "text-[#2b241c] font-serif font-black",
      sticky: "bg-[#efe7da]/95 border-[#d8cfc0]",
      input: "bg-[#faf6ee] border-[#d8cfc0] focus:ring-[#b42318]/15 focus:border-[#8a6a3b] text-[#2b241c]",
      footer: "border-[#d8cfc0] bg-[#e7dfd0] text-[#6d6356]",
      empty: "bg-[#faf6ee] border-[#d8cfc0] text-[#2b241c]",
      menuChip: "bg-[#2b241c] text-[#faf6ee] border-[#2b241c]",
      catPill: (active) =>
        active ? "bg-[#2b241c] text-[#faf6ee] border-[#2b241c]" : "bg-[#faf6ee] border-[#2b241c]/40 text-[#2b241c]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#2b241c] text-[#faf6ee] border-transparent", "bg-[#faf6ee] border border-[#2b241c]/40 text-[#2b241c]"),
      popularPill: (active) =>
        active ? "bg-[#b42318] text-white border-transparent" : "bg-[#faf6ee] border border-[#b42318]/50 text-[#b42318]",
      modal: "bg-[#faf6ee] text-[#2b241c]",
      modalMuted: "text-[#6d6356]",
    };
  }

  if (theme === "ticket") {
    return {
      page: "bg-[#e4d8bc] text-[#1c1914]",
      card: "bg-[#f7f1df] border-[#c9b78a] text-[#1c1914]",
      title: "text-[#1c1914] font-black uppercase tracking-wider",
      sticky: "bg-[#e4d8bc]/95 border-[#c9b78a]",
      input: "bg-[#f7f1df] border-[#c9b78a] focus:ring-[#b42318]/20 focus:border-[#b42318] text-[#1c1914] font-mono",
      footer: "border-[#c9b78a] bg-[#dccfb3] text-[#6b6250]",
      empty: "bg-[#f7f1df] border-[#c9b78a] text-[#1c1914]",
      menuChip: "bg-[#b42318] text-white border-[#b42318]",
      catPill: (active) =>
        active ? "bg-[#1c1914] text-[#f7f1df] border-[#1c1914]" : "bg-[#f7f1df] border-[#1c1914]/50 text-[#1c1914]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#1c1914] text-[#f7f1df] border-transparent", "bg-[#f7f1df] border border-[#1c1914]/50 text-[#1c1914]"),
      popularPill: (active) =>
        active ? "bg-[#b42318] text-white border-transparent" : "bg-[#f7f1df] border border-[#b42318] text-[#b42318]",
      modal: "bg-[#f7f1df] text-[#1c1914]",
      modalMuted: "text-[#6b6250]",
    };
  }

  if (theme === "neon") {
    return {
      page: "bg-[#080510] text-[#f5f0ff]",
      card: "bg-[#12091f] border-[#3a1d55] text-[#f5f0ff]",
      title: "text-[#ff4d9a] font-black",
      sticky: "bg-[#080510]/95 border-[#2a1540]",
      input: "bg-[#12091f] border-[#3a1d55] focus:ring-[#2de2e6]/30 focus:border-[#2de2e6] text-white placeholder-slate-500",
      footer: "border-[#2a1540] bg-[#080510] text-slate-500",
      empty: "bg-[#12091f] border-[#3a1d55] text-[#f5f0ff]",
      menuChip: "bg-[#ff4d9a]/15 text-[#ff4d9a] border-[#ff4d9a]/40",
      catPill: (active) =>
        active ? "bg-[#ff4d9a] text-[#0a0612] border-[#ff4d9a]" : "bg-[#12091f] border-[#3a1d55] text-[#c9b6e0]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#2de2e6] text-[#0a0612] border-transparent font-bold", "bg-[#12091f] border border-[#3a1d55] text-[#c9b6e0]"),
      popularPill: (active) =>
        active ? "bg-[#ff4d9a] text-[#0a0612] border-transparent font-bold" : "bg-[#12091f] border border-[#ff4d9a]/40 text-[#ff4d9a]",
      modal: "bg-[#12091f] text-[#f5f0ff] border border-[#3a1d55]",
      modalMuted: "text-[#c9b6e0]",
    };
  }

  if (theme === "thali") {
    return {
      page: "bg-[#f3e2c8] text-[#3d2414]",
      card: "bg-[#fff8ee] border-[#d4a017]/40 text-[#3d2414]",
      title: "text-[#8b3d12] font-black",
      sticky: "bg-[#f3e2c8]/95 border-[#e2c39a]",
      input: "bg-[#fff8ee] border-[#e2c39a] focus:ring-[#c45c26]/20 focus:border-[#c45c26] text-[#3d2414]",
      footer: "border-[#e2c39a] bg-[#e8d4b4] text-[#7a5a3a]",
      empty: "bg-[#fff8ee] border-[#d4a017]/35 text-[#3d2414]",
      menuChip: "bg-[#c45c26] text-white border-[#c45c26]",
      catPill: (active) =>
        active ? "bg-[#c45c26] text-white border-[#c45c26]" : "bg-[#fff8ee] border-[#d4a017]/55 text-[#8b3d12]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#c45c26] text-white border-transparent", "bg-[#fff8ee] border border-[#c45c26]/50 text-[#8b3d12]"),
      popularPill: (active) =>
        active ? "bg-[#d4a017] text-[#3d2414] border-transparent font-bold" : "bg-[#fff8ee] border border-[#d4a017] text-[#8b3d12]",
      modal: "bg-[#fff8ee] text-[#3d2414]",
      modalMuted: "text-[#7a5a3a]",
    };
  }

  if (theme === "garden") {
    return {
      page: "bg-[#e7f0e2] text-[#243026]",
      card: "bg-[#fbfef8] border-[#c5d4bf] text-[#243026]",
      title: "text-[#2f5d3a] font-serif font-black",
      sticky: "bg-[#e7f0e2]/95 border-[#c5d4bf]",
      input: "bg-[#fbfef8] border-[#c5d4bf] focus:ring-[#2f5d3a]/20 focus:border-[#2f5d3a] text-[#243026] placeholder-[#8a9e72]/70",
      footer: "border-[#c5d4bf] bg-[#dce8d6] text-[#5b6b5d]",
      empty: "bg-[#fbfef8] border-[#c5d4bf] text-[#243026]",
      menuChip: "bg-[#2f5d3a] text-[#f7fbf4] border-[#2f5d3a]",
      catPill: (active) =>
        active ? "bg-[#2f5d3a] text-[#f7fbf4] border-[#2f5d3a]" : "bg-[#fbfef8] border-[#2f5d3a]/35 text-[#2f5d3a]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#2f5d3a] text-[#f7fbf4] border-transparent", "bg-[#fbfef8] border border-[#2f5d3a]/35 text-[#2f5d3a]"),
      popularPill: (active) =>
        active ? "bg-[#d7a441] text-[#243026] border-transparent font-bold" : "bg-[#fbfef8] border border-[#d7a441] text-[#8a6a20]",
      modal: "bg-[#fbfef8] text-[#243026]",
      modalMuted: "text-[#5b6b5d]",
    };
  }

  if (theme === "stamp") {
    return {
      page: "bg-[#efe7d8] text-[#1d3557]",
      card: "bg-[#fffdf8] border-[#1d3557]/30 text-[#1d3557]",
      title: "text-[#1d3557] font-serif font-black",
      sticky: "bg-[#efe7d8]/95 border-[#d8cfbe]",
      input: "bg-[#fffdf8] border-[#1d3557]/25 focus:ring-[#c1121f]/20 focus:border-[#c1121f] text-[#1d3557]",
      footer: "border-[#d8cfbe] bg-[#e6dcc8] text-[#5c6b80]",
      empty: "bg-[#fffdf8] border-[#1d3557]/25 text-[#1d3557]",
      menuChip: "bg-[#c1121f] text-white border-[#c1121f]",
      catPill: (active) =>
        active ? "bg-[#1d3557] text-white border-[#1d3557]" : "bg-[#fffdf8] border-[#1d3557]/40 text-[#1d3557]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#1d3557] text-white border-transparent", "bg-[#fffdf8] border border-[#1d3557]/40 text-[#1d3557]"),
      popularPill: (active) =>
        active ? "bg-[#c1121f] text-white border-transparent" : "bg-[#fffdf8] border border-[#c1121f] text-[#c1121f]",
      modal: "bg-[#fffdf8] text-[#1d3557]",
      modalMuted: "text-[#5c6b80]",
    };
  }

  if (theme === "playbill") {
    return {
      page: "bg-[#141010] text-[#f6efe4]",
      card: "bg-[#f6f0e6] border-[#5a1f2a]/20 text-[#1c1412]",
      title: "text-[#e8d2a8] font-serif font-black",
      sticky: "bg-[#141010]/96 border-[#3a2a28]",
      input: "bg-[#1c1616] border-[#3a2a28] focus:ring-[#e8d2a8]/25 focus:border-[#e8d2a8] text-[#f6efe4] placeholder-stone-500",
      footer: "border-[#3a2a28] bg-[#141010] text-[#c9b49a]",
      empty: "bg-[#1c1616] border-[#3a2a28] text-[#f6efe4]",
      menuChip: "bg-[#5a1f2a] text-[#f6efe4] border-[#5a1f2a]",
      catPill: (active) =>
        active ? "bg-[#5a1f2a] text-[#f6efe4] border-[#5a1f2a]" : "bg-[#1c1616] border-[#e8d2a8]/40 text-[#e8d2a8]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#5a1f2a] text-[#f6efe4] border-transparent", "bg-[#1c1616] border border-[#e8d2a8]/40 text-[#e8d2a8]"),
      popularPill: (active) =>
        active ? "bg-[#e8d2a8] text-[#5a1f2a] border-transparent font-bold" : "bg-[#1c1616] border border-[#e8d2a8]/40 text-[#e8d2a8]",
      modal: "bg-[#f6f0e6] text-[#1c1412] border border-[#5a1f2a]/15",
      modalMuted: "text-[#6a5f52]",
    };
  }

  if (theme === "board") {
    return {
      page: "bg-[#07080b] text-[#f5e7c0]",
      card: "bg-[#12151c] border-[#2a2f3a] text-[#f5e7c0]",
      title: "text-[#f5c84c] font-mono font-bold uppercase tracking-[0.08em]",
      sticky: "bg-[#07080b]/96 border-[#222733]",
      input:
        "bg-[#12151c] border-[#2a2f3a] focus:ring-[#f5c84c]/20 focus:border-[#f5c84c] text-[#f5e7c0] placeholder:text-[#f5e7c0]/45 font-mono",
      footer: "border-[#222733] bg-[#07080b] text-[#c9b88a]",
      empty: "bg-[#12151c] border-[#2a2f3a] text-[#f5e7c0]",
      menuChip: "bg-[#f5c84c] text-[#0b0c0f] border-[#f5c84c]",
      catPill: (active) =>
        active
          ? "bg-[#f5c84c] text-[#0b0c0f] border-[#f5c84c] font-bold"
          : "bg-[#12151c] border-[#2a2f3a] text-[#f5c84c]",
      dietPill: (type, active) =>
        baseDiet(
          type,
          active,
          "bg-[#f5c84c] text-[#0b0c0f] border-transparent font-bold",
          "bg-[#12151c] border border-[#2a2f3a] text-[#f5e7c0]",
        ),
      popularPill: (active) =>
        active
          ? "bg-[#f5c84c] text-[#0b0c0f] border-transparent font-bold"
          : "bg-[#12151c] border border-[#f5c84c]/45 text-[#f5c84c]",
      modal: "bg-[#12151c] text-[#f5e7c0] border border-[#2a2f3a]",
      modalMuted: "text-[#d7c59a]",
    };
  }

  if (theme === "lantern") {
    return {
      page: "bg-[#1f0b0e] text-[#fff4d6]",
      card: "bg-[#3a1418] border-[#f3c97a]/30 text-[#fff4d6]",
      title: "text-[#f3c97a] font-black",
      sticky: "bg-[#1f0b0e]/95 border-[#5c1216]",
      input: "bg-[#3a1418] border-[#5c1216] focus:ring-[#f3c97a]/20 focus:border-[#f3c97a] text-[#fff4d6] placeholder-rose-200/40",
      footer: "border-[#5c1216] bg-[#1f0b0e] text-[#e8c39e]",
      empty: "bg-[#3a1418] border-[#5c1216] text-[#fff4d6]",
      menuChip: "bg-[#f3c97a] text-[#3a1012] border-[#f3c97a]",
      catPill: (active) =>
        active ? "bg-[#f3c97a] text-[#3a1012] border-[#f3c97a]" : "bg-[#3a1418] border-[#f3c97a]/40 text-[#f3c97a]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#f3c97a] text-[#3a1012] border-transparent", "bg-[#3a1418] border border-[#f3c97a]/40 text-[#f3c97a]"),
      popularPill: (active) =>
        active ? "bg-[#f3c97a] text-[#3a1012] border-transparent font-bold" : "bg-[#3a1418] border border-[#f3c97a]/40 text-[#f3c97a]",
      modal: "bg-[#3a1418] text-[#fff4d6] border border-[#5c1216]",
      modalMuted: "text-[#e8c39e]",
    };
  }

  if (theme === "polaroid") {
    return {
      page: "bg-[#d9c4a0] text-[#3d2a1a]",
      card: "bg-[#efe4cc] border-[#c4ae8a] text-[#3d2a1a]",
      title: "text-[#3d2a1a] font-black",
      sticky: "bg-[#d9c4a0]/95 border-[#c4ae8a]",
      input: "bg-[#efe4cc] border-[#c4ae8a] focus:ring-[#c45c26]/20 focus:border-[#c45c26] text-[#3d2a1a]",
      footer: "border-[#c4ae8a] bg-[#cbb892] text-[#6b5340]",
      empty: "bg-[#efe4cc] border-[#c4ae8a] text-[#3d2a1a]",
      menuChip: "bg-[#c45c26] text-white border-[#c45c26]",
      catPill: (active) =>
        active ? "bg-[#3d2a1a] text-[#efe4cc] border-[#3d2a1a]" : "bg-[#efe4cc] border-[#3d2a1a]/40 text-[#3d2a1a]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#3d2a1a] text-[#efe4cc] border-transparent", "bg-[#efe4cc] border border-[#3d2a1a]/40 text-[#3d2a1a]"),
      popularPill: (active) =>
        active ? "bg-[#c45c26] text-white border-transparent" : "bg-[#efe4cc] border border-[#c45c26] text-[#c45c26]",
      modal: "bg-[#efe4cc] text-[#3d2a1a]",
      modalMuted: "text-[#6b5340]",
    };
  }

  if (theme === "bento") {
    return {
      page: "bg-[#ebe4d8] text-[#2b2118]",
      card: "bg-[#fffaf1] border-[#2b2118]/15 text-[#2b2118]",
      title: "text-[#2b2118] font-black",
      sticky: "bg-[#ebe4d8]/95 border-[#2b2118]/15",
      input: "bg-[#fffaf1] border-[#2b2118]/20 focus:ring-[#b42318]/20 focus:border-[#b42318] text-[#2b2118]",
      footer: "border-[#2b2118]/15 bg-[#dfd5c4] text-[#6b6250]",
      empty: "bg-[#fffaf1] border-[#2b2118]/15 text-[#2b2118]",
      menuChip: "bg-[#1f1812] text-[#fffaf1] border-[#1f1812]",
      catPill: (active) =>
        active ? "bg-[#1f1812] text-[#fffaf1] border-[#1f1812]" : "bg-[#fffaf1] border-[#2b2118]/25 text-[#2b2118]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#1f1812] text-[#fffaf1] border-transparent", "bg-[#fffaf1] border border-[#2b2118]/25 text-[#2b2118]"),
      popularPill: (active) =>
        active ? "bg-[#b42318] text-white border-transparent" : "bg-[#fffaf1] border border-[#b42318] text-[#b42318]",
      modal: "bg-[#fffaf1] text-[#2b2118]",
      modalMuted: "text-[#6b6250]",
    };
  }

  if (theme === "minimal") {
    return {
      page: "bg-[#eef2f5] text-[#1a2a33]",
      card: "bg-white/95 border-[#d5dde4]/80 text-[#1a2a33]",
      title: "text-[#1a2a33] font-serif font-black",
      sticky: "bg-[#eef2f5]/95 border-[#d5dde4]/70",
      input: "bg-white border-[#d5dde4] focus:ring-[#3d5c6e]/20 focus:border-[#3d5c6e] text-[#1a2a33] placeholder-[#6b7c88]",
      footer: "border-[#d5dde4] bg-[#e4eaef] text-[#6b7c88]",
      empty: "bg-white border-[#d5dde4] text-[#1a2a33]",
      menuChip: "bg-[#1a2a33] text-white border-[#1a2a33]",
      catPill: (active) =>
        active ? "bg-[#1a2a33] text-white border-[#1a2a33] font-bold" : "bg-white border-[#d5dde4] text-[#1a2a33]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#1a2a33] text-white border-transparent font-bold", "bg-white border border-[#d5dde4] text-[#1a2a33]"),
      popularPill: (active) =>
        active ? "bg-[#b7791f] text-white border-transparent font-bold" : "bg-white border border-[#b7791f]/40 text-[#b7791f]",
      modal: "bg-white text-[#1a2a33]",
      modalMuted: "text-[#6b7c88]",
    };
  }

  if (theme === "modern") {
    return {
      page: "bg-[#eef2f6] text-[#0f172a]",
      card: "bg-white border-white/80 text-[#0f172a]",
      title: "text-[#0f172a] font-black",
      sticky: "bg-[#eef2f6]/95 border-[#dbe3ea]",
      input: "bg-white border-[#dbe3ea] focus:ring-[#0f766e]/20 focus:border-[#0f766e] text-[#0f172a] placeholder-[#64748b]",
      footer: "border-[#dbe3ea] bg-[#e4eaf0] text-[#64748b]",
      empty: "bg-white border-[#dbe3ea] text-[#0f172a]",
      menuChip: "bg-[#0f766e] text-white border-[#0f766e]",
      catPill: (active) =>
        active ? "bg-[#0f172a] text-white border-[#0f172a] font-bold" : "bg-white border-[#dbe3ea] text-[#0f172a]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#0f766e] text-white border-transparent font-bold", "bg-white border border-[#dbe3ea] text-[#0f172a]"),
      popularPill: (active) =>
        active ? "bg-[#0f766e] text-white border-transparent font-bold" : "bg-white border border-[#0f766e]/40 text-[#0f766e]",
      modal: "bg-white text-[#0f172a]",
      modalMuted: "text-[#64748b]",
    };
  }

  if (theme === "menu-book") {
    return {
      page: "bg-[#ebe0ce] text-[#1c1410]",
      card: "bg-[#fffaf2] border-[#d4c4a8] text-[#1c1410]",
      title: "text-[#1c1410] font-serif font-black",
      sticky: "bg-[#ebe0ce]/95 border-[#d4c4a8]",
      input: "bg-[#fffaf2] border-[#d4c4a8] focus:ring-[#8a3f1a]/20 focus:border-[#8a3f1a] text-[#1c1410]",
      footer: "border-[#d4c4a8] bg-[#e2d4be] text-[#6b5a50]",
      empty: "bg-[#f3e8d6] border-[#d4c4a8] text-[#1c1410]",
      menuChip: "bg-[#8a3f1a] text-[#fffaf2] border-[#8a3f1a]",
      catPill: (active) =>
        active ? "bg-[#8a3f1a] text-[#fffaf2] border-[#8a3f1a] font-bold" : "bg-[#fffaf2] border-[#d4c4a8] text-[#1c1410]",
      dietPill: (type, active) =>
        baseDiet(type, active, "bg-[#8a3f1a] text-[#fffaf2] border-transparent font-bold", "bg-[#fffaf2] border border-[#d4c4a8] text-[#1c1410]"),
      popularPill: (active) =>
        active ? "bg-[#c9a24d] text-[#1c1410] border-transparent font-bold" : "bg-[#fffaf2] border border-[#c9a24d] text-[#8a3f1a]",
      modal: "bg-[#fffaf2] text-[#1c1410] border border-[#d4c4a8]",
      modalMuted: "text-[#6b5a50]",
    };
  }

  if (theme === "nye-2027") {
    return {
      page: "bg-[#1c2438] text-[#faf6ec]",
      card: "bg-[#343f58] border-[#dbbf88]/35 text-[#faf6ec]",
      title: "text-[#faf6ec] font-black",
      sticky: "bg-[#1c2438]/95 border-[#dbbf88]/25",
      input: "bg-[#2a344c] border-[#dbbf88]/30 focus:ring-[#dbbf88]/25 focus:border-[#dbbf88] text-[#faf6ec] placeholder-[#c4b396]/55",
      footer: "border-[#dbbf88]/20 bg-[#232b40] text-[#c4b396]",
      empty: "bg-[#2a344c] border-[#dbbf88]/30 text-[#faf6ec]",
      menuChip: "bg-[#dbbf88] text-[#1c2438] border-[#dbbf88]",
      catPill: (active) =>
        active
          ? "bg-[#dbbf88] text-[#1c2438] border-[#dbbf88] font-bold"
          : "bg-[#2a344c] border-[#dbbf88]/40 text-[#dbbf88]",
      dietPill: (type, active) =>
        baseDiet(
          type,
          active,
          "bg-[#dbbf88] text-[#1c2438] border-transparent font-bold",
          "bg-[#2a344c] border border-[#dbbf88]/40 text-[#dbbf88]",
        ),
      popularPill: (active) =>
        active
          ? "bg-[#dbbf88] text-[#1c2438] border-transparent font-bold"
          : "bg-[#2a344c] border border-[#dbbf88]/45 text-[#dbbf88]",
      modal: "bg-[#343f58] text-[#faf6ec] border border-[#dbbf88]/35",
      modalMuted: "text-[#c4b396]",
    };
  }

  return {
    page: "bg-slate-50 text-slate-800",
    card: "bg-white border-slate-200/80 text-slate-900",
    title: "text-slate-900 font-black",
    sticky: "bg-slate-50/90 border-slate-200/80",
    input: "bg-white border-slate-200 focus:ring-primary/10 focus:border-primary text-slate-800",
    footer: "border-slate-200 bg-white text-slate-400",
    empty: "bg-white border-slate-200 text-slate-800",
    menuChip: "bg-primary/5 text-primary border-primary/10",
    catPill: (active) =>
      active ? "bg-[#001B50] text-white border-[#001B50]" : "bg-white border-slate-200 text-slate-700",
    dietPill: (type, active) =>
      baseDiet(type, active, "bg-[#001B50] text-white border-transparent", "bg-white border border-slate-200 text-slate-650"),
    popularPill: (active) =>
      active ? "bg-amber-500 text-slate-950 border-transparent font-bold" : "bg-white border border-slate-200 text-amber-600",
    modal: "bg-white text-slate-800",
    modalMuted: "text-slate-500",
  };
}

export type ThemeOfferChrome = {
  rail: string;
  card: string;
  /** Soft inset panel inside a card (callouts, item grids). */
  panel: string;
  /** Compact tappable item chip / tile. */
  chip: string;
  badge: string;
  strike: string;
  price: string;
  comboCta: string;
  title: string;
  muted: string;
  /** Thin accent edge / ribbon. */
  accent: string;
};

/** Theme-matched offer presentation — keeps rails/badges on-brand per layout. */
export function getThemeOfferChrome(theme: string): ThemeOfferChrome {
  if (theme === "gourmet") {
    return {
      rail: "gap-3",
      card: "bg-[#161310] border border-[#d4c4a0]/20 text-[#f3ebe0] shadow-[0_12px_28px_rgba(0,0,0,0.25)]",
      panel: "bg-[#1a1612] border border-[#d4c4a0]/15",
      chip: "bg-[#1a1612] border border-[#d4c4a0]/25 text-[#f3ebe0] hover:border-[#d4c4a0]/50",
      badge: "bg-[#d4c4a0] text-[#0f0d0b] border-transparent",
      strike: "text-[#9a9084]/70 line-through",
      price: "text-[#d4c4a0] font-bold",
      comboCta: "bg-[#d4c4a0] text-[#0f0d0b] hover:brightness-110",
      title: "text-[#d4c4a0] font-serif font-black",
      muted: "text-[#9a9084]",
      accent: "bg-[#d4c4a0]",
    };
  }
  if (theme === "street") {
    return {
      rail: "gap-3",
      card: "bg-[#fffaf4] border border-[#a84b2f]/30 text-[#2a211c] shadow-[0_8px_24px_rgba(42,33,28,0.08)]",
      panel: "bg-[#f4ebe0] border border-[#2a211c]/10",
      chip: "bg-white border border-[#2a211c]/15 text-[#2a211c] hover:border-[#a84b2f]",
      badge: "bg-[#a84b2f] text-[#fffaf4] border-transparent",
      strike: "text-[#6b5c50]/60 line-through",
      price: "text-[#a84b2f] font-black",
      comboCta: "bg-[#2a211c] text-[#fffaf4] hover:bg-[#3a2a22]",
      title: "text-[#a84b2f] font-black",
      muted: "text-[#6b5c50]",
      accent: "bg-[#a84b2f]",
    };
  }
  if (theme === "premium") {
    return {
      rail: "gap-3",
      card: "bg-[#fff9f5] border border-[#e2c4b0] text-[#5a3a32] shadow-[0_12px_28px_rgba(156,74,86,0.08)]",
      panel: "bg-[#faf0ea] border border-[#e2c4b0]/70",
      chip: "bg-[#fff9f5] border border-[#e2c4b0] text-[#5a3a32] hover:border-[#c4876a]",
      badge: "bg-[#9c4a56] text-[#fff9f5] border-transparent",
      strike: "text-[#8a6e64]/55 line-through",
      price: "text-[#c4876a] font-serif font-bold",
      comboCta: "bg-[#9c4a56] text-[#fff9f5] hover:bg-[#8a3f4a]",
      title: "text-[#5a3a32] font-serif font-black",
      muted: "text-[#8a6e64]",
      accent: "bg-[#c4876a]",
    };
  }
  if (theme === "cafe") {
    return {
      rail: "gap-3",
      card: "bg-[#fffaf5] border border-[#6f4e37]/20 text-[#3d2a1c] shadow-[0_10px_24px_rgba(111,78,55,0.08)]",
      panel: "bg-[#f3ebe3] border border-[#6f4e37]/12",
      chip: "bg-white border border-[#6f4e37]/20 text-[#3d2a1c] hover:border-[#6f4e37]",
      badge: "bg-[#6f4e37] text-[#fffaf5] border-transparent",
      strike: "text-[#7a6554]/65 line-through",
      price: "text-[#6f4e37] font-black",
      comboCta: "bg-[#6f4e37] text-[#fffaf5] hover:bg-[#5a3f2d]",
      title: "text-[#6f4e37] font-serif font-black",
      muted: "text-[#7a6554]",
      accent: "bg-[#6f4e37]",
    };
  }
  if (theme === "neon") {
    return {
      rail: "gap-3",
      card: "bg-[#140c22] border border-[#ff4d9a]/50 text-[#f5f0ff] shadow-[0_0_24px_rgba(255,77,154,0.15)]",
      panel: "bg-[#1a1030] border border-[#ff4d9a]/25",
      chip: "bg-[#1a1030] border border-[#2de2e6]/35 text-[#f5f0ff] hover:border-[#2de2e6]",
      badge: "bg-[#ff4d9a] text-[#0a0612] border-transparent",
      strike: "text-slate-500 line-through",
      price: "text-[#2de2e6] font-black",
      comboCta: "bg-[#2de2e6] text-[#0a0612] hover:brightness-110",
      title: "text-[#ff4d9a] font-black",
      muted: "text-[#c9b6e0]",
      accent: "bg-[#ff4d9a]",
    };
  }
  if (theme === "thali") {
    return {
      rail: "gap-3",
      card: "bg-[#fff6ea] border-2 border-[#c45c26] text-[#3d2414]",
      panel: "bg-[#ffe8d2] border border-[#c45c26]/30",
      chip: "bg-white border border-[#c45c26]/35 text-[#3d2414] hover:border-[#c45c26]",
      badge: "bg-[#c45c26] text-white border-transparent",
      strike: "text-[#7a5a3a]/60 line-through",
      price: "text-[#c45c26] font-black",
      comboCta: "bg-[#c45c26] text-white hover:bg-[#a84b1c]",
      title: "text-[#8b3d12] font-black",
      muted: "text-[#7a5a3a]",
      accent: "bg-[#c45c26]",
    };
  }
  if (theme === "ticket" || theme === "board") {
    return {
      rail: "gap-3",
      card: theme === "board"
        ? "bg-[#12151c] border border-[#f5c84c]/35 text-[#f5e7c0] font-mono"
        : "bg-[#f7f1df] border border-dashed border-[#b42318] text-[#1c1914]",
      panel: theme === "board"
        ? "bg-black/35 border border-[#f5c84c]/20"
        : "bg-[#efe6cf] border border-dashed border-[#b42318]/40",
      chip: theme === "board"
        ? "bg-[#1a1e28] border border-[#f5c84c]/30 text-[#f5e7c0] hover:border-[#f5c84c]"
        : "bg-white border border-[#b42318]/30 text-[#1c1914] hover:border-[#b42318]",
      badge: theme === "board" ? "bg-[#f5c84c] text-[#0b0c0f]" : "bg-[#b42318] text-white",
      strike: "opacity-50 line-through",
      price: theme === "board" ? "text-[#f5c84c] font-mono font-black" : "text-[#b42318] font-black",
      comboCta: theme === "board" ? "bg-[#f5c84c] text-[#0b0c0f] hover:brightness-110" : "bg-[#1c1914] text-[#f7f1df] hover:bg-black",
      title: theme === "board" ? "text-[#f5c84c] font-mono font-bold uppercase" : "text-[#1c1914] font-black uppercase",
      muted: theme === "board" ? "text-[#d7c59a]" : "text-[#6b6250]",
      accent: theme === "board" ? "bg-[#f5c84c]" : "bg-[#b42318]",
    };
  }
  if (theme === "lantern") {
    return {
      rail: "gap-3",
      card: "bg-[#3a1418] border border-[#f3c97a]/40 text-[#fff4d6]",
      panel: "bg-[#2a0e12] border border-[#f3c97a]/25",
      chip: "bg-[#2a0e12] border border-[#f3c97a]/35 text-[#fff4d6] hover:border-[#f3c97a]",
      badge: "bg-[#f3c97a] text-[#3a1012] border-transparent",
      strike: "text-[#e8c39e]/50 line-through",
      price: "text-[#f3c97a] font-black",
      comboCta: "bg-[#f3c97a] text-[#3a1012] hover:brightness-110",
      title: "text-[#f3c97a] font-black",
      muted: "text-[#e8c39e]",
      accent: "bg-[#f3c97a]",
    };
  }
  if (theme === "playbill") {
    return {
      rail: "gap-3",
      card: "bg-[#f6f0e6] border border-[#5a1f2a]/15 text-[#1c1412]",
      panel: "bg-[#efe6d8] border border-[#5a1f2a]/10",
      chip: "bg-white border border-[#5a1f2a]/15 text-[#1c1412] hover:border-[#5a1f2a]/40",
      badge: "bg-[#5a1f2a] text-[#e8d2a8] border-transparent",
      strike: "text-[#1c1412]/35 line-through",
      price: "text-[#5a1f2a] font-black",
      comboCta: "bg-[#5a1f2a] text-[#f6efe4] hover:brightness-110",
      title: "text-[#1c1412] font-serif font-black",
      muted: "text-[#6a5f52]",
      accent: "bg-[#5a1f2a]",
    };
  }
  if (theme === "garden") {
    return {
      rail: "gap-3",
      card: "bg-[#fbfef8] border border-[#2f5d3a]/20 text-[#243026]",
      panel: "bg-[#e8f2e4] border border-[#2f5d3a]/15",
      chip: "bg-white border border-[#2f5d3a]/20 text-[#243026] hover:border-[#2f5d3a]",
      badge: "bg-[#2f5d3a] text-[#f7fbf4] border-transparent",
      strike: "text-[#5b6b5d]/70 line-through",
      price: "text-[#2f5d3a] font-black",
      comboCta: "bg-[#2f5d3a] text-[#f7fbf4] hover:bg-[#244a2e]",
      title: "text-[#2f5d3a] font-serif font-black",
      muted: "text-[#5b6b5d]",
      accent: "bg-[#2f5d3a]",
    };
  }
  if (theme === "minimal") {
    return {
      rail: "gap-3",
      card: "bg-white border border-[#d5dde4] text-[#1a2a33] shadow-[0_8px_24px_rgba(45,70,85,0.06)]",
      panel: "bg-[#f4f7f9] border border-[#d5dde4]",
      chip: "bg-white border border-[#d5dde4] text-[#1a2a33] hover:border-[#7a9aab]",
      badge: "bg-[#1a2a33] text-white border-transparent",
      strike: "text-[#6b7c88]/60 line-through",
      price: "text-[#1a2a33] font-bold",
      comboCta: "bg-[#1a2a33] text-white hover:bg-[#243846]",
      title: "text-[#1a2a33] font-serif font-black",
      muted: "text-[#6b7c88]",
      accent: "bg-[#7a9aab]",
    };
  }
  if (theme === "modern") {
    return {
      rail: "gap-3",
      card: "bg-white border border-[#dbe3ea] text-[#0f172a] shadow-[0_12px_28px_rgba(15,23,42,0.07)]",
      panel: "bg-[#f8fafc] border border-[#dbe3ea]",
      chip: "bg-white border border-[#dbe3ea] text-[#0f172a] hover:border-[#0f766e]",
      badge: "bg-[#0f766e] text-white border-transparent",
      strike: "text-[#64748b]/60 line-through",
      price: "text-[#0f172a] font-bold",
      comboCta: "bg-[#0f766e] text-white hover:bg-[#0d9488]",
      title: "text-[#0f172a] font-black",
      muted: "text-[#64748b]",
      accent: "bg-[#0f766e]",
    };
  }
  if (theme === "editorial" || theme === "stamp" || theme === "polaroid" || theme === "bento") {
    return {
      rail: "gap-3",
      card: "bg-[#fffaf1] border border-[#2b2118]/20 text-[#2b2118]",
      panel: "bg-[#f3ebe0] border border-[#2b2118]/15",
      chip: "bg-white border border-[#2b2118]/20 text-[#2b2118] hover:border-[#2b2118]",
      badge: "bg-[#b42318] text-white border-transparent",
      strike: "text-[#6b6250]/70 line-through",
      price: "text-[#b42318] font-black",
      comboCta: "bg-[#2b2118] text-white hover:bg-black",
      title: "text-[#2b2118] font-black",
      muted: "text-[#6b6250]",
      accent: "bg-[#b42318]",
    };
  }
  if (theme === "nye-2027") {
    return {
      rail: "gap-3",
      card: "bg-[#343f58] border border-[#dbbf88]/35 text-[#faf6ec] shadow-[0_12px_28px_rgba(28,36,56,0.25)]",
      panel: "bg-[#2a344c] border border-[#dbbf88]/25",
      chip: "bg-[#2a344c] border border-[#dbbf88]/35 text-[#faf6ec] hover:border-[#dbbf88]/65",
      badge: "bg-[#dbbf88] text-[#1c2438] border-transparent",
      strike: "text-[#c4b396]/65 line-through",
      price: "text-[#dbbf88] font-bold",
      comboCta: "bg-[#dbbf88] text-[#1c2438] hover:brightness-105",
      title: "text-[#dbbf88] font-black",
      muted: "text-[#c4b396]",
      accent: "bg-[#dbbf88]",
    };
  }
  return {
    rail: "gap-3",
    card: "bg-white border border-rose-200 text-slate-900 shadow-sm",
    panel: "bg-rose-50/80 border border-rose-100",
    chip: "bg-white border border-rose-200 text-slate-800 hover:border-rose-400",
    badge: "bg-rose-600 text-white border-transparent",
    strike: "text-slate-400 line-through",
    price: "text-rose-700 font-bold",
    comboCta: "bg-[#001B50] text-white hover:bg-[#002a7a]",
    title: "text-slate-900 font-black",
    muted: "text-slate-500",
    accent: "bg-rose-600",
  };
}
