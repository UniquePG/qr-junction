"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Download,
  Loader2,
  Palette,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { apiRequest, qrService, uploadService } from "@/lib/api";
import { endpoints } from "@/lib/api/endpoints";
import { getQrUrl } from "@/utils/qrUrl";
import { RestaurantQRCard } from "@/components/restaurant/RestaurantQRCard";
import {
  designFromTheme,
  getDefaultQrCardDesign,
  normalizeQrCardDesign,
  QR_CARD_THEMES,
  resolveQrCardDesign,
  type QrCardBorderStyle,
  type QrCardDesign,
  type QrCardFrameId,
  type QrCardThemeId,
  type QrLogoPreset,
} from "@/lib/restaurant/qrCardDesign";
import {
  exportQrCard,
  type QrCardExportFormat,
} from "@/lib/restaurant/exportQrCard";

const COLOR_PRESETS = [
  "#000000",
  "#1C1410",
  "#C4622D",
  "#8B5A2B",
  "#C4A574",
  "#E85D04",
  "#1B5E3B",
  "#C45C6A",
  "#2563EB",
  "#FFFFFF",
];

const BORDER_OPTIONS: Array<{ id: QrCardBorderStyle; label: string }> = [
  { id: "none", label: "None" },
  { id: "thin", label: "Thin" },
  { id: "thick", label: "Thick" },
  { id: "double", label: "Double" },
  { id: "dashed", label: "Dashed" },
];

const FRAME_OPTIONS: Array<{ id: QrCardFrameId; label: string }> = [
  { id: "plain", label: "Plain" },
  { id: "matte", label: "Matte" },
  { id: "gold_foil", label: "Gold foil" },
  { id: "chalkboard", label: "Chalkboard" },
  { id: "kraft", label: "Kraft" },
  { id: "linen", label: "Linen" },
];

const LOGO_OPTIONS: Array<{ id: QrLogoPreset; label: string }> = [
  { id: "none", label: "No logo" },
  { id: "coffee", label: "Coffee" },
  { id: "fork_knife", label: "Fork & knife" },
  { id: "chef_hat", label: "Chef hat" },
  { id: "star", label: "Star" },
  { id: "brand", label: "Brand" },
  { id: "instagram", label: "Instagram" },
];

type QrLike = {
  id: number;
  shortCode: string;
  name: string;
  fgColor?: string | null;
  bgColor?: string | null;
  logoUrl?: string | null;
  customDesign?: Record<string, unknown> | null;
};

export type RestaurantQRCardDesignerProps = {
  isOpen: boolean;
  onClose: () => void;
  /** Current QR being previewed (table or menu). */
  qrCode: QrLike;
  /** Preview title line (table number or menu name). */
  title: string;
  subtitle?: string | null;
  restaurantDesign: unknown;
  menuTheme?: string | null;
  /** When true, show per-table override controls. */
  allowTableOverride?: boolean;
  onSaved: (payload: {
    restaurantDesign: QrCardDesign;
    qrCode?: QrLike;
    mode: "restaurant" | "override" | "clear_override";
  }) => void;
};

