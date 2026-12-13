"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { twoFactorApi } from "@/services/api/auth";
import { Button } from "@/components/ui/button";

export default function Enable2FA() {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

  const handleEnable2FA = async () => {
    try {
      const response = await twoFactorApi.enable();
      setQrCode(response.qr_code_url);
      setSecret(response.secret);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "An error occurred";
      setError(errorMessage);
    }
  };

  const handleVerify = async () => {
    try {
      if (!secret) {
        setError("Secret key is missing.");
        return;
      }
      const response = await twoFactorApi.verify(verificationCode, secret);

      if (response.success) {
        setSuccess("Two-factor authentication enabled successfully");
      } else {
        setError(response.message || "Verification failed");
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "An error occurred";
      setError(errorMessage);
    }
  };

  return (
    <div className="relative min-h-[calc(100dvh-80px)] overflow-hidden bg-mesh">
      <div className="absolute inset-0 noise-overlay" aria-hidden="true" />
      <div className="container mx-auto flex min-h-[calc(100dvh-80px)] items-center justify-center px-4 py-16 sm:px-6">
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
            {!qrCode ? (
              <Button className="w-full" onClick={handleEnable2FA}>
                Enable 2FA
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
                  <input
                    id="verificationCode"
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    placeholder="123456"
                    className="mt-2 w-full rounded-xl border border-input bg-background/80 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <Button className="w-full" onClick={handleVerify}>
                  Verify and enable
                </Button>
              </div>
            )}

            {error && (
              <p className="rounded-2xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">
                {error}
              </p>
            )}
            {success && (
              <p className="rounded-2xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-center text-sm text-green-600">
                {success}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
