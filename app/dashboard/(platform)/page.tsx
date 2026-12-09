'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { dashboardService } from '@/lib/api';
import { useAuth } from '@/components/AuthContext';
import {
  ArrowRight,
  ClipboardList,
  Globe,
  LayoutDashboard,
  Loader2,
  QrCode,
  Star,
  UtensilsCrossed,
} from 'lucide-react';
import { toast } from '@/lib/toast';

import DashboardTimeFilter from '@/components/DashboardTimeFilter';
import DashboardStatsCards from '@/components/DashboardStatsCards';
import DashboardCharts from '@/components/DashboardCharts';
import DashboardLocationsChart from '@/components/DashboardLocationsChart';

const DashboardMap = dynamic(() => import('@/components/DashboardMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[350px] bg-slate-50 animate-pulse rounded-2xl flex items-center justify-center border border-slate-100">
      <span className="text-slate-400 text-xs font-medium">Loading interactive map...</span>
    </div>
  ),
});

interface DashboardStats {
  totalQRs: number;
  totalScans: number;
  uniqueScans: number;
  totalLeads: number;
  totalConversions: number;
  conversionRate: number;
  trends: Array<{ date: string; scans: number }>;
  devices: { MOBILE: number; DESKTOP: number; TABLET: number; UNKNOWN: number };
  browsers: Array<{ name: string; value: number }>;
  os: Array<{ name: string; value: number }>;
  locations: Array<{ country: string; scans: number; topCities: Array<{ name: string; value: number }> }>;
  cities: Array<{ name: string; country: string; value: number }>;
  campaigns: Array<{ name: string; value: number }>;
  scanPoints: Array<{ lat: number; lng: number; city: string; country: string; count: number }>;
}

export default function DashboardOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const fetchStats = async (start?: Date | null, end?: Date | null) => {
    setLoading(true);
    try {
      if (!user) return;

      const res = await dashboardService.stats(start, end);

      if (!res.ok) throw new Error('Failed to load dashboard statistics.');
      const data = await res.json();
      setStats(data.stats);
    } catch (error: any) {
      console.error('Stats fetch error:', error);
      toast.error('Could not load statistics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const handleFilterChange = (start: Date | null, end: Date | null, _label: string) => {
    fetchStats(start, end);
  };

  const firstName = user?.displayName?.trim().split(/\s+/)[0] || 'there';

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[#001B50]">
          Hello, {firstName}
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Your suites and QR toolkit performance in one place.
        </p>
      </div>

      <section className="relative overflow-hidden rounded-3xl border border-[#E8D5C4] bg-gradient-to-br from-[#FFFBF7] via-[#FFF8F1] to-[#F3E8DC] px-5 py-6 shadow-sm sm:px-8 sm:py-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-[#C4622D]/10 blur-3xl"
        />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="mb-2 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A4E28]">
              <UtensilsCrossed className="h-3.5 w-3.5" />
              Flagship product
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[#001B50] sm:text-3xl">
              Smart Restaurant Suite
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              Run menus, tables, live orders, and guest loyalty from one kitchen-ready workspace —
              the core of QR Junction.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/restaurant"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#001B50] px-4 py-2.5 text-sm font-semibold text-white no-underline shadow-md"
            >
              Open kitchen
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard/restaurant/orders"
              className="inline-flex items-center gap-2 rounded-2xl border border-[#E0B896] bg-white/80 px-4 py-2.5 text-sm font-medium text-[#8A3F1A] no-underline hover:bg-white"
            >
              <ClipboardList className="h-4 w-4" />
              Live orders
            </Link>
            <Link
              href="/dashboard/restaurant/menu"
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm font-medium text-[#001B50] no-underline hover:bg-white"
            >
              Menu
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/dashboard/reviews"
          className="group flex items-start gap-3 rounded-2xl border border-[#F5C518]/50 bg-gradient-to-br from-[#FFF9E8] to-white p-4 no-underline transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5C518] text-[#001B50]">
            <Star className="h-5 w-5 fill-[#001B50]" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-[#001B50]">Review Suite</span>
            <span className="mt-0.5 block text-xs text-slate-600">Ratings & Google growth</span>
          </span>
        </Link>
        <Link
          href="/dashboard/qrs"
          className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 no-underline transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#001B50] text-white">
            <QrCode className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-[#001B50]">QR codes</span>
            <span className="mt-0.5 block text-xs text-slate-600">Create & manage scans</span>
          </span>
        </Link>
        <Link
          href="/dashboard/campaigns"
          className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 no-underline transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#001B50]">
            <LayoutDashboard className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-[#001B50]">Campaigns</span>
            <span className="mt-0.5 block text-xs text-slate-600">Organize QR drives</span>
          </span>
        </Link>
        <Link
          href="/dashboard/pages"
          className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 no-underline transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-[#001B50]">
            <Globe className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-[#001B50]">Landing pages</span>
            <span className="mt-0.5 block text-xs text-slate-600">Host QR destinations</span>
          </span>
        </Link>
      </section>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-t border-slate-200/80 pt-6">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-[#001B50]">Performance</h3>
          <p className="mt-0.5 text-sm text-slate-500">QR toolkit scans, leads, and campaign metrics.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:inline">
            Timeline:
          </span>
          <DashboardTimeFilter onFilterChange={handleFilterChange} />
        </div>
      </div>

      {loading && !stats ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] space-y-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-slate-400 text-sm">Compiling scan analytics...</p>
        </div>
      ) : !stats ? (
        <div className="text-center py-12">
          <p className="text-slate-400">Failed to fetch overview metrics. Try refreshing.</p>
        </div>
      ) : (
        <div className={`space-y-8 transition-opacity duration-300 ${loading ? 'opacity-60 pointer-events-none' : 'opacity-100'}`}>
          <DashboardStatsCards stats={stats} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white border border-slate-200/80 p-6 rounded-2xl shadow-xs space-y-4 flex flex-col justify-between">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2">
                  <Globe className="w-4.5 h-4.5 text-primary" />
                  <h3 className="text-sm font-bold text-[#001B50] uppercase tracking-wider">
                    Scan Distribution Heatmap
                  </h3>
                </div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                  {stats.scanPoints?.length || 0} Location Points
                </div>
              </div>
              <div className="w-full min-h-[350px] flex-1">
                <DashboardMap scanPoints={stats.scanPoints || []} />
              </div>
            </div>

            <DashboardLocationsChart cities={stats.cities} totalScans={stats.totalScans} />
          </div>

          <DashboardCharts stats={stats} />
        </div>
      )}
    </div>
  );
}
