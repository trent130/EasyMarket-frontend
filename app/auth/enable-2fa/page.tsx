"use client";

import { useState } from 'react';
import Image from 'next/image';
import { twoFactorApi } from '@/services/api/auth';

export default function Enable2FA() {
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleEnable2FA = async () => {
    try {
      // Use the authApi to enable 2FA
      const response = await twoFactorApi.enable();
      setQrCode(response.qrCodeUrl);
      setSecret(response.secret);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      setError(errorMessage);
    }
  };

  const handleVerify = async () => {
    try {
      // Use the authApi to verify the 2FA token
      if (!secret) {
        setError('Secret key is missing.');
        return;
      }
      const response = await twoFactorApi.verify(verificationCode, secret);

      if (response.success) {
        setSuccess('Two-factor authentication enabled successfully');
      } else {
        setError(response.message || 'Verification failed');
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      setError(errorMessage);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-card p-10 shadow-md border border-border">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-foreground">Enable Two-Factor Authentication</h2>
        {!qrCode ? (
          <button
            onClick={handleEnable2FA}
            className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
          >
            Enable 2FA
          </button>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-center">
              <Image src={qrCode} alt="QR Code" width={200} height={200} />
            </div>
            <p className="text-center text-sm text-muted-foreground">Scan this QR code with your authenticator app</p>
            <input
              type="text"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              placeholder="Enter verification code"
              className="appearance-none rounded relative block w-full px-3 py-2 border border-input placeholder-muted-foreground text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm bg-background"
            />
            <button
              onClick={handleVerify}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
            >
              Verify and Enable
            </button>
          </div>
        )}
        {error && <p className="mt-2 text-center text-sm text-destructive">{error}</p>}
        {success && <p className="mt-2 text-center text-sm text-green-500">{success}</p>}
      </div>
    </div>
  );
}