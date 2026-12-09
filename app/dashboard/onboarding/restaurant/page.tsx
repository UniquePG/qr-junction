"use client";

import { restaurantService, uploadService } from "@/lib/api";
import { SUITE_PATHS } from "@/lib/auth/suites";
import { toast } from "@/lib/toast";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  MapPin,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type Step = 0 | 1 | 2;

const inputClass =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base text-[#001B50] outline-none placeholder:text-slate-400 focus:border-[#C4622D]/50 focus:ring-2 focus:ring-[#C4622D]/15";

export default function RestaurantOnboardingPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const lastLookup = useRef("");
  const lookupSeq = useRef(0);

  const [checking, setChecking] = useState(true);
  const [step, setStep] = useState<Step>(0);
  const [name, setName] = useState("");
  const [country, setCountry] = useState("India");
  const [pincode, setPincode] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [state, setState] = useState("");
  const [localities, setLocalities] = useState<string[]>([]);
  const [looking, setLooking] = useState(false);
  const [lookupNote, setLookupNote] = useState("");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await restaurantService.getProfile({ fields: "shell" });
        const data = await res.json().catch(() => null);
        if (!cancelled && data?.restaurant) {
          router.replace(SUITE_PATHS.RESTAURANT);
          return;
        }
      } catch {
        /* continue wizard */
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const lookupPin = useCallback(async (pin: string, force = false) => {
    if (!/^\d{6}$/.test(pin)) {
      setLookupNote("Indian PIN codes are 6 digits.");
      return;
    }
    if (!force && lastLookup.current === pin) return;
    const id = ++lookupSeq.current;
    lastLookup.current = pin;
    setLooking(true);
    setLookupNote("Looking up this PIN…");
    try {
      const res = await restaurantService.lookupAddress({ kind: "pincode", pin });
      const json = await res.json().catch(() => null);
      if (id !== lookupSeq.current) return;
      if (!res.ok) {
        lastLookup.current = "";
        setLocalities([]);
        setLookupNote(json?.message || json?.error || "No post office found. Type city, district, and state.");
        return;
      }
      setLocalities(Array.isArray(json.localities) ? json.localities : []);
      setCountry("India");
      if (json.city) setCity(String(json.city));
      if (json.district) setDistrict(String(json.district));
      if (json.state) setState(String(json.state));
      const districtLabel =
        json.district && json.district !== json.city ? `${json.district} district` : null;
      const place = [json.city, districtLabel, json.state].filter(Boolean).join(", ");
      setLookupNote(place ? `Filled from India Post: ${place}.` : "PIN matched.");
    } catch {
      if (id !== lookupSeq.current) return;
      lastLookup.current = "";
      setLookupNote("PIN lookup is unavailable. Type city, district, and state.");
    } finally {
      if (id === lookupSeq.current) setLooking(false);
    }
  }, []);

  useEffect(() => {
    if (country !== "India" || !/^\d{6}$/.test(pincode)) return;
    if (lastLookup.current === pincode) return;
    const pin = pincode;
    const timer = window.setTimeout(() => {
      void lookupPin(pin);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [country, pincode, lookupPin]);

  const canNext =
    step === 0
      ? name.trim().length >= 2
      : step === 1
        ? city.trim().length >= 2 && state.trim().length >= 2
        : true;

  const uploadLogo = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo must be under 2MB.");
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await uploadService.file(form);
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || data?.error || "Upload failed.");
      }
      if (!data?.url) throw new Error("No URL returned.");
      setLogoUrl(String(data.url));
      toast.success("Logo uploaded.");
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const submit = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await restaurantService.saveProfile({
        name: name.trim(),
        country: country.trim() || "India",
        pincode: pincode.trim() || null,
        addressLine1: addressLine1.trim() || null,
        addressLine2: addressLine2.trim() || null,
        city: city.trim() || null,
        district: district.trim() || null,
        state: state.trim() || null,
        logoUrl: logoUrl || null,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || data?.error || "Could not create restaurant.");
      }
      toast.success("Restaurant ready. Opening your kitchen…");
      router.replace(SUITE_PATHS.RESTAURANT);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "Could not save.");
      setSaving(false);
    }
  };

  if (checking) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F7F5F2] text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-[#C4622D]" />
      </div>
    );
  }

  const steps = [
    { label: "Name", icon: Store },
    { label: "Location", icon: MapPin },
    { label: "Logo", icon: ImagePlus },
  ];

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#F7F5F2] text-slate-800">
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(196,98,45,0.08),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(0,70,161,0.05),transparent_45%),linear-gradient(180deg,#FBF9F6_0%,#F3F0EC_100%)]"
      />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 py-5 sm:px-6 sm:py-10">
        <div className="mb-6 flex items-center gap-3 sm:mb-8">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E08A4F] to-[#C4622D] text-white shadow-md shadow-[#C4622D]/20">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A3F1A]">
              Smart Restaurant
            </p>
            <h1 className="text-lg font-bold text-[#001B50]">Set up your restaurant</h1>
          </div>
        </div>

        <div className="mb-6 flex gap-2 sm:mb-8">
          {steps.map((s, i) => {
            const Icon = s.icon;
            const active = step === i;
            const done = step > i;
            return (
              <div
                key={s.label}
                className={`flex flex-1 items-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-medium sm:gap-2 sm:px-2.5 ${
                  active
                    ? "border-[#C4622D]/40 bg-[#FFF8F1] text-[#8A3F1A]"
                    : done
                      ? "border-slate-200 bg-white text-[#C4622D]"
                      : "border-slate-200/80 bg-white/70 text-slate-400"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{s.label}</span>
              </div>
            );
          })}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto pb-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              {step === 0 && (
                <>
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-[#001B50]">
                      What&apos;s your restaurant called?
                    </h2>
                    <p className="mt-2 text-sm text-slate-600">
                      Guests will see this on menus, QR codes, and loyalty cards.
                    </p>
                  </div>
                  <label className="block space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Restaurant name
                    </span>
                    <input
                      autoFocus
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Lotus Kitchen"
                      className={inputClass}
                    />
                  </label>
                </>
              )}

              {step === 1 && (
                <>
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-[#001B50]">
                      Where are you located?
                    </h2>
                    <p className="mt-2 text-sm text-slate-600">
                      Enter your 6-digit PIN — city, district, and state fill from India Post. Every field stays editable.
                    </p>
                  </div>

                  <label className="block space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      PIN code
                    </span>
                    <div className="flex gap-2">
                      <input
                        autoFocus
                        value={pincode}
                        onChange={(e) => {
                          setPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
                        }}
                        placeholder="302001"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={() => void lookupPin(pincode, true)}
                        disabled={looking || pincode.length !== 6}
                        className="inline-flex h-[50px] shrink-0 items-center justify-center rounded-2xl border border-[#E7DDD2] bg-[#FFF8F1] px-4 text-sm font-semibold text-[#8A3F1A] disabled:opacity-50"
                      >
                        {looking ? <Loader2 className="h-4 w-4 animate-spin" /> : "Find"}
                      </button>
                    </div>
                  </label>

                  {lookupNote ? (
                    <p className="text-sm text-slate-600">{lookupNote}</p>
                  ) : null}

                  <label className="block space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Address line
                    </span>
                    <input
                      value={addressLine1}
                      onChange={(e) => setAddressLine1(e.target.value)}
                      placeholder="Shop number, street, building"
                      autoComplete="address-line1"
                      className={inputClass}
                    />
                  </label>

                  <label className="block space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Area / locality
                    </span>
                    <input
                      value={addressLine2}
                      onChange={(e) => setAddressLine2(e.target.value)}
                      placeholder="Neighbourhood or landmark"
                      list="onboarding-localities"
                      autoComplete="address-line2"
                      className={inputClass}
                    />
                    <datalist id="onboarding-localities">
                      {localities.map((locality) => (
                        <option key={locality} value={locality} />
                      ))}
                    </datalist>
                  </label>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block space-y-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        State
                      </span>
                      <input
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="State"
                        autoComplete="address-level1"
                        className={inputClass}
                      />
                    </label>
                    <label className="block space-y-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                        City
                      </span>
                      <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="City"
                        autoComplete="address-level2"
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <label className="block space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      District
                    </span>
                    <input
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="District"
                      className={inputClass}
                    />
                  </label>
                </>
              )}

              {step === 2 && (
                <>
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-[#001B50]">Add a logo</h2>
                    <p className="mt-2 text-sm text-slate-600">
                      Optional — skip for now and upload anytime from Profile.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="flex w-full flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-[#C4622D]/35 bg-[#FFF8F1] px-4 py-10 transition hover:bg-[#FFF4EB]"
                  >
                    {logoUrl ? (
                      <Image
                        src={logoUrl}
                        alt="Restaurant logo"
                        width={96}
                        height={96}
                        className="h-24 w-24 rounded-2xl object-cover ring-2 ring-[#C4622D]/25"
                        unoptimized
                      />
                    ) : (
                      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#C4622D] shadow-sm ring-1 ring-[#E0B896]/50">
                        {uploading ? (
                          <Loader2 className="h-6 w-6 animate-spin" />
                        ) : (
                          <ImagePlus className="h-6 w-6" />
                        )}
                      </span>
                    )}
                    <span className="text-sm font-medium text-[#8A3F1A]">
                      {logoUrl ? "Change logo" : uploading ? "Uploading…" : "Tap to upload"}
                    </span>
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void uploadLogo(file);
                      e.target.value = "";
                    }}
                  />
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 flex items-center gap-3 pb-[env(safe-area-inset-bottom)]">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as Step)}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-medium text-slate-700 shadow-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          ) : (
            <div className="w-[88px]" />
          )}
          <div className="flex-1" />
          {step < 2 ? (
            <button
              type="button"
              disabled={!canNext}
              onClick={() => setStep((s) => (s + 1) as Step)}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#C4622D] to-[#E08A4F] px-5 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#C4622D]/20 disabled:opacity-40"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving || !name.trim() || !city.trim() || !state.trim()}
              onClick={() => void submit()}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#0046a1] to-[#001B50] px-5 py-3.5 text-sm font-semibold text-white shadow-md disabled:opacity-50"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Open kitchen"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
