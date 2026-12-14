"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { twoFactorApi } from "@/services/api/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/LoadingState";
import { useAuth } from "@/contexts/AuthContext";
import { beginAuthSession, setAuthToken, setRefreshToken } from "@/services/api-client";

/** Payload returned by /users/auth/2fa/verify/ when 2FA is first enabled. */
interface Verify2FAResponse {
  success?: boolean;
  message?: string;
  error?: string;
  backup_codes?: string[];
  access?: string;
  refresh?: string;
}

export default function Enable2FA() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [enabling, setEnabling] = useState(false);
  const [verifying, setVerifying] = useState(false);

  // The backend returns an otpauth:// provisioning URI, not an image URL.
  useEffect(() => {
    if (!qrCode) {
      setQrImage(null);
      return;
    }

    let cancelled = false;
    QRCode.toDataURL(qrCode, { width: 200, margin: 1 })
      .then((url) => {
        if (!cancelled) setQrImage(url);
      })
      .catch(() => {
        if (!cancelled) setQrImage(null);
      });

    return () => {
      cancelled = true;
    };
  }, [qrCode]);

  // 2FA setup needs a signed-in account; send visitors to sign in first.
  useEffect(() => {
    if (loading || user) return;
    const next = encodeURIComponent("/auth/enable-2fa");
    router.replace(`/auth/signin?next=${next}`);
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="relative min-h-[calc(100dvh-80px)] overflow-hidden bg-mesh">
        <div className="mx-auto w-full max-w-7xl flex min-h-[calc(100dvh-80px)] items-center justify-center px-4 py-16 sm:px-6">
          <LoadingState aria-label="Checking your session" />
        </div>
      </div>
    );
  }

  const handleEnable2FA = async () => {
    if (enabling) return;
    setEnabling(true);
    setError("");
    try {
      const response = await twoFactorApi.enable();
      setQrCode(response.qr_code_url);
      setSecret(response.secret);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "An error occurred";
      setError(errorMessage);
    } finally {
      setEnabling(false);
    }
  };

  const handleVerify = async () => {
    if (verifying) return;
    if (!secret) {
      setError("Secret key is missing.");
      return;
    }
    const code = verificationCode.trim();
    if (!code) {
      setError("Enter the code from your authenticator app.");
      return;
    }

    setVerifying(true);
    setError("");
    try {
      const response = (await twoFactorApi.verify(code, secret)) as Verify2FAResponse;

      if (response.success) {
        // Enabling 2FA rotates the token pair: the old access token no longer
        // passes the 2FA claim check, so apply the new pair immediately.
        if (response.access) {
          beginAuthSession();
          setAuthToken(response.access);
          setRefreshToken(response.refresh ?? null);
        }
        if (Array.isArray(response.backup_codes) && response.backup_codes.length > 0) {
          setBackupCodes(response.backup_codes);
        } else {
          setEnabled(true);
          setSuccess("Two-factor authentication enabled successfully");
        }
      } else {
        setError(response.message || response.error || "Verification failed");
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "An error occurred";
      setError(errorMessage);
    } finally {
      setVerifying(false);
    }
  };

  const confirmBackupCodesSaved = () => {
    setBackupCodes([]);
    setVerificationCode("");
    setEnabled(true);
    setSuccess("Two-factor authentication enabled successfully");
  };

  return (
    <div className="relative min-h-[calc(100dvh-80px)] overflow-hidden bg-mesh">
      <div className="absolute inset-0 noise-overlay pointer-events-none" aria-hidden="true" />
      <div className="container relative z-10 mx-auto flex min-h-[calc(100dvh-80px)] items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full max-w-lg card-surface rounded-3xl p-8 shadow-xl sm:p-10">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Security
            </div>
            <h1 className="mt-5 text-3xl font-semibold text-foreground font-display">Enable two-factor authentication</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Add an extra layer of protection to your EasyMarket account.
            </p>
          </div>

          <div className="mt-8 space-y-5">
            {enabled ? (
              <p className="rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-center text-sm text-success">
                Two-factor authentication is on for this account.
              </p>
            ) : backupCodes.length > 0 ? (
              <div className="space-y-4 rounded-2xl border border-warning/40 bg-warning/10 p-4">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Save your backup codes</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Each code works once if you lose access to your authenticator app. They are shown
                    only once, so store them somewhere safe.
                  </p>
                </div>
                <ul className="grid grid-cols-2 gap-2 font-mono text-sm text-foreground">
                  {backupCodes.map((code) => (
                    <li key={code} className="rounded-lg border border-border bg-background/80 px-3 py-2 text-center">
                      {code}
                    </li>
                  ))}
                </ul>
                <Button className="w-full" onClick={confirmBackupCodesSaved}>
                  I saved them
                </Button>
              </div>
            ) : !qrCode ? (
              <Button className="w-full" onClick={handleEnable2FA} disabled={enabling}>
                {enabling ? "Preparing…" : "Enable 2FA"}
              </Button>
            ) : (
              <div className="space-y-5">
                <div className="flex justify-center">
                  <div className="rounded-2xl border border-border bg-background p-4 shadow-sm">
                    {qrImage ? (
                      <Image src={qrImage} alt="QR Code" width={200} height={200} unoptimized />
                    ) : (
                      <code className="block max-w-[240px] break-all text-xs text-muted-foreground">{qrCode}</code>
                    )}
                  </div>
                </div>
                {secret && (
                  <p className="text-center text-sm text-muted-foreground">
                    Or enter this key manually: <code className="break-all font-semibold text-foreground">{secret}</code>
                  </p>
                )}
                <p className="text-center text-sm text-muted-foreground">
                  Scan this QR code with your authenticator app, then enter the verification code below.
                </p>
                <div>
                  <label htmlFor="verificationCode" className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                    Verification code
                  </label>
                  <Input
                    id="verificationCode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    placeholder="123456"
                    className="mt-2 bg-background/80 px-4 py-3 text-sm"
                    disabled={verifying}
                  />
                </div>
                <Button className="w-full" onClick={handleVerify} disabled={verifying}>
                  {verifying && (
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  )}
                  {verifying ? "Verifying…" : "Verify and enable"}
                </Button>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-center text-sm text-destructive"
              >
                {error}
              </p>
            )}
            {success && (
              <p
                role="status"
                className="rounded-2xl border border-success/30 bg-success/10 px-4 py-3 text-center text-sm text-success"
              >
                {success}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
