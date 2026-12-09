'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/AuthContext';
import { needsEmailVerification } from '@/lib/emailVerification';
import {
  CHOOSE_SUITE_PATH,
  isSuiteFlowPath,
  readBrowserSuiteSession,
} from '@/lib/auth/suites';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { dashboardService } from '@/lib/api';

function hasSuiteQueryBypass() {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('suite') === '1';
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [suiteGateReady, setSuiteGateReady] = useState(false);
  const [needsChooser, setNeedsChooser] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      dashboardService.devIp()
        .then((res) => res.json())
        .then((data) => {
          if (data.ip) {
            (window as any).__DEV_IP__ = data.ip;
          }
        })
        .catch((err) => console.error('Failed to fetch dev IP:', err));
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push('/login');
      return;
    }
    if (user.role === 'ADMIN' || user.role === 'OWNER') {
      router.replace('/admin');
      return;
    }
    if (needsEmailVerification(user)) {
      router.push('/verify-email');
      return;
    }

    // Staff always stay in restaurant suite — never the picker.
    if (user.restaurantAccess?.kind === 'staff') {
      setNeedsChooser(false);
      setSuiteGateReady(true);
      if (isSuiteFlowPath(pathname) || pathname === '/dashboard' || pathname.startsWith('/dashboard/reviews')) {
        router.replace('/dashboard/restaurant');
      }
      return;
    }

    const mustChoose =
      !user.defaultSuite &&
      !isSuiteFlowPath(pathname) &&
      !hasSuiteQueryBypass() &&
      !readBrowserSuiteSession();

    setNeedsChooser(mustChoose);
    setSuiteGateReady(true);

    if (mustChoose) {
      router.replace(CHOOSE_SUITE_PATH);
    }
  }, [user, loading, router, pathname]);

  if (
    loading ||
    !user ||
    user.role === 'ADMIN' ||
    user.role === 'OWNER' ||
    needsEmailVerification(user) ||
    !suiteGateReady ||
    needsChooser
  ) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
      </div>
    );
  }

  return children;
}
