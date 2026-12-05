'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, ExternalLink, Loader2, Sparkles } from 'lucide-react';
import { restaurantService } from '@/lib/api';
import { menuPath } from '@/lib/menu/slug';
import { toast } from '@/lib/toast';
import LayoutPreviewArt from '@/components/menu/LayoutPreviewArt';
import { MENU_THEMES, THEME_GROUPS, getMenuTheme } from '@/components/menu/themeCatalog';
import type { ThemeGroup } from '@/components/menu/types';

type MenuRow = {
  id: number;
  name: string;
  theme: string;
  isDefault?: boolean;
  description?: string | null;
};

type RestaurantRow = {
  id: number;
  name: string;
};

const SECTION_ORDER: ThemeGroup[] = ['premium', 'classic', 'new', 'paper', 'night', 'playful'];

export default function MenuLayoutsGalleryPage() {
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState<string | null>(null);
  const [menus, setMenus] = useState<MenuRow[]>([]);
  const [restaurant, setRestaurant] = useState<RestaurantRow | null>(null);
  const [selectedMenuId, setSelectedMenuId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [menusRes, profileRes] = await Promise.all([
          restaurantService.listMenus(),
          restaurantService.getProfile({ fields: 'shell' }),
        ]);
        if (cancelled) return;

        if (menusRes.ok) {
          const json = menusRes.data?.menus ? menusRes.data : menusRes.data;
          const list: MenuRow[] = json?.menus || [];
          setMenus(list);
          const preferred = list.find((m) => m.isDefault) || list[0];
          setSelectedMenuId(preferred?.id ?? null);
        }

        if (profileRes.ok) {
          const rest = profileRes.data?.restaurant || profileRes.data;
          if (rest?.name) setRestaurant({ id: rest.id, name: rest.name });
        }
      } catch {
        if (!cancelled) toast.error('Could not load menus');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentMenu = menus.find((m) => m.id === selectedMenuId) || null;
  const activeTheme = currentMenu?.theme || 'modern';

  const sections = useMemo(
    () =>
      SECTION_ORDER.map((group) => ({
        group,
        label: THEME_GROUPS.find((g) => g.id === group)?.label || group,
        themes: MENU_THEMES.filter((theme) => theme.group === group),
      })).filter((section) => section.themes.length > 0),
    [],
  );

  const previewHref = (themeId: string) => {
    if (!restaurant || !currentMenu) return '#';
    const base = menuPath({ name: restaurant.name, menuId: currentMenu.id });
    const join = base.includes('?') ? '&' : '?';
    return `${base}${join}previewTheme=${encodeURIComponent(themeId)}`;
  };

  const applyLayout = async (themeId: string) => {
    if (!currentMenu) return;
    setApplying(themeId);
    try {
      const res = await restaurantService.saveMenu('PUT', { ...currentMenu, theme: themeId });
      if (!res.ok) {
        const data = res.data as { message?: string; error?: string } | undefined;
        throw new Error(data?.message || data?.error || 'Failed to update layout');
      }
      setMenus((prev) => prev.map((m) => (m.id === currentMenu.id ? { ...m, theme: themeId } : m)));
      toast.success(`Applied ${getMenuTheme(themeId).name}. Scan the QR to see it.`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to update layout');
    } finally {
      setApplying(null);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C4622D]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/dashboard/restaurant/menu"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A7568] no-underline hover:text-[#1C1410]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to menu
          </Link>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#1C1410]">Menu layouts</h1>
          <p className="mt-1 max-w-xl text-sm text-[#6B5A50]">
            Browse every guest layout by category. Premium layouts are full journeys — not just card skins.
          </p>
        </div>
        {menus.length > 0 ? (
          <label className="block text-xs font-semibold text-[#8A7568]">
            Apply to menu
            <select
              value={selectedMenuId || ''}
              onChange={(e) => setSelectedMenuId(Number(e.target.value))}
              className="mt-1.5 block w-full min-w-[12rem] rounded-xl border border-[#E7DDD2] bg-white px-3 py-2 text-sm font-semibold text-[#1C1410]"
            >
              {menus.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} {m.isDefault ? '(Default)' : ''}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {currentMenu ? (
        <p className="rounded-2xl border border-[#E7DDD2] bg-[#FBF8F4] px-4 py-3 text-sm text-[#6B5A50]">
          Current layout for <span className="font-semibold text-[#1C1410]">{currentMenu.name}</span>:{' '}
          <span className="font-semibold text-[#1C1410]">{getMenuTheme(activeTheme).name}</span>
        </p>
      ) : (
        <p className="text-sm text-[#8A7568]">Create a menu first, then choose a layout.</p>
      )}

      {sections.map((section) => (
        <section key={section.group} className="space-y-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[#8A7568]">{section.label}</h2>
            {section.group === 'premium' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1C1410] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5C518]">
                <Sparkles className="h-3 w-3" />
                Featured
              </span>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {section.themes.map((theme) => {
              const inUse = activeTheme === theme.id;
              const busy = applying === theme.id;
              return (
                <article
                  key={theme.id}
                  className={`overflow-hidden rounded-2xl border bg-white ${
                    inUse ? 'border-[#001B50] ring-2 ring-[#001B50]/15' : 'border-[#E7DDD2]'
                  } ${section.group === 'premium' ? 'shadow-[0_12px_28px_rgba(28,20,16,0.08)]' : ''}`}
                >
                  <div className="h-36 overflow-hidden border-b border-[#F0E8DF]">
                    <LayoutPreviewArt themeId={theme.id} large />
                  </div>
                  <div className="space-y-3 p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-bold text-[#1C1410]">{theme.name}</h3>
                        {inUse ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#001B50]">
                            <Check className="h-3 w-3" />
                            In use
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C4622D]">
                        {theme.vibe}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#6B5A50]">{theme.desc}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <a
                        href={previewHref(theme.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E7DDD2] bg-[#FBF8F4] px-3 py-2 text-xs font-semibold text-[#1C1410] no-underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Preview
                      </a>
                      <button
                        type="button"
                        disabled={!currentMenu || busy || inUse}
                        onClick={() => void applyLayout(theme.id)}
                        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border-none bg-[#001B50] px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                        {inUse ? 'In use' : 'Use layout'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
