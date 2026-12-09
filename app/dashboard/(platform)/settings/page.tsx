"use client";

import ChangePasswordForm from "@/components/auth/ChangePasswordForm";
import DefaultSuiteSettings from "@/components/dashboard/DefaultSuiteSettings";
import { useAuth } from "@/components/AuthContext";
import Link from "next/link";

export default function PlatformSettingsPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-2xl animate-fade-in space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-[#001B50] mb-2">Settings</h1>
        <p className="text-slate-600">
          Manage account security and landing preferences for {user?.email || "your account"}.
        </p>
      </div>

      <DefaultSuiteSettings />

      <p className="text-sm text-slate-500">
        Prefer the full chooser?{" "}
        <Link href="/dashboard/choose-suite" className="font-medium text-[#C4622D] underline-offset-2 hover:underline">
          Open suite hub
        </Link>
      </p>

      <ChangePasswordForm tone="platform" />
    </div>
  );
}
