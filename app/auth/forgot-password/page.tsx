"use client";

import { useState } from "react";
import { authApiService } from "@/services/api/auth";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!email) {
      setError("Please enter your email address");
      return;
    }

    setLoading(true);
    try {
      await authApiService.forgotPassword(email);
      setMessage("Password reset email sent successfully. Please check your inbox.");
      setEmailSent(true);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "An error occurred";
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
              Reset access
            </div>
            <h2 className="mt-5 text-3xl font-semibold text-foreground" style={{ fontFamily: 'var(--font-display)' }}>Forgot your password?</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We&apos;ll send a reset link to your campus email.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            {!emailSent && (
              <div>
                <label htmlFor="email" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="mt-2 w-full rounded-xl border border-input bg-background/80 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="you@campus.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}
            {message && (
              <p className="rounded-2xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-600">
                {message}
              </p>
            )}

            {!emailSent && (
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && (
                  <div className="mr-2 animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent" />
                )}
                {loading ? "Sending..." : "Reset Password"}
              </Button>
            )}
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Remembered your password?
            <Link href="/auth/signin" className="ml-2 font-semibold text-primary hover:text-primary/80">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
