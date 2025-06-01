"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { twoFactorApi } from '@/services/api/auth';
import { useAuth } from '@/contexts/AuthContext';

export default function Manage2FA() {
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [message, setMessage] = useState('');
  const [backupCodes] = useState<string[]>([]);
  const router = useRouter();
  const { user, loading } = useAuth();

  // Determine authentication status
  const status = loading ? 'loading' : user ? 'authenticated' : 'unauthenticated';

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    } else if (status === 'authenticated') {
      // In a real app, you'd fetch the user's 2FA status from the server
      // For this example, we'll just use a mock value
      const fetch2FAStatus = async () => {
        try {
          const response = await twoFactorApi.getStatus();
          setIs2FAEnabled(response.isEnabled);
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.message : 'An error occurred while fetching 2FA status.';
          setMessage(errorMessage);
        }
      };
      fetch2FAStatus();
    }
  }, [status, router]);

  const handleDisable2FA = async () => {
    // In a real implementation, you would prompt for a token/password
    const token = prompt('Please enter your 2FA token to disable:');
    if (!token) return;

    try {
      const response = await twoFactorApi.disable(token);

      if (response.success) {
        setIs2FAEnabled(false);
        setMessage(response.message || '2FA disabled successfully.');
      } else {
        setMessage(response.message || 'Failed to disable 2FA.');
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred';
      setMessage(errorMessage);
    }
  };

  const handleGenerateBackupCodes = async () => {
    //Not implemented this functionality
    setMessage('Not implimented funcitonallity');
  };

  if (status === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-card p-10 shadow-md border border-border">
        <h1 className="text-2xl font-bold mb-4 text-foreground text-center">Manage Two-Factor Authentication</h1>
      {is2FAEnabled ? (
        <div>
          <p className="mb-4 text-foreground">Two-factor authentication is currently enabled for your account.</p>
          <button
            onClick={handleDisable2FA}
            className="bg-destructive hover:bg-destructive/90 text-destructive-foreground font-bold py-2 px-4 rounded mb-4 transition-colors"
          >
            Disable 2FA
          </button>
          <div>
            <button
              onClick={handleGenerateBackupCodes}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-2 px-4 rounded transition-colors"
            >
              Generate Backup Codes
            </button>
          </div>
          {backupCodes.length > 0 && (
            <div className="mt-4">
              <h2 className="text-lg font-semibold mb-2 text-foreground">Backup Codes</h2>
              <p className="text-sm text-muted-foreground mb-2">
                Store these codes in a safe place. Each code can only be used once.
              </p>
              <ul className="list-disc list-inside text-foreground">
                {backupCodes.map((code, index) => (
                  <li key={index}>{code}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <div>
          <p className="mb-4 text-foreground">Two-factor authentication is currently disabled for your account.</p>
          <button
            onClick={() => router.push('/auth/enable-2fa')}
            className="bg-green-600 hover:bg-green-600/90 text-white font-bold py-2 px-4 rounded transition-colors"
          >
            Enable 2FA
          </button>
        </div>
      )}
      {message && <p className="mt-4 text-sm text-muted-foreground">{message}</p>}
      </div>
    </div>
  );
}