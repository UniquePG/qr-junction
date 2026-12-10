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
import { ArrowRight, Loader2, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (authLoading || !user) return;
    router.push(needsEmailVerification(user) ? "/verify-email" : postAuthDestination(user));
  }, [user, authLoading, router]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      toast.error("All fields are required.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await authService.register({ email, password, name });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        toast.error(data?.error || "Failed to register.");
        return;
      }
      await refreshUser();
      toast.success("Account created. Check your email for a verification code.");
      router.push("/verify-email");
    } catch (error) {
      console.error("Registration error:", error);
      toast.error("Failed to register. Please check your credentials.");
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
      const nextUser = await refreshUser();
      toast.success("Signed in with Google successfully!");
      if (nextUser) {
        router.push(
          needsEmailVerification(nextUser) ? "/verify-email" : postAuthDestination(nextUser),
        );
      }
    } catch (error: any) {
      console.error("Google registration error:", error);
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
      mode="register"
      title="Create your account"
      subtitle="Start a free QR menu for your restaurant, or use the QR workspace tools."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary no-underline transition hover:underline">
            Sign in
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

      <form onSubmit={handleRegister} className="space-y-3 lg:space-y-2.5">
        <div className="space-y-1.5">
          <label className="text-[13px] font-semibold text-slate-600">Full name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className={authFieldClass}
              required
              autoComplete="name"
            />
          </div>
        </div>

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
          <label className="text-[13px] font-semibold text-slate-600">Password</label>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            required
            autoComplete="new-password"
            className={authPasswordClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[13px] font-semibold text-slate-600">Confirm password</label>
          <PasswordInput
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm password"
            required
            autoComplete="new-password"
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
              <span>Create free account</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>

        <p className="text-center text-[12px] leading-relaxed text-slate-500">
          By continuing you agree to our{" "}
          <Link href="/terms" className="font-medium text-primary no-underline hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" className="font-medium text-primary no-underline hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </AuthShell>
  );
}
