"use client";

import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    TextField,
    Grid,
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
import { authApi } from '@/services/api/auth';
import { UserSettings } from '@/types/common';


export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState(0);
    const [loading, setLoading] = useState(true);
    const [settings, setSettings] = useState<UserSettings>({
        email_notifications: true,
        push_notifications: true,
        dark_mode: false,
        language: 'en',
        currency: 'USD',
        timezone: 'UTC',
        user: {
            id: 0,
            username: '',
            rating: 0,
            products_count: 0,
            joined_date: '',
        },
    });


    useEffect(() => {
        const fetchSettings = async () => {
            try {
                setLoading(true);
                const userSettings = await authApi.getSettings();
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
            await authApi.updateSettings(settings);
            // Could show success message, but keeping it minimal
            console.log('Settings saved successfully');
        } catch (e: unknown) {
            // Log error for debugging but don't show to user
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
        <Box p={3}>
            <Typography variant="h4" gutterBottom>
                Settings
            </Typography>

            <Card>
                <CardContent>
                    <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
                        <Tab label="Account" />
                        <Tab label="Notifications" />
                        <Tab label="Security" />
                        <Tab label="Payment" />
                        <Tab label="Appearance" />
                        <Tab label="Language" />
                    </Tabs>

                    <Grid container spacing={3}>
                        {activeTab === 0 && (
                            <>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Username"
                                        value={settings.user.username}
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
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Email"
                                        value={settings.email_notifications}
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
                                </Grid>
                            </>
                        )}

                        {activeTab === 1 && (
                            <>
                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={settings.email_notifications}
                                                onChange={(e) => handleSettingChange('email_notifications', e.target.checked)}
                                            />
                                        }
                                        label="Email Notifications"
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={settings.push_notifications}
                                                onChange={(e) => handleSettingChange('push_notifications', e.target.checked)}
                                            />
                                        }
                                        label="Push Notifications"
                                    />
                                </Grid>
                            </>
                        )}

                        {activeTab === 2 && (
                            <>
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" gutterBottom>
                                        Security settings are managed separately
                                    </Typography>
                                </Grid>
                            </>
                        )}

                        {activeTab === 3 && (
                            <>
                                <Grid item xs={12}>
                                    <Typography variant="subtitle1" gutterBottom>
                                        Payment Methods
                                    </Typography>
                                    <Button variant="outlined" color="primary">
                                        Add Payment Method
                                    </Button>
                                </Grid>
                            </>
                        )}

                        {activeTab === 4 && (
                            <>
                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={settings.dark_mode}
                                                onChange={(e) => handleSettingChange('dark_mode', e.target.checked)}
                                            />
                                        }
                                        label="Dark Mode"
                                    />
                                </Grid>
                            </>
                        )}

                        {activeTab === 5 && (
                            <>
                                <Grid item xs={12} md={6}>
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
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Currency</InputLabel>
                                        <Select
                                            value={settings.currency}
                                            label="Currency"
                                            onChange={(e) => handleSettingChange('currency', e.target.value)}
                                        >
                                            <MenuItem value="USD">USD</MenuItem>
                                            <MenuItem value="EUR">EUR</MenuItem>
                                            <MenuItem value="GBP">GBP</MenuItem>
                                            <MenuItem value="JPY">JPY</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </>
                        )}

                        <Grid item xs={12}>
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
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </Box>
    );
}
