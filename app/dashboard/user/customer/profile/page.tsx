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
} from '@mui/material';
import { useToast } from "@/hooks/use-toast";
import { twoFactorApi } from '@/services/api/auth';
import { useAuth } from '@/contexts/AuthContext';
// import { RoleBasedAccess } from '@/components/RoleBasedAccess';
// import { Person, Store } from '@mui/icons-material';

interface CustomerFormData {
    username: string;
    email: string;
    firstName: string;
    phone: string;
    address: string;
}

export default function UserProfilePage() {
    const { user, loading: authLoading, updateUser } = useAuth();
    const [_saving, setSaving] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<CustomerFormData>({
        username: '',
        email: '',
        firstName: '',
        phone: '',
        address: ''
    });
    const { toast } = useToast();

    useEffect(() => {
        if (user) {
            setFormData({
                username: user.username || '',
                email: user.email || '',
                firstName: user.first_name || '',
                phone: user.phone?.toString() || '',
                address: user.address || ''
            });
        }
    }, [user]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSaving(true);
            const updateData = {
                ...formData,
                phone: formData.phone ? parseInt(formData.phone) : undefined
            };
            await updateUser(updateData);
            setIsEditing(false);
            toast({ description: 'Profile updated successfully.' });
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : 'Failed to update profile';
            toast({
                variant: "destructive",
                title: "Error",
                description: errorMessage,
            });
        } finally {
            setSaving(false);
        }
    };

    const handleTwoFactorToggle = async () => {
        try {
            if (user?.requires2FA) {
                await twoFactorApi.disable('');
                toast({ description: 'Two-factor authentication disabled.' });
            } else {
                await twoFactorApi.enable();
                toast({ description: 'Two-factor authentication enabled.' });
            }
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : 'Failed to toggle two-factor authentication';
            toast({
                variant: "destructive",
                title: "Error",
                description: errorMessage,
            });
        }
    };

    if (authLoading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    if (!user) {
        return (
            <Box p={3}>
                <Typography>Please log in to view your profile.</Typography>
            </Box>
        );
    }

    // Shared TextField styling
    const textFieldSx = {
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
    };

    return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom>
                Profile Settings
            </Typography>

            <Card>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        {/* Basic Info Row 1 */}
                        <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={3} mb={3}>
                            <TextField
                                fullWidth
                                label="Username"
                                value={user.username}
                                disabled
                                sx={textFieldSx}
                            />
                            <TextField
                                fullWidth
                                label="First Name"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                                sx={textFieldSx}
                            />
                        </Box>

                        {/* Basic Info Row 2 */}
                        <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={3} mb={3}>
                            <TextField
                                fullWidth
                                label="Email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                                sx={textFieldSx}
                            />
                            <TextField
                                fullWidth
                                label="Phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                                sx={textFieldSx}
                            />
                        </Box>

                        {/* Address */}
                        <Box mb={3}>
                            <TextField
                                fullWidth
                                label="Address"
                                name="address"
                                multiline
                                rows={3}
                                value={formData.address}
                                onChange={handleInputChange}
                                disabled={!isEditing}
                                sx={textFieldSx}
                            />
                        </Box>

                        {/* 2FA */}
                        <Box mb={3}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={user?.requires2FA || false}
                                        onChange={handleTwoFactorToggle}
                                    />
                                }
                                label="Two-Factor Authentication"
                            />
                        </Box>

                        <Divider sx={{ my: 2 }} />

                        {/* Buttons */}
                        <Box display="flex" gap={2} flexWrap="wrap">
                            {isEditing ? (
                                <>
                                    <Button type="submit" variant="contained" color="primary">
                                        Save Changes
                                    </Button>
                                    <Button
                                        variant="outlined"
                                        onClick={() => setIsEditing(false)}
                                    >
                                        Cancel
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={() => setIsEditing(true)}
                                >
                                    Edit Profile
                                </Button>
                            )}
                        </Box>
                    </form>
                </CardContent>
            </Card>
        </Box>
    );
}
