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
    Chip,
    Avatar
} from '@mui/material';
import { useToast } from "@/hooks/use-toast";
import { authApi, twoFactorApi } from '@/services/api/auth';
import { User } from '@/types/api';
import { RoleBasedAccess } from '@/components/RoleBasedAccess';
import { School, Grade, Class, Person } from '@mui/icons-material';
import { useAuth } from '@/contexts/AuthContext';

interface StudentFormData {
    username: string;
    email: string;
    firstName: string;
    phone: string;
    address: string;
    studentId: string;
    course: string;
    year: number;
}

export default function StudentProfilePage() {
    const { user, updateUser } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<StudentFormData>({
        username: '',
        email: '',
        firstName: '',
        phone: '',
        address: '',
        studentId: '',
        course: '',
        year: 1
    });
    const { toast } = useToast();

    useEffect(() => {
        const initializeProfile = async () => {
            try {
                setLoading(true);
                if (user) {
                    setFormData({
                        username: user.username || '',
                        email: user.email || '',
                        firstName: user.firstName || '',
                        phone: user.phone?.toString() || '',
                        address: user.address || '',
                        studentId: user.studentId || '',
                        course: user.course || '',
                        year: user.year || 1
                    });
                }
            } catch (e: any) {
                setError(e.message || 'Failed to load profile');
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: e.message || 'Failed to load profile',
                });
            } finally {
                setLoading(false);
            }
        };

        initializeProfile();
    }, [user, toast]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            // Convert phone to number for API compatibility
            const updateData = {
                ...formData,
                phone: parseInt(formData.phone) || 0
            };

            await authApi.updateProfile(updateData);

            // Update user context with new data
            if (user && updateUser) {
                updateUser({
                    ...user,
                    ...updateData
                });
            }

            setIsEditing(false);
            toast({
                description: 'Profile updated successfully.'
            });
        } catch (e: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: e.message || 'Failed to update profile',
            });
        }
    };

    const handleTwoFactorToggle = async () => {
        try {
            if (user?.requires2FA) {
                await twoFactorApi.disable('');
                toast({
                    description: 'Two-factor authentication disabled.'
                });
            } else {
                await twoFactorApi.enable('');
                toast({
                    description: 'Two-factor authentication enabled.'
                });
            }

            // Update user context
            if (user && updateUser) {
                updateUser({
                    ...user,
                    requires2FA: !user.requires2FA
                });
            }
        } catch (e: any) {
            toast({
                variant: "destructive",
                title: "Error",
                description: e.message || 'Failed to update two-factor authentication',
            });
        }
    };

    if (loading) {
    return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
    );
    }

    if (error) {
    return (
            <Box p={3}>
                <Typography color="error">{error}</Typography>
            </Box>
        );
    }

    if (!profile) {
    return (
            <Box p={3}>
                <Typography>Profile not found.</Typography>
            </Box>
    );
  }

  return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom>
                Profile Settings
            </Typography>

            <Card>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <Grid container spacing={3}>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Username"
                                    value={profile.username}
                                    disabled
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Name"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    disabled={!isEditing}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Email"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    disabled={!isEditing}
                                />
                            </Grid>
                            <Grid item xs={12} md={6}>
                                <TextField
                                    fullWidth
                                    label="Phone"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    disabled={!isEditing}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    label="Address"
                                    name="address"
                                    multiline
                                    rows={3}
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    disabled={!isEditing}
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={profile.is2faEnabled}
                                            onChange={handleTwoFactorToggle}
                                        />
                                    }
                                    label="Two-Factor Authentication"
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Divider sx={{ my: 2 }} />
                                {isEditing ? (
                                    <Box sx={{ display: 'flex', gap: 2 }}>
                                        <Button
                                            type="submit"
                                            variant="contained"
                                            color="primary"
                                        >
                                            Save Changes
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            onClick={() => setIsEditing(false)}
                                        >
                                            Cancel
                                        </Button>
                                    </Box>
                                ) : (
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={() => setIsEditing(true)}
          >
            Edit Profile
                                    </Button>
                                )}
                            </Grid>
                        </Grid>
                    </form>
                </CardContent>
            </Card>
        </Box>
    );
}