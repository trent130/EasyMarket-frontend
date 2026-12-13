"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
import { DEFAULT_NEXT_PATH, getSafeNextPath } from "@/utils/redirect";

const getNextPath = (): string => {
  if (typeof window === "undefined") return DEFAULT_NEXT_PATH;
  const next = new URLSearchParams(window.location.search).get("next");
  return getSafeNextPath(next, window.location.origin);
};

export default function SignIn() {
  const [username_or_email, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { login, verify2FA, cancel2FA, requires2FA, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(getNextPath());
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (requires2FA) {
        await verify2FA(twoFactorCode.trim());
        router.replace(getNextPath());
        return;
      }

      const response = await login(username_or_email, password);

      // The backend paused the login until a TOTP/backup code is verified.
      if (response.requires_2fa || response.requires2FA) {
        setTwoFactorCode("");
        return;
      }

      router.replace(getNextPath());
    } catch (err: unknown) {
      console.error("Login error:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to sign in";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100dvh-80px)] overflow-hidden bg-mesh">
      <div className="absolute inset-0 noise-overlay pointer-events-none" aria-hidden="true" />
      <div className="container relative z-10 mx-auto flex min-h-[calc(100dvh-80px)] items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full max-w-lg card-surface rounded-3xl p-8 shadow-xl sm:p-10">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Welcome back
            </div>
            <h1 className="mt-5 text-3xl font-semibold text-foreground font-display">
              {requires2FA ? "Two-factor verification" : "Sign in to EasyMarket"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {requires2FA
                ? "Enter the code from your authenticator app to finish signing in."
                : "Access your dashboard, orders, and campus listings."}
            </p>
          </div>

          {error && (
            <div
              className="mt-6 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              role="alert"
            >
              {error}
            </div>
          )}

          {requires2FA ? (
            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="two_factor_code" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Authentication code
                </label>
                <input
                  id="two_factor_code"
                  name="two_factor_code"
                  type="text"
                  inputMode="text"
                  autoComplete="one-time-code"
                  autoFocus
                  required
                  className="mt-2 w-full rounded-xl border border-input bg-background/80 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="6-digit code or backup code"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  disabled={loading}
                />
                <p className="mt-2 text-xs text-muted-foreground">
                  TOTP codes rotate every 30 seconds. You can also use one of your backup codes.
                </p>
              </div>

              <Button type="submit" className="w-full" disabled={loading || !twoFactorCode.trim()}>
                {loading && (
                  <div className="mr-2 animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent" />
                )}
                {loading ? "Verifying..." : "Verify and continue"}
              </Button>

              <button
                type="button"
                className="w-full text-sm font-semibold text-muted-foreground hover:text-foreground"
                onClick={() => {
                  cancel2FA();
                  setError("");
                  setTwoFactorCode("");
                }}
                disabled={loading}
              >
                Back to sign in
              </button>
            </form>
          ) : (
            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="username_or_email" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Email or username
                </label>
                <input
                  id="username_or_email"
                  name="username_or_email"
                  type="text"
                  required
                  className="mt-2 w-full rounded-xl border border-input bg-background/80 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="you@campus.edu"
                  value={username_or_email}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
              <div>
                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Password
                </label>
                <div className="relative mt-2">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    className="w-full rounded-xl border border-input bg-background/80 px-4 py-3 pr-11 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && (
                  <div className="mr-2 animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent" />
                )}
                {loading ? "Signing in..." : "Sign in"}
              </Button>

              <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                <Link href="/auth/forgot-password" className="font-semibold text-primary hover:text-primary/80">
                  Forgot your password?
                </Link>
                <Link href="/auth/signup" className="font-semibold text-primary hover:text-primary/80">
                  Don&apos;t have an account?
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
