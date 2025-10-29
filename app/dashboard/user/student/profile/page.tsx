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
    Chip,
    Avatar
} from '@mui/material';
import { useToast } from "@/hooks/use-toast";
import { authApiService, twoFactorApi } from '@/services/api/auth';
import { RoleBasedAccess } from '@/components/RoleBasedAccess';
import { School, Person } from '@mui/icons-material';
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
                        firstName: user.first_name || '',
                        phone: user.phone?.toString() || '',
                        address: user.address || '',
                        studentId: user.studentId || '',
                        course: user.course || '',
                        year: user.year || 1
                    });
                }
            } catch (e: unknown) {
                const errorMessage = e instanceof Error ? e.message : 'Failed to load profile';
                setError(errorMessage);
                toast({
                    variant: "destructive",
                    title: "Error",
                    description: errorMessage,
                });
            } finally {
                setLoading(false);
            }
        };

        initializeProfile();
    }, [user, toast]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const updateData = {
                ...formData,
                phone: parseInt(formData.phone) || 0
            };

            await authApiService.updateProfile(updateData);

            if (user && updateUser) {
                updateUser({ ...user, ...updateData });
            }

            setIsEditing(false);
            toast({ description: 'Profile updated successfully.' });
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : 'Failed to update profile';
            toast({
                variant: "destructive",
                title: "Error",
                description: errorMessage,
            });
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

            if (user && updateUser) {
                updateUser({
                    ...user,
                    requires2FA: !user.requires2FA
                });
            }
        } catch (e: unknown) {
            const errorMessage = e instanceof Error ? e.message : 'Failed to update two-factor authentication';
            toast({
                variant: "destructive",
                title: "Error",
                description: errorMessage,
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

    if (!user) {
        return (
            <Box p={3}>
                <Typography>Please log in to view your profile.</Typography>
            </Box>
        );
    }

    return (
        <RoleBasedAccess allowedRoles={['student']}>
            <Box p={3}>
                {/* Header */}
                <Box display="flex" alignItems="center" mb={4}>
                    <Avatar sx={{ width: 64, height: 64, mr: 2, bgcolor: 'blue.100', color: 'blue.700' }}>
                        <School />
                    </Avatar>
                    <Box>
                        <Typography variant="h4" gutterBottom>
                            Student Profile
                        </Typography>
                        <Box display="flex" gap={1} flexWrap="wrap">
                            <Chip icon={<School />} label="Student" color="primary" size="small" />
                            {formData.studentId && (
                                <Chip label={`ID: ${formData.studentId}`} variant="outlined" size="small" />
                            )}
                        </Box>
                    </Box>
                </Box>

                <Card>
                    <CardContent>
                        <form onSubmit={handleSubmit}>
                            {/* Basic Information */}
                            <Box mb={3}>
                                <Typography variant="h6" display="flex" alignItems="center" mb={2}>
                                    <Person sx={{ mr: 1 }} />
                                    Basic Information
                                </Typography>

                                <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={2}>
                                    <TextField fullWidth label="Username" value={formData.username} disabled />
                                    <TextField
                                        fullWidth
                                        label="First Name"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                    />
                                </Box>

                                <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={2} mt={2}>
                                    <TextField
                                        fullWidth
                                        label="Email"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                    />
                                    <TextField
                                        fullWidth
                                        label="Phone"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                    />
                                </Box>

                                <Box mt={2}>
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
                                </Box>
                            </Box>

                            {/* Academic Information */}
                            <Box mb={3}>
                                <Typography variant="h6" display="flex" alignItems="center" mb={2}>
                                    <School sx={{ mr: 1 }} />
                                    Academic Information
                                </Typography>

                                <Box display="flex" flexDirection={{ xs: 'column', md: 'row' }} gap={2}>
                                    <TextField
                                        fullWidth
                                        label="Student ID"
                                        name="studentId"
                                        value={formData.studentId}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                    />
                                    <TextField
                                        fullWidth
                                        label="Course/Major"
                                        name="course"
                                        value={formData.course}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                    />
                                </Box>

                                <Box mt={2} maxWidth={{ xs: '100%', md: '50%' }}>
                                    <TextField
                                        fullWidth
                                        label="Year"
                                        name="year"
                                        type="number"
                                        value={formData.year}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                        inputProps={{ min: 1, max: 6 }}
                                    />
                                </Box>
                            </Box>

                            {/* Security Settings */}
                            <Box mb={3}>
                                <Typography variant="h6" mb={2}>
                                    Security Settings
                                </Typography>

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
                                        <Button variant="outlined" onClick={() => setIsEditing(false)}>
                                            Cancel
                                        </Button>
                                    </>
                                ) : (
                                    <Button variant="contained" color="primary" onClick={() => setIsEditing(true)}>
                                        Edit Profile
                                    </Button>
                                )}
                            </Box>
                        </form>
                    </CardContent>
                </Card>
            </Box>
        </RoleBasedAccess>
    );
}
