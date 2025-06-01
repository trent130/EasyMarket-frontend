"use client";

import { useState, useEffect } from 'react';
import { useRouter } from "next/navigation";
import { fetchSessions, terminateSession } from '@/auth/actions';
import { Session } from '@/types/api';
import { useAuth } from '@/contexts/AuthContext';

export default function ManageSessions() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/signin');
    } else {
      loadSessions();
    }
  }, [isAuthenticated, router]);

  const loadSessions = async () => {
    try {
      setLoading(true);
      const result = await fetchSessions();
      if ("error" in result) {
        setError(result.error);
      } else {
        setSessions(result);
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load sessions.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleTerminateSession = async (sessionId: string) => {
    try {
      const result = await terminateSession(sessionId);
      if ("message" in result) {
        // Optimistically update the UI
        setSessions(prevSessions => prevSessions.filter(s => s.id !== sessionId));
        setError("")
      } else {
        setError(result.error);
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to terminate session.';
      setError(errorMessage);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="w-full max-w-4xl space-y-8 rounded-xl bg-card p-10 shadow-md border border-border">
        <h1 className="text-2xl font-bold mb-4 text-foreground text-center">Manage Active Sessions</h1>
        {error && <p className="text-destructive mb-4 text-center">{error}</p>}
        <ul className="space-y-4">
          {sessions.map((s) => (
            <li key={s.id} className="border border-border p-4 rounded-lg flex justify-between items-center bg-background">
              <div className="text-foreground">
                <p><strong>Device:</strong> {s.device}</p>
                <p><strong>IP Address:</strong> {s.ip_address}</p>
                <p><strong>Last Active:</strong> {new Date(s.last_active).toLocaleString()}</p>
              </div>
              <button
                onClick={() => handleTerminateSession(s.id)}
                className="bg-destructive text-destructive-foreground px-4 py-2 rounded hover:bg-destructive/90 focus:outline-none focus:ring-2 focus:ring-destructive focus:ring-offset-2"
              >
                Terminate
              </button>
            </li>
          ))}
        </ul>
        {sessions.length === 0 && !loading && <p className="text-muted-foreground text-center">No active sessions found.</p>}
      </div>
    </div>
  );
}