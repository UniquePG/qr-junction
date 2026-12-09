'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthContext';
import { SuiteNavItem } from '@/components/dashboard/SuiteNavItem';
import { writeBrowserSuiteSession } from '@/lib/auth/suites';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeftRight,
  CreditCard,
  FolderOpen,
  Layout,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  QrCode,
  Settings,
  Star,
  User as UserIcon,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import Image from 'next/image';

const primaryLinks = [
  { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'My QR Codes', href: '/dashboard/qrs', icon: QrCode },
  { name: 'Campaigns', href: '/dashboard/campaigns', icon: FolderOpen },
  { name: 'Landing Pages', href: '/dashboard/pages', icon: Layout },
  { name: 'Collected Leads', href: '/dashboard/leads', icon: Users },
];

const accountLinks = [
  { name: 'My Profile', href: '/dashboard/profile', icon: UserIcon },
  { name: 'Plan', href: '/dashboard/billing', icon: CreditCard },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

function pageTitle(pathname: string) {
  if (pathname === '/dashboard') return 'Overview';
  if (pathname.includes('/profile')) return 'My Profile';
  if (pathname.includes('/campaigns')) return 'Campaigns';
  if (pathname.includes('/pages')) return 'Landing Pages';
  if (pathname.includes('/qrs')) return 'QR Codes';
  if (pathname.includes('/leads')) return 'Collected Leads';
  if (pathname.includes('/billing')) return 'Plan';
  if (pathname.includes('/settings')) return 'Settings';
  return 'Dashboard';
}

function isActivePath(pathname: string, href: string) {
  return href === '/dashboard' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const staffBlocked = !loading && user?.restaurantAccess?.kind === 'staff';

  useEffect(() => {
    if (!staffBlocked) return;
    router.replace('/dashboard/restaurant');
  }, [staffBlocked, router]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Successfully logged out.');
    } catch {
      toast.error('Failed to log out.');
    }
  };

  const openSuiteSwitcher = (onNavigate?: () => void) => {
    writeBrowserSuiteSession(null);
    onNavigate?.();
    router.push('/dashboard/choose-suite');
  };

  const navLinkClass = (active: boolean) =>
    `flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors ${
      active
        ? 'bg-[#001B50] text-white'
        : 'text-slate-600 hover:bg-slate-100 hover:text-[#001B50]'
    }`;

  const SidebarNav = ({ onNavigate, compact = false }: { onNavigate?: () => void; compact?: boolean }) => (
    <div className={`flex h-full min-h-0 flex-col ${compact ? 'gap-5' : 'gap-6'}`}>
      <section className="shrink-0 space-y-2">
        <div className="flex items-center justify-between px-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Suites</p>
          <button
            type="button"
            onClick={() => openSuiteSwitcher(onNavigate)}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-[#001B50]"
            title="Switch suite"
          >
            <ArrowLeftRight className="h-3 w-3" />
            Switch
          </button>
        </div>
        <div className="space-y-1.5">
          <SuiteNavItem
            href="/dashboard/restaurant"
            name="Restaurant"
            detail="Menus, orders & tables"
            theme="restaurant"
            featured
            onNavigate={onNavigate}
          />
          <SuiteNavItem
            href="/dashboard/reviews"
            name="Reviews"
            detail="Ratings & Google growth"
            theme="reviews"
            onNavigate={onNavigate}
          />
        </div>
      </section>

      <section className="min-h-0 flex-1">
        <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">QR tools</p>
        <div className="space-y-0.5">
          {primaryLinks.map((link) => {
            const Icon = link.icon;
            const active = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={onNavigate}
                className={navLinkClass(active)}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{link.name}</span>
              </Link>
            );
          })}
        </div>

        <div className="my-3 h-px bg-slate-100" />

        <div className="space-y-0.5">
          {accountLinks.map((link) => {
            const Icon = link.icon;
            const active = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={onNavigate}
                className={navLinkClass(active)}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{link.name}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );

  if (loading || staffBlocked) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-50 text-sm text-slate-500">
        {staffBlocked ? 'Opening restaurant…' : 'Loading…'}
      </div>
    );
  }

  return (
    <div className="relative flex h-dvh overflow-hidden bg-[#F5F7FA] text-slate-800">
      {/* Desktop sidebar */}
      <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-[260px] flex-col border-r border-slate-200/90 bg-white md:flex">
        <div className="flex h-[60px] shrink-0 items-center border-b border-slate-100 px-5">
          <Link href="/dashboard" className="inline-flex items-center">
            <Image
              src="/NewLogo/Logo.png"
              alt="QR Junction"
              width={120}
              height={36}
              className="h-9 w-auto object-contain"
              priority
            />
          </Link>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          <SidebarNav />
        </nav>

        <div className="shrink-0 border-t border-slate-100 p-3">
          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
            <p className="truncate text-[13px] font-semibold text-[#001B50]">
              {user?.displayName || 'User'}
            </p>
            <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col md:pl-[260px]">
        <header className="flex h-[60px] shrink-0 items-center justify-between border-b border-slate-200/90 bg-white px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#001B50] md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="truncate text-base font-bold text-[#001B50] md:text-lg">{pageTitle(pathname)}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/dashboard/restaurant"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8D5C4] bg-[#FFFBF7] px-2.5 py-2 text-xs font-semibold text-[#9A4E28] no-underline transition hover:bg-[#FFF8F1] sm:px-3"
            >
              <UtensilsCrossed className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Kitchen</span>
            </Link>
            <Link
              href="/dashboard/qrs/new"
              className="gradient-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-white no-underline sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Create QR</span>
            </Link>
          </div>
        </header>

        {/* Mobile suite strip — no horizontal slider, two equal tiles */}
        <div className="grid shrink-0 grid-cols-2 gap-2 border-b border-slate-200/80 bg-white px-3 py-2.5 md:hidden">
          <Link
            href="/dashboard/restaurant"
            className="flex items-center gap-2 rounded-xl border border-[#E8D5C4] bg-[#FFFBF7] px-2.5 py-2 no-underline"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F3E5DA] text-[#9A4E28]">
              <UtensilsCrossed className="h-3.5 w-3.5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12px] font-semibold text-[#001B50]">Restaurant</span>
              <span className="block truncate text-[10px] text-slate-500">Open kitchen</span>
            </span>
          </Link>
          <Link
            href="/dashboard/reviews"
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 no-underline"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F7F0D4] text-[#8A6E18]">
              <Star className="h-3.5 w-3.5 fill-current" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[12px] font-semibold text-[#001B50]">Reviews</span>
              <span className="block truncate text-[10px] text-slate-500">Collect ratings</span>
            </span>
          </Link>
        </div>

        <main className="mx-auto min-h-0 w-full max-w-7xl flex-1 overflow-y-auto p-4 md:p-7">{children}</main>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-[#001B50]/35 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 flex w-[min(20rem,88vw)] flex-col bg-white shadow-2xl">
            <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-slate-100 px-4">
              <Image
                src="/NewLogo/Logo.png"
                alt="QR Junction"
                width={110}
                height={34}
                className="h-8 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <SidebarNav onNavigate={() => setMobileMenuOpen(false)} compact />
            </nav>

            <div className="shrink-0 border-t border-slate-100 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                <p className="truncate text-[13px] font-semibold text-[#001B50]">
                  {user?.displayName || 'User'}
                </p>
                <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
                <button
                  type="button"
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await handleLogout();
                  }}
                  className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
