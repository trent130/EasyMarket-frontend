"use client";

import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    TextField,
    CircularProgress,
    Switch,
    FormControlLabel,
    Divider,
    Tabs,
    Tab,
    Select,
    MenuItem,
    InputLabel,
    FormControl
} from '@mui/material';
import { authApiService } from '@/services/api/auth';
import { UserSettings } from '@/types/common';


export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(true);
    const [settings, setSettings] = useState<UserSettings>({
        username: '',
        email: '',
        email_notifications: true,
        push_notifications: true,
        dark_mode: false,
        language: 'en',
        currency: 'KES',
        timezone: 'UTC',
    });


    useEffect(() => {
        const fetchSettings = async () => {
            try {
                setLoading(true);
                const userSettings = await authApiService.getSettings();
                setSettings(userSettings);
            } catch (e: unknown) {
                // Log error for debugging but don't show to user
                console.error('Failed to fetch settings:', e);
                // Keep default settings - component will render with defaults
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
        setActiveTab(newValue);
    };

    const handleSettingChange = (setting: keyof UserSettings, value: boolean | string) => {
        setSettings(prev => ({
            ...prev,
            [setting]: value
        }));
    };

    const handleSave = async () => {
        try {
            await authApiService.updateSettings({
                email_notifications: settings.email_notifications,
                push_notifications: settings.push_notifications,
                dark_mode: settings.dark_mode,
                language: settings.language,
                currency: settings.currency,
                timezone: settings.timezone,
            });
        } catch (e: unknown) {
            console.error('Failed to save settings:', e);
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box className="card-surface" sx={{ p: 3 }}>
                <Typography variant="overline" color="text.secondary">
                    Preferences
                </Typography>
                <Typography variant="h4" component="h2" sx={{ fontWeight: 600, mt: 1 }}>
                    Settings
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Manage your account, notifications, and appearance.
                </Typography>
            </Box>

            <Card className="card-surface">
                <CardContent>
                    <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
                        <Tab label="Account" />
                        <Tab label="Notifications" />
                        <Tab label="Security" />
                        <Tab label="Payment" />
                        <Tab label="Appearance" />
                        <Tab label="Language" />
                    </Tabs>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        {activeTab === 0 && (
                            <>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                                    <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
                                        <TextField
                                            fullWidth
                                            label="Username"
                                            value={settings.username}
                                            disabled
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    '& fieldset': {
                                                        borderColor: 'rgba(255, 255, 255, 0.23)',
                                                    },
                                                    '&:hover fieldset': {
                                                        borderColor: 'rgba(255, 255, 255, 0.5)',
                                                    },
                                                    '&.Mui-focused fieldset': {
                                                        borderColor: 'primary.main',
                                                    },
                                                },
                                                '& .MuiInputLabel-root': {
                                                    color: 'rgba(255, 255, 255, 0.7)',
                                                },
                                                '& .MuiOutlinedInput-input': {
                                                    color: 'white',
                                                },
                                            }}
                                        />
                                    </Box>
                                    <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
                                    <TextField
                                        fullWidth
                                        label="Email"
                                        value={settings.email}
                                        disabled
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                '& fieldset': {
                                                    borderColor: 'rgba(255, 255, 255, 0.23)',
                                                },
                                                '&:hover fieldset': {
                                                    borderColor: 'rgba(255, 255, 255, 0.5)',
                                                },
                                                '&.Mui-focused fieldset': {
                                                    borderColor: 'primary.main',
                                                },
                                            },
                                            '& .MuiInputLabel-root': {
                                                color: 'rgba(255, 255, 255, 0.7)',
                                            },
                                            '& .MuiOutlinedInput-input': {
                                                color: 'white',
                                            },
                                        }}
                                    />
                                    </Box>
                                </Box>
                            </>
                        )}

                        {activeTab === 1 && (
                            <>
                                <Box>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={settings.email_notifications}
                                                onChange={(e) => handleSettingChange('email_notifications', e.target.checked)}
                                            />
                                        }
                                        label="Email Notifications"
                                    />
                                </Box>
                                <Box>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={settings.push_notifications}
                                                onChange={(e) => handleSettingChange('push_notifications', e.target.checked)}
                                            />
                                        }
                                        label="Push Notifications"
                                    />
                                </Box>
                            </>
                        )}

                        {activeTab === 2 && (
                            <>
                                <Box>
                                    <Typography variant="subtitle1" gutterBottom>
                                        Security settings are managed separately
                                    </Typography>
                                </Box>
                            </>
                        )}

                        {activeTab === 3 && (
                            <>
                                <Box>
                                    <Typography variant="subtitle1" gutterBottom>
                                        Payment Methods
                                    </Typography>
                                    <Button variant="outlined" color="primary">
                                        Add Payment Method
                                    </Button>
                                </Box>
                            </>
                        )}

                        {activeTab === 4 && (
                            <>
                                <Box>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={settings.dark_mode}
                                                onChange={(e) => handleSettingChange('dark_mode', e.target.checked)}
                                            />
                                        }
                                        label="Dark Mode"
                                    />
                                </Box>
                            </>
                        )}

                        {activeTab === 5 && (
                            <>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                                    <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
                                    <FormControl fullWidth>
                                        <InputLabel>Language</InputLabel>
                                        <Select
                                            value={settings.language}
                                            label="Language"
                                            onChange={(e) => handleSettingChange('language', e.target.value)}
                                        >
                                            <MenuItem value="en">English</MenuItem>
                                            <MenuItem value="es">Spanish</MenuItem>
                                            <MenuItem value="fr">French</MenuItem>
                                            <MenuItem value="de">German</MenuItem>
                                            <MenuItem value="it">Italian</MenuItem>
                                        </Select>
                                    </FormControl>
                                    </Box>
                                    <Box sx={{ flex: '1 1 calc(50% - 12px)', minWidth: { xs: '100%', md: 'calc(50% - 12px)' } }}>
                                        <FormControl fullWidth>
                                            <InputLabel>Currency</InputLabel>
                                            <Select
                                                value={settings.currency}
                                                label="Currency"
                                                onChange={(e) => handleSettingChange('currency', e.target.value)}
                                            >
                                                <MenuItem value="KES">KES — Kenyan Shilling</MenuItem>
                                                <MenuItem value="USD">USD</MenuItem>
                                                <MenuItem value="EUR">EUR</MenuItem>
                                                <MenuItem value="GBP">GBP</MenuItem>
                                                <MenuItem value="JPY">JPY</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Box>
                                </Box>
                            </>
                        )}

                        <Box>
                            <Divider sx={{ my: 2 }} />
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={handleSave}
                                >
                                    Save Changes
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
}