export function RestaurantQRCardDesigner({
  isOpen,
  onClose,
  qrCode,
  title,
  subtitle,
  restaurantDesign,
  menuTheme,
  allowTableOverride = false,
  onSaved,
}: RestaurantQRCardDesignerProps) {
  const [design, setDesign] = useState<QrCardDesign>(getDefaultQrCardDesign());
  const [tableOnly, setTableOnly] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const previewCardId = `designer-card-${qrCode.id}`;
  const previewQrId = `designer-qr-${qrCode.id}`;

  useEffect(() => {
    if (!isOpen) return;
    const base = normalizeQrCardDesign(restaurantDesign, menuTheme);
    const override = qrCode.customDesign?.cardOverride;
    const hasOverride = Boolean(override && typeof override === "object");
    setTableOnly(allowTableOverride && hasOverride);
    setDesign(
      hasOverride && allowTableOverride
        ? resolveQrCardDesign(restaurantDesign, override, menuTheme)
        : base,
    );
    setDownloadOpen(false);
    setPreviewOpen(false);
  }, [isOpen, restaurantDesign, qrCode, menuTheme, allowTableOverride]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving && !uploadingLogo) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, saving, uploadingLogo, onClose]);

  const patch = (partial: Partial<QrCardDesign>) => {
    setDesign((prev) => ({ ...prev, ...partial }));
  };

  const applyTheme = (themeId: QrCardThemeId) => {
    setDesign(designFromTheme(themeId, menuTheme));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      toast.error("Please upload an image smaller than 1MB.");
      return;
    }
    setUploadingLogo(true);
    try {
      const uploadData = new FormData();
      uploadData.append("file", file);
      const res = await uploadService.file(uploadData);
      if (!res.ok) throw new Error("Upload failed");
      const result = await res.json();
      patch({ logoUrl: result.url, logoPreset: "none" });
      toast.success("Logo uploaded");
    } catch {
      toast.error("Logo upload failed");
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (tableOnly && allowTableOverride) {
        const existing =
          qrCode.customDesign && typeof qrCode.customDesign === "object"
            ? { ...qrCode.customDesign }
            : {};
        const customDesign = {
          ...existing,
          logoPreset: design.logoPreset,
          cardOverride: design,
        };
        const res = await qrService.update(qrCode.id, {
          fgColor: design.fgColor,
          bgColor: design.bgColor,
          logoUrl: design.logoUrl,
          customDesign,
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error || "Failed to save table override");
        }
        const data = await res.json();
        toast.success("Saved design for this table only");
        onSaved({
          restaurantDesign: normalizeQrCardDesign(restaurantDesign, menuTheme),
          qrCode: data.qrCode,
          mode: "override",
        });
        onClose();
        return;
      }

      const res = await apiRequest({
        method: "PUT",
        url: endpoints.restaurant.qrCardDesign,
        data: { design, menuTheme, cascadeColors: true },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to save restaurant design");
      }
      const data = await res.json();
      toast.success(
        data.cascaded
          ? `Restaurant design saved · updated ${data.cascaded} QR codes`
          : "Restaurant design saved",
      );
      onSaved({
        restaurantDesign: data.design,
        mode: "restaurant",
      });
      onClose();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not save design");
    } finally {
      setSaving(false);
    }
  };

  const handleClearOverride = async () => {
    if (!allowTableOverride) return;
    setSaving(true);
    try {
      const existing =
        qrCode.customDesign && typeof qrCode.customDesign === "object"
          ? { ...qrCode.customDesign }
          : {};
      delete existing.cardOverride;
      const restaurant = normalizeQrCardDesign(restaurantDesign, menuTheme);
      const res = await qrService.update(qrCode.id, {
        fgColor: restaurant.fgColor,
        bgColor: restaurant.bgColor,
        logoUrl: restaurant.logoUrl,
        customDesign: { ...existing, logoPreset: restaurant.logoPreset },
      });
      if (!res.ok) throw new Error("Failed to reset");
      const data = await res.json();
      setTableOnly(false);
      setDesign(restaurant);
      toast.success("Reset to restaurant default");
      onSaved({
        restaurantDesign: restaurant,
        qrCode: data.qrCode,
        mode: "clear_override",
      });
    } catch {
      toast.error("Could not reset override");
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async (format: QrCardExportFormat) => {
    setExporting(true);
    setDownloadOpen(false);
    try {
      const ok = await exportQrCard({
        cardId: previewCardId,
        qrSvgId: previewQrId,
        filenameBase: `qr-${title}`,
        format,
      });
      if (!ok) throw new Error("Export failed");
      toast.success(`Downloaded ${format.toUpperCase()}`);
    } catch {
      toast.error("Download failed");
    } finally {
      setExporting(false);
    }
  };

  const qrValue = useMemo(() => getQrUrl(qrCode.shortCode), [qrCode.shortCode]);

  const closeCustomizer = () => {
    if (saving || uploadingLogo) return;
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="restaurant-qr-card-title"
    >
      <button
        type="button"
        aria-label="Close customizer"
        className="absolute inset-0 cursor-pointer border-none bg-[#1C1410]/40"
        onClick={closeCustomizer}
      />
      <aside className="absolute inset-y-0 right-0 flex h-full w-full max-w-[960px] flex-col bg-white shadow-2xl">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 px-4 sm:px-5">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Restaurant QR card
            </p>
            <h2
              id="restaurant-qr-card-title"
              className="truncate text-base font-bold text-[#001B50] sm:text-lg"
            >
              Customize table card
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={closeCustomizer}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-none bg-slate-100 text-slate-600 hover:bg-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row lg:overflow-hidden">
          <button
            type="button"
            aria-expanded={previewOpen}
            onClick={() => setPreviewOpen((open) => !open)}
            className="flex h-12 w-full shrink-0 cursor-pointer items-center justify-between border-b border-slate-200 bg-slate-50 px-4 text-left lg:hidden"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#001B50]">
              <Sparkles className="h-4 w-4 text-primary" />
              Live preview
            </span>
            <ChevronDown
              className={`h-4 w-4 text-slate-500 transition-transform ${previewOpen ? "rotate-180" : ""}`}
            />
          </button>

          <div
            className={`${previewOpen ? "block" : "hidden"} max-h-[52dvh] shrink-0 overflow-y-auto border-b border-slate-200 bg-slate-50 px-4 py-4 lg:block lg:max-h-none lg:w-[300px] lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-5 lg:py-6`}
          >
            <div className="text-center">
              <span className="hidden items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary lg:inline-flex">
                <Sparkles className="h-3 w-3" /> Live preview
              </span>
              <p className="truncate text-sm font-semibold text-slate-800 lg:mt-2">
                {qrCode.name || title}
              </p>
            </div>
            <div className="mx-auto mt-4 w-full max-w-[220px]">
              <RestaurantQRCard
                cardId={previewCardId}
                qrSvgId={previewQrId}
                design={design}
                qrValue={qrValue}
                title={title}
                subtitle={subtitle}
                qrSize={160}
                className="w-full shadow-sm"
              />
            </div>
            <div className="relative mt-4">
              <button
                type="button"
                disabled={exporting}
                onClick={() => setDownloadOpen((v) => !v)}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                {exporting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Download card
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>
              {downloadOpen ? (
                <div className="absolute left-0 right-0 z-10 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                  {(["png", "svg", "pdf"] as QrCardExportFormat[]).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => void handleExport(fmt)}
                      className="block w-full cursor-pointer px-3 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-slate-50"
                    >
                      {fmt.toUpperCase()}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <p className="mt-2 text-center text-[11px] text-slate-400">
              Opens <span className="font-semibold text-slate-600">/q/{qrCode.shortCode}</span>
            </p>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
            <div className="space-y-8">
              {allowTableOverride ? (
                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <input
                    type="checkbox"
                    checked={tableOnly}
                    onChange={(e) => setTableOnly(e.target.checked)}
                    className="mt-1"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-slate-800">
                      Customize this table only
                    </span>
                    <span className="text-xs text-slate-500">
                      Off = save as restaurant-wide default for all tables &amp; menu QR
                    </span>
                  </span>
                </label>
              ) : null}

              <section className="space-y-3">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
                  <Palette className="h-4 w-4 text-primary" /> Themes
                </h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {QR_CARD_THEMES.map((theme) => {
                    const active = design.themeId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => applyTheme(theme.id)}
                        className={`flex min-h-[4.5rem] cursor-pointer items-start gap-2 rounded-xl border px-3 py-3 text-left ${
                          active
                            ? "border-primary bg-primary/[0.04] ring-1 ring-primary"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold leading-snug text-slate-800">
                            {theme.name}
                          </span>
                          <span className="mt-1 block text-xs leading-snug text-slate-500">
                            {theme.description}
                          </span>
                          <span className="mt-2 flex gap-1">
                            {[
                              theme.design.backgroundColor,
                              theme.design.accentColor,
                              theme.design.titleColor,
                            ].map((c, i) => (
                              <span
                                key={`${theme.id}-swatch-${i}`}
                                className="h-3 w-3 rounded-full border border-slate-200"
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </span>
                        </span>
                        {active ? (
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Card</h3>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">Headline</label>
                  <input
                    value={design.headline}
                    onChange={(e) => patch({ headline: e.target.value.slice(0, 40) })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-primary"
                    placeholder="SCAN MENU"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-800">
                  <input
                    type="checkbox"
                    checked={design.showSubtitle}
                    onChange={(e) => patch({ showSubtitle: e.target.checked })}
                  />
                  Show subtitle (menu name)
                </label>
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-slate-600">Border</p>
                  <div className="flex flex-wrap gap-1.5">
                    {BORDER_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ borderStyle: opt.id })}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                          design.borderStyle === opt.id
                            ? "border-primary bg-primary text-white"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-1.5 text-xs font-semibold text-slate-600">Card frame</p>
                  <div className="flex flex-wrap gap-1.5">
                    {FRAME_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ cardFrameId: opt.id })}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                          design.cardFrameId === opt.id
                            ? "border-primary bg-primary text-white"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="block text-xs font-semibold text-slate-600">
                  Corner radius ({design.cornerRadius}px)
                  <input
                    type="range"
                    min={0}
                    max={32}
                    value={design.cornerRadius}
                    onChange={(e) => patch({ cornerRadius: Number(e.target.value) })}
                    className="mt-2 w-full"
                  />
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(
                    [
                      ["accentColor", "Accent"],
                      ["borderColor", "Border"],
                      ["backgroundColor", "Background"],
                      ["titleColor", "Title"],
                      ["subtitleColor", "Subtitle"],
                    ] as const
                  ).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5"
                    >
                      <span className="text-sm font-semibold text-slate-700">{label}</span>
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-[11px] uppercase text-slate-500">
                          {design[key]}
                        </span>
                        <input
                          type="color"
                          value={design[key]}
                          onChange={(e) => patch({ [key]: e.target.value })}
                          className="h-8 w-8 cursor-pointer rounded-lg border border-slate-200 bg-transparent p-0"
                        />
                      </span>
                    </label>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800">
                  <Palette className="h-4 w-4 text-primary" /> QR colors
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Dots</p>
                        <p className="mt-0.5 font-mono text-[11px] uppercase text-slate-500">
                          {design.fgColor}
                        </p>
                      </div>
                      <input
                        type="color"
                        value={design.fgColor}
                        onChange={(e) => patch({ fgColor: e.target.value })}
                        className="h-9 w-9 cursor-pointer rounded-lg border border-slate-200 bg-transparent p-0"
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {COLOR_PRESETS.map((color) => (
                        <button
                          key={`fg-${color}`}
                          type="button"
                          aria-label={`Dot color ${color}`}
                          onClick={() =>
                            patch({ fgColor: color === "#FFFFFF" ? "#000000" : color })
                          }
                          className={`h-7 w-7 cursor-pointer rounded-full border ${
                            design.fgColor.toLowerCase() === color.toLowerCase()
                              ? "border-slate-900 ring-2 ring-slate-900 ring-offset-1"
                              : "border-slate-300"
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">Background</p>
                        <p className="mt-0.5 font-mono text-[11px] uppercase text-slate-500">
                          {design.bgColor}
                        </p>
                      </div>
                      <input
                        type="color"
                        value={design.bgColor}
                        onChange={(e) => patch({ bgColor: e.target.value })}
                        className="h-9 w-9 cursor-pointer rounded-lg border border-slate-200 bg-transparent p-0"
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {["#FFFFFF", "#F8FAFC", "#FFFBEB", "#F0FDF4", "#EFF6FF"].map((color) => (
                        <button
                          key={`bg-${color}`}
                          type="button"
                          aria-label={`Background ${color}`}
                          onClick={() => patch({ bgColor: color })}
                          className={`h-7 w-7 cursor-pointer rounded-full border ${
                            design.bgColor.toLowerCase() === color.toLowerCase()
                              ? "border-slate-900 ring-2 ring-slate-900 ring-offset-1"
                              : "border-slate-300"
                          }`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Center logo
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {LOGO_OPTIONS.map((opt) => {
                    const selected = design.logoPreset === opt.id && !design.logoUrl;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ logoPreset: opt.id, logoUrl: null })}
                        className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left text-sm font-semibold ${
                          selected
                            ? "border-primary bg-primary/5 text-primary"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={uploadingLogo}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {uploadingLogo ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" />
                    )}
                    Upload logo · max 1MB
                  </button>
                  {design.logoUrl ? (
                    <button
                      type="button"
                      onClick={() => patch({ logoUrl: null })}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  ) : null}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg"
                    className="hidden"
                    onChange={(e) => void handleLogoUpload(e)}
                  />
                </div>
              </section>

              {allowTableOverride && tableOnly ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleClearOverride()}
                  className="cursor-pointer text-xs font-semibold text-slate-500 underline-offset-2 hover:underline"
                >
                  Reset to restaurant default
                </button>
              ) : (
                <p className="text-xs text-slate-400">
                  {tableOnly
                    ? "Saving for this table only"
                    : "Saving restaurant-wide default"}
                </p>
              )}
            </div>
          </div>
        </div>

        <footer className="shrink-0 border-t border-slate-200 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={closeCustomizer}
              disabled={saving}
              className="h-11 cursor-pointer rounded-xl border-none bg-slate-100 text-sm font-semibold text-slate-700 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving || uploadingLogo}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-none bg-primary text-sm font-semibold text-white disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}
