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
                        firstName: user.firstName || '',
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
                toast({
                    description: 'Two-factor authentication disabled.'
                });
            } else {
                await twoFactorApi.enable();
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
                {/* Student Header */}
                <div className="flex items-center mb-6">
                    <Avatar className="w-16 h-16 mr-4 bg-blue-100 text-blue-700">
                        <School />
                    </Avatar>
                    <div>
                        <Typography variant="h4" gutterBottom>
                            Student Profile
                        </Typography>
                        <div className="flex items-center space-x-2">
                            <Chip
                                icon={<School />}
                                label="Student"
                                color="primary"
                                size="small"
                            />
                            {formData.studentId && (
                                <Chip
                                    label={`ID: ${formData.studentId}`}
                                    variant="outlined"
                                    size="small"
                                />
                            )}
                        </div>
                    </div>
                </div>

                <Card>
                    <CardContent>
                        <form onSubmit={handleSubmit}>
                            <Grid container spacing={3}>
                                {/* Basic Information */}
                                <Grid item xs={12}>
                                    <Typography variant="h6" className="flex items-center mb-4">
                                        <Person className="mr-2" />
                                        Basic Information
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Username"
                                        value={formData.username}
                                        disabled
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="First Name"
                                        name="firstName"
                                        value={formData.firstName}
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

                            {/* Student Academic Information */}
                            <Grid item xs={12}>
                                    <Typography variant="h6" className="flex items-center mb-4 mt-4">
                                        <School className="mr-2" />
                                        Academic Information
                                    </Typography>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Student ID"
                                        name="studentId"
                                        value={formData.studentId}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField
                                        fullWidth
                                        label="Course/Major"
                                        name="course"
                                        value={formData.course}
                                        onChange={handleInputChange}
                                        disabled={!isEditing}
                                    />
                                </Grid>
                                <Grid item xs={12} md={6}>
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
                                </Grid>

                                {/* Security Settings */}
                                <Grid item xs={12}>
                                    <Typography variant="h6" className="flex items-center mb-4 mt-4">
                                        Security Settings
                                    </Typography>
                                </Grid>

                                <Grid item xs={12}>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={user?.requires2FA || false}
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
        </RoleBasedAccess>
    );
}