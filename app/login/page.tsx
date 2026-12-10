"use client";

import { useAuth } from "@/components/AuthContext";
import AuthShell, {
  AuthDivider,
  AuthGoogleButton,
  AuthLoading,
  authFieldClass,
  authPasswordClass,
} from "@/components/auth/AuthShell";
import PasswordInput from "@/components/PasswordInput";
import { needsEmailVerification } from "@/lib/emailVerification";
import { authService } from "@/lib/api";
import { postAuthDestination } from "@/lib/auth/postAuthDestination";
import { auth } from "@/lib/firebase";
import { toast } from "@/lib/toast";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { ArrowRight, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (authLoading || !user) return;
    if (needsEmailVerification(user)) {
      router.push("/verify-email");
      return;
    }
    router.push(postAuthDestination(user));
  }, [user, authLoading, router]);

  const handleCredentialsLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await authService.login({ email, password });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.error || "Invalid email or password.");
        return;
      }
      await refreshUser();
      toast.success("Successfully logged in!");
    } catch (error) {
      console.error("Credentials login error:", error);
      toast.error("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();
      const res = await authService.google(idToken);
      try {
        await auth.signOut();
      } catch {
        /* Firebase client session not needed after cookie exchange */
      }
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.error || "Invalid email or password.");
        return;
      }
      await refreshUser();
      toast.success("Signed in with Google successfully!");
    } catch (error: any) {
      console.error("Google login error:", error);
      if (error.code !== "auth/popup-closed-by-user") {
        toast.error("Google sign-in failed. Please try again.");
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  if (authLoading) {
    return <AuthLoading />;
  }

  return (
    <AuthShell
      mode="login"
      title="Welcome back"
      subtitle="Sign in to manage menus, table QR codes, and your QR workspace."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-primary no-underline transition hover:underline">
            Sign up free
          </Link>
        </>
      }
    >
      <AuthGoogleButton
        label="Continue with Google"
        loading={googleLoading}
        disabled={loading}
        onClick={() => void handleGoogleLogin()}
      />

      <AuthDivider />

      <form onSubmit={handleCredentialsLogin} className="space-y-3.5 lg:space-y-3">
        <div className="space-y-1.5">
          <label className="text-[13px] font-semibold text-slate-600">Email address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@restaurant.com"
              className={authFieldClass}
              required
              autoComplete="email"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <label className="text-[13px] font-semibold text-slate-600">Password</label>
            <Link
              href="/forgot-password"
              className="shrink-0 text-[13px] font-semibold text-primary no-underline transition hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            autoComplete="current-password"
            className={authPasswordClass}
          />
        </div>

        <button
          type="submit"
          disabled={loading || googleLoading}
          className="group mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-primary px-4 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(0,70,161,0.28)] transition duration-200 hover:-translate-y-0.5 hover:bg-primary-hover hover:shadow-[0_16px_36px_rgba(0,70,161,0.34)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 lg:h-10"
        >
          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <>
              <span>Sign in</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}
