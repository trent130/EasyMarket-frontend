"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from "@/hooks/use-toast"
import { securityApi } from '@/services/api/security';
import { SecurityLog } from '@/types/security';
import { Activity, AlertCircle, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { LoadingState } from '@/components/LoadingState';

export default function UserActivity() {
    const [activityLogs, setActivityLogs] = useState<SecurityLog[]>([]);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();
    const { toast } = useToast()

    useEffect(() => {
        const fetchActivityLogs = async () => {
            setIsLoading(true);
            setError('');
            try {
                const logs = await securityApi.getActivityLogs();
                setActivityLogs(logs);
            } catch (e: unknown) {
                const errorMessage = e instanceof Error ? e.message : 'Failed to fetch activity logs';
                setError(errorMessage);
                toast({
                    variant: "destructive",
                    title: "Uh oh! Something went wrong.",
                    description: errorMessage,
                })
            } finally {
                setIsLoading(false);
            }
        };

        fetchActivityLogs();
    }, [router, toast]);

    if (isLoading) {
        return (
            <div className="max-w-4xl mx-auto mt-8 p-4">
                <h1 className="text-2xl font-bold mb-4 text-foreground">Your Account Activity</h1>
                <LoadingState variant="skeleton" count={3} />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto mt-8 p-4">
            <h1 className="text-2xl font-bold mb-6 text-foreground">Your Account Activity</h1>
            
            {/* Error State */}
            {error && (
                <Card className="mb-6 border-destructive">
                    <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                            <div className="p-2 bg-destructive/10 rounded-full">
                                <AlertCircle className="w-5 h-5 text-destructive" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-semibold text-foreground mb-1">Unable to Load Activity</h3>
                                <p className="text-muted-foreground mb-3">{error}</p>
                                <button
                                    onClick={() => {
                                        setError('');
                                        setIsLoading(true);
                                        securityApi.getActivityLogs()
                                            .then(setActivityLogs)
                                            .catch((e: unknown) => {
                                                const errorMessage = e instanceof Error ? e.message : 'Failed to fetch activity logs';
                                                setError(errorMessage);
                                                toast({
                                                    variant: "destructive",
                                                    title: "Error",
                                                    description: errorMessage,
                                                });
                                            })
                                            .finally(() => setIsLoading(false));
                                    }}
                                    className="text-sm text-primary hover:underline"
                                >
                                    Try again
                                </button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Activity Logs */}
            {activityLogs.length > 0 ? (
                <ul className="space-y-4">
                    {activityLogs.map((log, _index) => (
                        <li key={log.id} className="border border-border p-4 rounded-lg bg-card text-card-foreground hover:shadow-md transition-shadow">
                            <div className="flex items-start gap-4">
                                <div className="p-2 bg-primary/10 rounded-full flex-shrink-0">
                                    <Activity className="w-4 h-4 text-primary" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="mb-2">
                                        <strong className="text-foreground">Action:</strong>{' '}
                                        <span className="text-foreground">{log.action}</span>
                                    </p>
                                    <p className="mb-2">
                                        <strong className="text-foreground">Details:</strong>{' '}
                                        <span className="text-muted-foreground">
                                            {typeof log.details === 'object' ? JSON.stringify(log.details) : log.details || 'No details available'}
                                        </span>
                                    </p>
                                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Clock className="w-4 h-4" />
                                        {new Date(log.timestamp).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : !error && (
                <Card>
                    <CardContent className="p-12 text-center">
                        <div className="inline-flex p-4 bg-muted rounded-full mb-4">
                            <Activity className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-xl font-semibold text-foreground mb-2">
                            No Activity Found
                        </h3>
                        <p className="text-muted-foreground max-w-md mx-auto mb-6">
                            Your account activity log is empty. Activity such as logins, password changes, and security settings updates will appear here.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <button
                                onClick={() => router.push('/dashboard/settings')}
                                className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-sm"
                            >
                                Go to Settings
                            </button>
                            <button
                                onClick={() => {
                                    setIsLoading(true);
                                    setError('');
                                    securityApi.getActivityLogs()
                                        .then(setActivityLogs)
                                        .catch((e: unknown) => {
                                            const errorMessage = e instanceof Error ? e.message : 'Failed to fetch activity logs';
                                            setError(errorMessage);
                                        })
                                        .finally(() => setIsLoading(false));
                                }}
                                className="px-4 py-2 bg-muted text-muted-foreground rounded-md hover:bg-muted/80 transition-colors text-sm"
                            >
                                Refresh
                            </button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}