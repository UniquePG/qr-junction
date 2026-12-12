type Props = { themeId: string; large?: boolean };

function Bar({ className }: { className: string }) {
  return <div className={`rounded-full ${className}`} />;
}

export default function LayoutPreviewArt({ themeId, large = false }: Props) {
  const h = large ? "h-56 sm:h-72 overflow-hidden" : "h-24 overflow-hidden";

  if (themeId === "editorial") {
    return (
      <div className={`${h} flex flex-col gap-1.5 overflow-hidden bg-[#efe7da] p-2`}>
        <div className="relative h-[45%] overflow-hidden bg-[#2b241c]">
          <div className="absolute inset-x-0 top-0 flex justify-between px-1 py-0.5">
            <Bar className="h-1 w-6 bg-[#faf6ee]/50" />
            <Bar className="h-1 w-5 bg-[#b42318]/70" />
          </div>
          <div className="absolute bottom-1 left-1 right-6 h-2 bg-[#faf6ee]/85" />
        </div>
        <Bar className="h-1.5 w-16 bg-[#2b241c]" />
        <div className="flex gap-1.5">
          <div className="h-6 w-6 shrink-0 bg-[#d8cfc0]" />
          <div className="flex-1 space-y-1 pt-0.5">
            <Bar className="h-1 w-full bg-[#2b241c]/40" />
            <Bar className="h-1 w-3/4 bg-[#d8cfc0]" />
          </div>
        </div>
      </div>
    );
  }

  if (themeId === "ticket") {
    return (
      <div className={`${h} bg-[#e4d8bc] p-2`}>
        <div className="h-full space-y-1.5 border border-[#c9b78a] bg-[#f7f1df] p-2 shadow-[0_3px_0_#c9b78a]">
          <Bar className="mx-auto h-1 w-12 bg-[#1c1914]" />
          <div className="flex items-center gap-1.5">
            <div className="h-5 w-5 shrink-0 rounded-[2px] bg-[#efe6cf]" />
            <Bar className="h-1 flex-1 bg-[#1c1914]/35" />
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-5 w-5 shrink-0 rounded-[2px] bg-[#e5d9be]" />
            <Bar className="h-1 flex-1 bg-[#1c1914]/35" />
          </div>
          <Bar className="h-1 w-3/4 bg-[#b42318]/50" />
        </div>
      </div>
    );
  }

  if (themeId === "neon") {
    return (
      <div className={`${h} flex gap-2 overflow-hidden bg-[#080510] p-2`}>
        <div className="w-2/3 space-y-1 rounded-xl border border-[#ff4d9a]/35 bg-[#12091f] p-1.5 shadow-[0_0_12px_rgba(255,77,154,0.12)]">
          <div className="h-10 rounded-lg bg-gradient-to-br from-[#ff4d9a]/35 to-[#2de2e6]/20" />
          <Bar className="h-1.5 w-16 bg-[#2de2e6]" />
        </div>
        <div className="w-1/3 rounded-xl border border-[#3a1d55] bg-[#12091f] p-1.5">
          <div className="h-10 rounded-lg bg-[#2de2e6]/15" />
        </div>
      </div>
    );
  }

  if (themeId === "thali") {
    return (
      <div className={`${h} bg-[#f3e2c8] p-2`}>
        <div className="mb-1 flex justify-center gap-1">
          <div className="h-3 w-1 -rotate-[30deg] rounded-full bg-[#d4a017]" />
          <div className="h-3 w-1 rotate-[30deg] rounded-full bg-[#d4a017]" />
        </div>
        <div className="rounded-[1.2rem] bg-gradient-to-br from-[#f6e08a] via-[#d4a017] to-[#8b3d12] p-[2px]">
          <div className="grid grid-cols-2 gap-1.5 rounded-[1.05rem] bg-[#fff8ee] p-1.5">
            {["#e2c39a", "#d4a017", "#c45c26", "#f0dcc0"].map((color) => (
              <div key={color} className="flex flex-col items-center gap-1">
                <div
                  className="h-7 w-7 rounded-full border-2 border-[#d4a017] shadow-sm"
                  style={{ background: color }}
                />
                <Bar className="h-1 w-7 bg-[#8b3d12]/45" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (themeId === "garden") {
    return (
      <div className={`${h} bg-[#e7f0e2] p-2 space-y-1.5`}>
        {[0, 1].map((i) => (
          <div key={i} className="flex gap-2 rounded-2xl border border-[#c5d4bf]/80 bg-[#fbfef8] p-1.5 shadow-sm">
            <div className="h-7 w-7 rounded-xl bg-[#dfead8]" />
            <div className="flex-1 space-y-1 pt-0.5">
              <Bar className="h-1.5 w-16 bg-[#2f5d3a]" />
              <Bar className="h-1 w-10 bg-[#c5d4bf]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (themeId === "gourmet") {
    return (
      <div className={`${h} space-y-1.5 bg-[#0f0d0b] p-2`}>
        <Bar className="mx-auto h-1.5 w-20 bg-[#d4c4a0]" />
        <div className="grid grid-cols-2 gap-1.5">
          <div className="h-12 rounded-xl border border-[#d4c4a0]/25 bg-[#161310]" />
          <div className="h-12 rounded-xl border border-[#d4c4a0]/25 bg-[#161310]" />
        </div>
      </div>
    );
  }

  if (themeId === "street") {
    return (
      <div className={`${h} bg-[#f4ebe0] p-2`}>
        <div className="mb-1.5 rounded-lg bg-[#2a211c] px-1.5 py-1">
          <Bar className="h-1 w-10 bg-[#c9a24d]" />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="overflow-hidden rounded-xl border border-[#2a211c]/10 bg-[#fffaf4]">
            <div className="h-8 bg-[#3a2a22]" />
            <Bar className="m-1.5 h-1.5 w-10 bg-[#a84b2f]" />
          </div>
          <div className="overflow-hidden rounded-xl border border-[#2a211c]/10 bg-[#fffaf4]">
            <div className="h-8 bg-[#4a342a]" />
            <Bar className="m-1.5 h-1.5 w-10 bg-[#a84b2f]" />
          </div>
        </div>
      </div>
    );
  }

  if (themeId === "cafe") {
    return (
      <div className={`${h} space-y-1.5 bg-[#f3ebe3] p-2`}>
        <div className="rounded-lg bg-[#2c241c] px-1.5 py-1">
          <Bar className="h-1.5 w-14 bg-[#c4a484]" />
        </div>
        <div className="overflow-hidden rounded-xl border border-[#6f4e37]/15 bg-[#fffaf5]">
          <div className="h-8 bg-[#ebe0d4]" />
          <Bar className="m-1.5 h-1.5 w-12 bg-[#6f4e37]" />
        </div>
      </div>
    );
  }

  if (themeId === "premium") {
    return (
      <div className={`${h} space-y-1.5 bg-[#faf3ee] p-2`}>
        <Bar className="mx-auto h-2 w-16 bg-[#9c4a56]/65" />
        <div className="mx-auto flex items-center justify-center gap-1">
          <span className="h-px w-4 bg-[#c4876a]/70" />
          <span className="h-1 w-1 rounded-full bg-[#9c4a56]/70" />
          <span className="h-px w-4 bg-[#c4876a]/70" />
        </div>
        <div className="h-9 overflow-hidden rounded-xl border border-[#e2c4b0] bg-[#fff9f5]">
          <div className="h-5 bg-gradient-to-br from-[#f6e4d8] to-[#d4a088]" />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="flex flex-col items-center rounded-xl border border-[#e2c4b0] bg-[#fff9f5] p-1.5">
            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-[#f3e8df] to-[#c9a892]" />
            <Bar className="mt-1 h-1 w-8 bg-[#5a3a32]/40" />
          </div>
          <div className="flex flex-col items-center rounded-xl border border-[#e2c4b0] bg-[#fff9f5] p-1.5">
            <div className="h-6 w-6 rounded-full bg-gradient-to-br from-[#f8e6e2] to-[#d49aa0]" />
            <Bar className="mt-1 h-1 w-7 bg-[#5a3a32]/40" />
          </div>
        </div>
      </div>
    );
  }

  if (themeId === "minimal") {
    return (
      <div className={`${h} space-y-1.5 bg-[#eef2f5] p-2`}>
        <div className="flex items-end justify-between">
          <Bar className="h-2 w-14 bg-[#1a2a33]/70" />
          <Bar className="h-2 w-4 rounded-full bg-[#e8eef2]" />
        </div>
        <div className="flex gap-1.5 rounded-xl border border-[#d5dde4] bg-white p-1.5">
          <div className="h-8 w-8 rounded-lg bg-[#e8eef2]" />
          <div className="flex-1 space-y-1 pt-0.5">
            <Bar className="h-1.5 w-full bg-[#1a2a33]/45" />
            <Bar className="h-1 w-2/3 bg-[#7a9aab]/50" />
          </div>
        </div>
        <div className="flex gap-1.5 rounded-xl border border-[#d5dde4] bg-white p-1.5">
          <div className="h-8 w-8 rounded-lg bg-[#dde7ed]" />
          <div className="flex-1 space-y-1 pt-0.5">
            <Bar className="h-1.5 w-full bg-[#1a2a33]/45" />
            <Bar className="h-1 w-1/2 bg-[#7a9aab]/50" />
          </div>
        </div>
      </div>
    );
  }

  if (themeId === "stamp") {
    return (
      <div className={`${h} bg-[#efe7d8] p-2`}>
        <div className="mb-1 h-1 w-full bg-[repeating-linear-gradient(90deg,#c1121f_0_6px,#1d3557_6px_12px,#efe7d8_12px_18px)]" />
        <div className="grid grid-cols-2 gap-1.5">
          <div className="space-y-1 border border-[#1d3557]/40 bg-[#fffdf8] p-1">
            <div className="h-8 bg-[#e9e1d2]" />
            <Bar className="h-1 w-10 bg-[#1d3557]" />
          </div>
          <div className="space-y-1 border border-[#1d3557]/40 bg-[#fffdf8] p-1">
            <div className="h-8 bg-[#d8cfbe]" />
            <Bar className="h-1 w-8 bg-[#1d3557]" />
          </div>
        </div>
      </div>
    );
  }

  if (themeId === "playbill") {
    return (
      <div className={`${h} bg-[#141010] p-2`}>
        <div className="h-full overflow-hidden rounded-sm border border-[#3a2a28] bg-[#f6f0e6]">
          <div className="bg-[#5a1f2a] px-1.5 py-1 text-center">
            <Bar className="mx-auto h-1 w-10 bg-[#e8d2a8]/80" />
          </div>
          <div className="space-y-1 border-t border-[#5a1f2a]/40 p-1.5">
            <Bar className="h-1 w-full bg-[#5a1f2a]/25" />
            <Bar className="h-1 w-4/5 bg-[#5a1f2a]/20" />
            <Bar className="h-1 w-full bg-[#5a1f2a]/25" />
          </div>
        </div>
      </div>
    );
  }

  if (themeId === "board") {
    return (
      <div className={`${h} bg-[#0b0c0f] p-2 space-y-1.5`}>
        <Bar className="h-2 w-16 bg-amber-400" />
        <Bar className="h-1.5 w-full bg-amber-700/50" />
        <Bar className="h-1.5 w-full bg-amber-700/50" />
        <Bar className="h-1.5 w-3/4 bg-amber-700/50" />
      </div>
    );
  }

  if (themeId === "lantern") {
    return (
      <div className={`${h} bg-[#2a0f12] p-2 flex items-end justify-center gap-2`}>
        <div className="w-10 rounded-b-2xl bg-[#8b1e24] border border-[#f3c97a]/50 h-16" />
        <div className="w-10 rounded-b-2xl bg-[#8b1e24] border border-[#f3c97a]/50 h-12" />
      </div>
    );
  }

  if (themeId === "polaroid") {
    return (
      <div className={`${h} bg-[#d9c4a0] p-2 flex items-center justify-center gap-2`}>
        <div className="w-12 bg-white p-1 -rotate-6 shadow-sm">
          <div className="h-8 bg-[#c45c26]/40" />
        </div>
        <div className="w-12 bg-white p-1 rotate-6 shadow-sm">
          <div className="h-8 bg-[#3d2a1a]/30" />
        </div>
      </div>
    );
  }

  if (themeId === "bento") {
    return (
      <div className={`${h} bg-[#ebe4d8] p-2`}>
        <div className="h-full rounded-xl border border-[#1a1510] bg-[#1f1812] p-1">
          <div className="grid h-full grid-cols-2 gap-1 rounded-lg bg-[#ebe3d4] p-1">
            <div className="col-span-2 rounded-md bg-[#fffaf1]" />
            <div className="rounded-md bg-[#e8dcc6]" />
            <div className="rounded-md bg-[#d7c7aa]" />
          </div>
        </div>
      </div>
    );
  }

  if (themeId === "menu-book") {
    return (
      <div className={`${h} bg-[#2a1810] p-2 flex items-center justify-center`}>
        <div className="relative flex h-[85%] w-[92%] overflow-hidden rounded-sm shadow-lg">
          <div className="w-1/2 border-r border-[#c4a574]/40 bg-gradient-to-br from-[#f7efe2] to-[#ebe0cd] p-1.5 space-y-1">
            <Bar className="h-1 w-8 bg-[#8a3f1a]" />
            <Bar className="h-1 w-10 bg-[#d4c4a8]" />
            <Bar className="h-1 w-7 bg-[#d4c4a8]" />
          </div>
          <div className="w-1/2 bg-gradient-to-bl from-[#f3e8d4] to-[#e6d7be] p-1.5 space-y-1">
            <Bar className="h-1 w-8 bg-[#8a3f1a]" />
            <Bar className="h-1 w-9 bg-[#d4c4a8]" />
            <Bar className="h-1 w-6 bg-[#d4c4a8]" />
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 bg-gradient-to-r from-[#2a1810]/25 via-[#2a1810]/10 to-[#2a1810]/25" />
        </div>
      </div>
    );
  }

  if (themeId === "nye-2027") {
    return (
      <div className={`${h} relative overflow-hidden bg-[#1c2438] p-2`}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(219,191,136,0.28),transparent_55%)]" />
        <div className="relative flex h-full flex-col justify-between">
          <div className="text-center">
            <Bar className="mx-auto h-1 w-8 bg-[#dbbf88]/80" />
            <p className="mt-1 text-[11px] font-black tracking-[0.2em] text-[#faf6ec]">2027</p>
          </div>
          <div className="space-y-1.5">
            <div className="overflow-hidden rounded-xl border border-[#dbbf88]/40 bg-[#343f58]">
              <div className="h-7 bg-gradient-to-br from-[#dbbf88]/40 to-[#2a344c]" />
              <Bar className="m-1.5 h-1 w-12 bg-[#faf6ec]/75" />
            </div>
            <div className="overflow-hidden rounded-xl border border-[#dbbf88]/25 bg-[#2a344c]">
              <Bar className="m-1.5 h-1 w-10 bg-[#dbbf88]/55" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (themeId === "modern") {
    return (
      <div className={`${h} space-y-1.5 bg-[#eef2f6] p-2`}>
        <div className="rounded-xl border border-white bg-gradient-to-br from-white to-[#ecfdf8] px-1.5 py-1">
          <Bar className="h-1.5 w-16 bg-[#0f172a]/70" />
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="overflow-hidden rounded-xl border border-white bg-white shadow-sm">
            <div className="h-7 bg-gradient-to-br from-[#d9f2ef] to-[#5bb8ad]" />
            <Bar className="m-1 h-1 w-10 bg-[#0f172a]/45" />
          </div>
          <div className="overflow-hidden rounded-xl border border-white bg-white shadow-sm">
            <div className="h-7 bg-gradient-to-br from-[#fde8df] to-[#e89578]" />
            <Bar className="m-1 h-1 w-8 bg-[#0f172a]/45" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${h} bg-slate-50 p-2 space-y-1.5`}>
      <div className="h-12 rounded-2xl bg-white border border-slate-200 flex overflow-hidden">
        <div className="flex-1 p-1.5 space-y-1">
          <Bar className="h-1.5 w-14 bg-slate-800" />
          <Bar className="h-1 w-10 bg-slate-300" />
        </div>
        <div className="w-10 bg-slate-300" />
      </div>
      <div className="h-12 rounded-2xl bg-white border border-slate-200" />
    </div>
  );
}
