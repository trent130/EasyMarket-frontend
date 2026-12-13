"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authApiService } from "@/services/api/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/LoadingState";
import {
  hasPasswordResetErrors,
  validatePasswordResetInput,
  type PasswordResetErrors,
} from "@/utils/passwordReset";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<PasswordResetErrors>({});
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setFormError("");
    setSuccess("");
    const nextErrors = validatePasswordResetInput({ token, password, confirmPassword });
    setErrors(nextErrors);
    if (hasPasswordResetErrors(nextErrors)) return;

    setSubmitting(true);
    try {
      const response = await authApiService.resetPassword(token, password, confirmPassword);
      setSuccess(response.message || "Your password has been reset.");
      setPassword("");
      setConfirmPassword("");
    } catch (error: unknown) {
      setFormError(
        error instanceof Error ? error.message : "The password could not be reset."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="w-full max-w-lg card-surface rounded-3xl p-8 shadow-xl sm:p-10">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Reset access
          </div>
          <h1 className="mt-5 text-3xl font-semibold text-foreground font-display">Invalid reset link</h1>
        </div>
        <p
          role="alert"
          className="mt-8 rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          This link is missing its reset token, so it cannot be used. Request a new email and open the
          newest link.
        </p>
        <Button asChild className="mt-6 w-full">
          <Link href="/auth/forgot-password">Request a new reset link</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-lg card-surface rounded-3xl p-8 shadow-xl sm:p-10">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Reset access
        </div>
        <h1 className="mt-5 text-3xl font-semibold text-foreground font-display">Choose a new password</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter a new password for your EasyMarket account.
        </p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="password" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            New password
          </label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            className="mt-2 rounded-xl bg-background/80 px-4 py-3 text-sm"
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting || Boolean(success)}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
          />
          {errors.password && (
            <p id="password-error" className="mt-2 text-sm text-destructive">
              {errors.password}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Confirm new password
          </label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            className="mt-2 rounded-xl bg-background/80 px-4 py-3 text-sm"
            placeholder="Repeat the password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={submitting || Boolean(success)}
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? "confirm-password-error" : undefined}
          />
          {errors.confirmPassword && (
            <p id="confirm-password-error" className="mt-2 text-sm text-destructive">
              {errors.confirmPassword}
            </p>
          )}
        </div>

        {formError && (
          <p
            role="alert"
            className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            {formError}
          </p>
        )}
        {success && (
          <p
            role="status"
            className="rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success"
          >
            {success}
          </p>
        )}

        {success ? (
          <Button asChild className="w-full">
            <Link href="/auth/signin">Sign in with your new password</Link>
          </Button>
        ) : (
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting && (
              <div className="mr-2 animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent" />
            )}
            {submitting ? "Resetting..." : "Reset password"}
          </Button>
        )}
      </form>

      <div className="mt-6 text-center text-sm text-muted-foreground">
        Need a new link?
        <Link href="/auth/forgot-password" className="ml-2 font-semibold text-primary transition-colors duration-fast ease-standard hover:text-primary/80 active:opacity-70">
          Request another email
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="relative min-h-[calc(100dvh-80px)] overflow-hidden bg-mesh">
      <div className="absolute inset-0 noise-overlay pointer-events-none" aria-hidden="true" />
      <div className="container relative z-10 mx-auto flex min-h-[calc(100dvh-80px)] items-center justify-center px-4 py-16 sm:px-6">
        <Suspense
          fallback={
            <div className="w-full max-w-lg card-surface rounded-3xl p-8 shadow-xl sm:p-10">
              <LoadingState aria-label="Loading reset form" />
            </div>
          }
        >
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
