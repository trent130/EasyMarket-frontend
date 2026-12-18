'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Box, Card, CardContent, Tab, Tabs } from '@mui/material';
import { LoadingState } from '@/components/LoadingState';
import { ErrorState } from '@/components/ui/error-state';
import {
  ACCOUNT_TAB,
  APPEARANCE_TAB,
  NOTIFICATIONS_TAB,
  PAYMENT_TAB,
  SECURITY_TAB,
} from './_lib/settings';
import { useAccountSettings } from './_hooks/useAccountSettings';
import { useSecuritySettings } from './_hooks/useSecuritySettings';
import { useTransactions } from './_hooks/useTransactions';
import { AccountTab } from './_components/AccountTab';
import { NotificationsTab } from './_components/NotificationsTab';
import { SecurityTab } from './_components/SecurityTab';
import { PaymentTab } from './_components/PaymentTab';
import { AppearanceTab } from './_components/AppearanceTab';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState(ACCOUNT_TAB);
  const loadedTabs = useRef<Set<number>>(new Set());

  const account = useAccountSettings();
  const security = useSecuritySettings();
  const transactions = useTransactions();

  const { loadTwoFactorStatus, loadSessions } = security;
  const { loadTransactions } = transactions;

  useEffect(() => {
    if (loadedTabs.current.has(activeTab)) return;
    if (activeTab === SECURITY_TAB) {
      loadedTabs.current.add(activeTab);
      void loadTwoFactorStatus();
      void loadSessions();
    } else if (activeTab === PAYMENT_TAB) {
      loadedTabs.current.add(activeTab);
      void loadTransactions();
    }
  }, [activeTab, loadTwoFactorStatus, loadSessions, loadTransactions]);

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    account.clearSaveError();
  };

  const { loading, loadError, settings, loadSettings } = account;

  if (loading) {
    return (
      <Box className="rounded-2xl border border-border bg-card" sx={{ p: 3 }}>
        <LoadingState
          variant="skeleton"
          count={6}
          className="flex-col"
          aria-label="Loading settings"
        />
      </Box>
    );
  }

  if (loadError || !settings) {
    return (
      <Box className="rounded-2xl border border-border bg-card" sx={{ p: 3 }}>
        <ErrorState
          title="Could not load your settings"
          message={loadError ?? 'Please try again.'}
          onRetry={() => void loadSettings()}
        />
      </Box>
    );
  }

  const avatarUrl = account.avatarPreview ?? settings.avatar ?? account.user?.avatar ?? undefined;
  const avatarInitials =
    `${account.firstName.charAt(0)}${account.lastName.charAt(0)}`.trim() ||
    (account.user?.username?.charAt(0).toUpperCase() ?? '?');
  const username = account.user?.username ?? settings.username;
  const email = account.user?.email ?? settings.email;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-[-0.01em] md:text-3xl">Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your profile, security, notifications and appearance.
          </p>
        </div>
      </div>

      <Card className="card-surface">
        <CardContent>
          <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }} variant="scrollable">
            <Tab label="Account" />
            <Tab label="Notifications" />
            <Tab label="Security" />
            <Tab label="Payment" />
            <Tab label="Appearance" />
          </Tabs>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {activeTab === ACCOUNT_TAB && (
              <AccountTab
                account={account}
                avatarUrl={avatarUrl}
                avatarInitials={avatarInitials}
                username={username}
                email={email}
              />
            )}

            {activeTab === NOTIFICATIONS_TAB && (
              <NotificationsTab
                settings={settings}
                onPreferenceChange={account.handlePreferenceChange}
                saveError={account.saveError}
                saving={account.saving}
                hasChanges={account.hasPreferenceChanges}
                onSave={() => void account.handleSavePreferences()}
              />
            )}

            {activeTab === SECURITY_TAB && <SecurityTab security={security} />}

            {activeTab === PAYMENT_TAB && <PaymentTab transactions={transactions} />}

            {activeTab === APPEARANCE_TAB && (
              <AppearanceTab
                isDarkMode={account.isDarkMode}
                onPreferenceChange={account.handlePreferenceChange}
                saveError={account.saveError}
                saving={account.saving}
                hasChanges={account.hasPreferenceChanges}
                onSave={() => void account.handleSavePreferences()}
              />
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
