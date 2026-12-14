"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { checkPasswordStrength } from "@/utils/passwordStrength";
import { useAuth } from "@/contexts/AuthContext";
import { PasswordStrengthResult } from "@/types/security";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RegisterData } from "@/types/api";

export default function SignUp() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<RegisterData["user_type"]>("customer");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrengthResult | null>(null);
  const router = useRouter();
  const { register } = useAuth();

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPassword = e.target.value;
    setPassword(newPassword);
    setPasswordStrength(checkPasswordStrength(newPassword));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    if (!username || !email || !firstName || !lastName || !password || !confirmPassword) {
      setError("Please fill in all fields");
      setIsLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (!passwordStrength || passwordStrength.score < 3) {
      setError("Please choose a stronger password");
      setIsLoading(false);
      return;
    }

    try {
      const userData: RegisterData = {
        username,
        email,
        password,
        password_confirm: confirmPassword,
        first_name: firstName,
        last_name: lastName,
        user_type: role,
      };

      await register(userData);

      setSuccess("Account created successfully!");
      setTimeout(() => router.push("/auth/signin"), 3000);
    } catch (error: unknown) {
      console.error("Registration error:", error);
      if (error && typeof error === "object" && "details" in error) {
        console.error("Error details:", error.details);
      }
      const errorMessage = error instanceof Error ? error.message : "An error occurred during signup";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  function handleSocialSignup(_provider: string): void {
    console.warn("Social sign-up is not yet available.");
    setError("Coming soon — social sign-up will be available shortly.");
  }

  return (
    <div className="relative min-h-[calc(100dvh-80px)] overflow-hidden bg-mesh">
      <div className="absolute inset-0 noise-overlay pointer-events-none" aria-hidden="true" />
      <div className="container relative z-10 mx-auto flex min-h-[calc(100dvh-80px)] items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full max-w-2xl card-surface rounded-3xl p-8 shadow-xl sm:p-10">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Join EasyMarket
            </div>
            <h1 className="mt-5 text-3xl font-semibold text-foreground font-display">Create your account</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Start listing, trading, and saving with your campus community.
            </p>
          </div>

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="username" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Username
                </label>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  required
                  disabled={isLoading}
                  className="mt-2 bg-background/80 px-4 py-3 text-sm"
                  placeholder="campusname"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="email" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Email
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  disabled={isLoading}
                  className="mt-2 bg-background/80 px-4 py-3 text-sm"
                  placeholder="you@campus.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="firstName" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  First name
                </label>
                <Input
                  id="firstName"
                  name="firstName"
                  type="text"
                  required
                  disabled={isLoading}
                  className="mt-2 bg-background/80 px-4 py-3 text-sm"
                  placeholder="Alex"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="lastName" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Last name
                </label>
                <Input
                  id="lastName"
                  name="lastName"
                  type="text"
                  required
                  disabled={isLoading}
                  className="mt-2 bg-background/80 px-4 py-3 text-sm"
                  placeholder="Johnson"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                I&apos;m joining as
              </span>
              <div role="radiogroup" aria-label="Account type" className="mt-2 grid gap-3 sm:grid-cols-2">
                {([
                  { value: "customer", label: "Customer", hint: "Buy from the marketplace" },
                  { value: "student", label: "Student", hint: "Buy and sell on campus" },
                ] as const).map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={role === option.value}
                    disabled={isLoading}
                    onClick={() => setRole(option.value)}
                    className={`rounded-2xl border px-4 py-3 text-left transition-colors duration-fast ease-standard active:scale-[0.98] ${
                      role === option.value
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border bg-background/70 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }`}
                  >
                    <span className="block text-sm font-semibold">{option.label}</span>
                    <span className="block text-xs text-muted-foreground">{option.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Password
                </label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  disabled={isLoading}
                  className="mt-2 bg-background/80 px-4 py-3 text-sm"
                  placeholder="Create a password"
                  value={password}
                  onChange={handlePasswordChange}
                />
              </div>
              <div>
                <label htmlFor="confirmPassword" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Confirm password
                </label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  disabled={isLoading}
                  className="mt-2 bg-background/80 px-4 py-3 text-sm"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            {passwordStrength && (
              <div className="rounded-2xl border border-border bg-background/70 p-4 text-sm">
                <p
                  className={`font-semibold ${
                    passwordStrength.score < 3 ? "text-destructive" : passwordStrength.score < 4 ? "text-warning" : "text-primary"
                  }`}
                >
                  Password strength: {[
                    "Very Weak",
                    "Weak",
                    "Fair",
                    "Strong",
                    "Very Strong",
                  ][passwordStrength.score]}
                </p>
                {passwordStrength.feedback.warning && (
                  <p className="text-warning">{passwordStrength.feedback.warning}</p>
                )}
                {passwordStrength.feedback.suggestions.map((suggestion, index) => (
                  <p key={index} className="text-muted-foreground">
                    {suggestion}
                  </p>
                ))}
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            )}
            {success && (
              <p className="rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success">
                {success}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && (
                <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
              )}
              {isLoading ? "Creating Account..." : "Sign Up"}
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Button variant="outline" onClick={() => handleSocialSignup("google")}>Continue with Google</Button>
              <Button variant="outline" onClick={() => handleSocialSignup("github")}>Continue with GitHub</Button>
            </div>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?
            <Link href="/auth/signin" className="ml-2 font-semibold text-primary transition-colors duration-fast ease-standard hover:text-primary/80 active:opacity-70">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
