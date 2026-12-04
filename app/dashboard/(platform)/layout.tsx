'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthContext';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowUpRight,
  CreditCard,
  LayoutDashboard,
  QrCode,
  Users,
  LogOut,
  Menu,
  X,
  Plus,
  FolderOpen,
  User as UserIcon,
  Layout,
  Settings,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { toast } from '@/lib/toast';
import Image from 'next/image';

const navLinks = [
  { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'My Profile', href: '/dashboard/profile', icon: UserIcon },
  { name: 'Campaigns', href: '/dashboard/campaigns', icon: FolderOpen },
  { name: 'Landing Pages', href: '/dashboard/pages', icon: Layout },
  { name: 'My QR Codes', href: '/dashboard/qrs', icon: QrCode },
  { name: 'Collected Leads', href: '/dashboard/leads', icon: Users },
  { name: 'Plan', href: '/dashboard/billing', icon: CreditCard },
  { name: 'Settings', href: '/dashboard/settings', icon: Settings },
];

const suites = [
  {
    name: 'Restaurant QR',
    href: '/dashboard/restaurant',
    detail: 'Live menu, tables & guest orders',
    tag: 'Dining',
    icon: UtensilsCrossed,
    theme: 'restaurant' as const,
  },
  {
    name: 'Review QR',
    href: '/dashboard/reviews',
    detail: 'Collect ratings & grow Google reviews',
    tag: 'Feedback',
    icon: Star,
    theme: 'reviews' as const,
  },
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

export default function PlatformLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const staffBlocked = !loading && user?.restaurantAccess?.kind === "staff";

  useEffect(() => {
    if (!staffBlocked) return;
    router.replace("/dashboard/restaurant");
  }, [staffBlocked, router]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Successfully logged out.');
    } catch {
      toast.error('Failed to log out.');
    }
  };

  const linkClass = (href: string) => {
    const isActive = href === '/dashboard' ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
    return `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-primary text-white shadow-primary'
        : 'text-slate-650 hover:text-[#001B50] hover:bg-slate-50'
    }`;
  };

  const nav = (onNavigate?: () => void) => (
    <>
      {navLinks.map((link) => {
        const Icon = link.icon;
        const isActive = link.href === '/dashboard' ? pathname === link.href : pathname === link.href || pathname.startsWith(`${link.href}/`);
        return (
          <Link key={link.name} href={link.href} onClick={onNavigate} className={linkClass(link.href)}>
            <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500'}`} />
            <span>{link.name}</span>
          </Link>
        );
      })}
      <p className="px-4 pt-5 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Suites</p>
      <div className="mb-14 space-y-3 bg-transparent">
        {suites.map((suite) => (
          <SuiteCard key={suite.href} suite={suite} onNavigate={onNavigate} />
        ))}
      </div>
    </>
  );

  if (loading || staffBlocked) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        {staffBlocked ? "Opening restaurant…" : "Loading…"}
      </div>
    );
  }

  return (
    <div className="h-dvh bg-slate-50 text-slate-800 flex relative overflow-hidden">
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 z-30 shrink-0 fixed left-0 top-0 bottom-0 h-screen">
        <div className="h-16 flex items-center px-6 border-b border-slate-200">
          <Link href="/dashboard">
            <Image src="/NewLogo/Logo.png" alt="QR Junction" width={120} height={40} className="h-12 w-auto object-contain" priority />
          </Link>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">{nav()}</nav>
        <div className="p-4 border-t border-slate-200">
          <Link href="/dashboard/profile" className="block mb-3 no-underline">
            <p className="text-sm font-semibold text-[#001B50] truncate">{user?.displayName || 'User'}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-red-50 text-sm cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 min-h-0 md:pl-64">
        <header className="h-16 shrink-0 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileMenuOpen(true)} className="md:hidden p-1 bg-transparent border-none cursor-pointer">
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold text-[#001B50]">{pageTitle(pathname)}</h1>
          </div>
          <Link href="/dashboard/qrs/new" className="gradient-primary text-white font-semibold text-sm py-2 px-4 rounded-xl flex items-center gap-2 no-underline">
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Create QR</span>
          </Link>
        </header>
        <main className="flex-1 min-h-0 p-4 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative flex flex-col w-72 bg-white h-full z-10 p-5">
            <div className="flex items-center justify-between mb-6">
              <span className="font-bold text-[#001B50]">QR Junction</span>
              <button onClick={() => setMobileMenuOpen(false)} className="bg-transparent border-none cursor-pointer">
                <X className="w-6 h-6" />
              </button>
            </div>
            <nav className="flex-1 space-y-1.5 overflow-y-auto">{nav(() => setMobileMenuOpen(false))}</nav>
            <div className="pt-4 mt-auto border-t border-slate-200">
              <Link
                href="/dashboard/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block mb-3 no-underline"
              >
                <p className="text-sm font-semibold text-[#001B50] truncate">{user?.displayName || 'User'}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </Link>
              <button
                type="button"
                onClick={async () => {
                  setMobileMenuOpen(false);
                  await handleLogout();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-red-50 text-sm cursor-pointer bg-white"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SuiteCard({
  suite,
  onNavigate,
}: {
  suite: (typeof suites)[number];
  onNavigate?: () => void;
}) {
  const Icon = suite.icon;
  const reviews = suite.theme === 'reviews';

  return (
    <Link
      href={suite.href}
      onClick={onNavigate}
      className={`group relative block overflow-hidden rounded-2xl border no-underline transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0 ${
        reviews
          ? 'border-[#F5C518]/70 bg-gradient-to-br from-[#FFF9E8] via-white to-[#FFF3CC] hover:border-[#F5C518] hover:shadow-[0_6px_18px_rgba(245,197,24,0.28)]'
          : 'border-[#E0B896] bg-gradient-to-br from-[#FFF8F1] via-[#FFF4EB] to-[#FFE8D4] hover:border-[#C4622D]/70 hover:shadow-[0_8px_22px_rgba(196,98,45,0.22)]'
      }`}
    >
      {/* Soft shine wash */}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 ${
          reviews
            ? 'bg-[radial-gradient(ellipse_at_top_right,rgba(255,236,160,0.55),transparent_55%)]'
            : 'bg-[radial-gradient(ellipse_at_top_right,rgba(255,210,170,0.65),transparent_55%)]'
        }`}
      />
      {/* Sweeping shine on hover */}
      <span
        aria-hidden
        className={`pointer-events-none absolute -inset-y-4 -left-1/2 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/55 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100`}
      />

      <span
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-0 h-1.5 ${
          reviews
            ? 'bg-gradient-to-r from-[#F5C518] via-[#FFD84D] to-[#001B50]'
            : 'bg-gradient-to-r from-[#C4622D] via-[#E08A4F] to-[#F0B429]'
        }`}
      />

      {reviews ? (
        <span aria-hidden className="pointer-events-none absolute right-3 top-4 flex items-center gap-0.5">
          {[0, 1, 2, 3, 4].map((star) => (
            <Star
              key={star}
              className={`h-2.5 w-2.5 ${star < 4 ? 'fill-[#F5C518] text-[#F5C518]' : 'fill-transparent text-[#F5C518]/45'}`}
            />
          ))}
        </span>
      ) : (
        <span aria-hidden className="pointer-events-none absolute right-3 top-4 grid grid-cols-2 gap-1 opacity-60">
          {[0, 1, 2, 3].map((cell) => (
            <span
              key={cell}
              className="h-1.5 w-1.5 rounded-[2px] bg-gradient-to-br from-[#E08A4F] to-[#C4622D] shadow-[0_0_6px_rgba(224,138,79,0.55)]"
            />
          ))}
        </span>
      )}

      <span className="relative flex items-start gap-3 px-3.5 pb-3.5 pt-4">
        <span
          className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            reviews
              ? 'bg-gradient-to-br from-[#FFE566] to-[#F5C518] text-[#001B50] shadow-[0_4px_12px_rgba(245,197,24,0.45)]'
              : 'bg-gradient-to-br from-[#E08A4F] via-[#C4622D] to-[#8A3F1A] text-white shadow-[0_4px_14px_rgba(196,98,45,0.45)] ring-1 ring-white/40'
          }`}
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-white/35 via-transparent to-transparent"
          />
          <Icon className={`relative h-5 w-5 ${reviews ? 'fill-[#001B50]' : ''}`} strokeWidth={2.1} />
          {reviews ? (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#001B50] shadow">
              <Star className="h-2.5 w-2.5 fill-[#F5C518] text-[#F5C518]" />
            </span>
          ) : (
            <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#1C1410] text-[#F6E7D4] shadow ring-1 ring-[#E08A4F]/50">
              <QrCode className="h-2.5 w-2.5" />
            </span>
          )}
        </span>

        <span className="min-w-0 flex-1 pt-0.5">
          <span
            className={`mb-1 inline-flex items-center rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] ${
              reviews ? 'bg-[#F5C518]/20 text-[#8A6200]' : 'bg-[#C4622D]/15 text-[#8A3F1A]'
            }`}
          >
            {suite.tag}
          </span>
          <span className="flex items-center gap-1.5">
            <span className={`block text-[13px] font-semibold tracking-tight ${reviews ? 'text-[#001B50]' : 'text-[#2A1810]'}`}>
              {suite.name}
            </span>
            <ArrowUpRight
              className={`h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                reviews ? 'text-[#D4A017]' : 'text-[#C4622D]'
              }`}
            />
          </span>
          <span className={`mt-0.5 block text-[11px] leading-snug ${reviews ? 'text-slate-600' : 'text-[#6B5A50]'}`}>
            {suite.detail}
          </span>
        </span>
      </span>
    </Link>
  );
}
