// app/auth/actions.ts
'use server';

import { Session } from '@/types/api';
import { SecurityQuestion } from '@/types/security';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';


const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// This server action will call your Django backend to check if the user has set up
// their security questions
export async function checkSecurityQuestions(): Promise<{ hasSecurityQuestions: boolean; } | { error: string; }> {
    try {
        const token = (await cookies()).get('authToken')?.value;
        if (!token) {
            return { error: 'Unauthorized' };
        }

        const response = await fetch(`${API_URL}/api/auth/security-questions/`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json();
        return data;
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to check security questions.';
        return { error: errorMessage };
    }
}

// This server action will call your Django backend to submit
// the security questions.
export async function submitSecurityQuestions(securityQuestions: SecurityQuestion[]): Promise<{ message: string; } | { error: string; }> {
    try {
        const token = (await cookies()).get('authToken')?.value;
        if (!token) {
            return { error: 'Unauthorized' };
        }

        const response = await fetch(`${API_URL}/api/auth/security-questions/`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ securityQuestions }),
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} - ${response.statusText}`);
        }

        const data = await response.json();
        revalidatePath('/auth/security-questions');
        return data;
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to set security questions.';
        return { error: errorMessage };
    }
}

// Fetch Sessions
export async function fetchSessions(): Promise<Session[] | { error: string }> {
    try {
        const token = (await cookies()).get('authToken')?.value;
        if (!token) {
            return { error: 'Unauthorized' };
        }

        const response = await fetch(`${API_URL}/api/auth/sessions/`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} - ${response.statusText}`);
        }

        return await response.json();
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch sessions.';
        return { error: errorMessage };
    }
}

// Terminate Session
export async function terminateSession(sessionId: string): Promise<{ message: string } | { error: string }> {
    try {
        const token = (await cookies()).get('authToken')?.value;
        if (!token) {
            return { error: 'Unauthorized' };
        }

        const response = await fetch(`${API_URL}/api/auth/sessions/${sessionId}/`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`API Error: ${response.status} - ${response.statusText}`);
        }
        revalidatePath('/auth/sessions');
        return { message: 'Session terminated successfully.' };
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to terminate session.';
        return { error: errorMessage };
    }
}