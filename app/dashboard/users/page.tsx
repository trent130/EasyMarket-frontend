"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { AdminOnly } from '@/components/RoleGuard';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Pagination,
  Alert
} from '@mui/material';
import {
  People,
  Edit,
  Block,
  CheckCircle,
  Search,
  FilterList,
  PersonAdd
} from '@mui/icons-material';
import { adminApi } from '@/services/api/admin';
import apiClient from '@/services/api-client';
import { AdminUser } from '@/types/admin';

type UserManagementUser = AdminUser;
type UserRole = 'admin' | 'student' | 'customer';

interface UserFilters {
  user_type?: 'admin' | 'student' | 'customer' | '';
  status?: 'active' | 'inactive' | 'pending' | 'all' | '';
  search?: string;
  page?: number;
}

const emptyNewUser = {
  username: '',
  email: '',
  first_name: '',
  last_name: '',
  user_type: 'student' as UserRole,
  password: ''
};

export default function UserManagement() {
  const [users, setUsers] = useState<UserManagementUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalUsers, setTotalUsers] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState<UserFilters>({
    user_type: '',
    status: '',
    search: '',
    page: 1
  });
  const [selectedUser, setSelectedUser] = useState<UserManagementUser | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [newRole, setNewRole] = useState<UserRole>('student');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newUser, setNewUser] = useState(emptyNewUser);
  const [creatingUser, setCreatingUser] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const apiFilters = {
        ...filters,
        status: filters.status === '' ? undefined : filters.status as 'active' | 'inactive' | 'pending' | 'all'
      };
      const response = await adminApi.getUsers(
        apiFilters as Parameters<typeof adminApi.getUsers>[0]
      );

      // Handle different response structures
      const usersData = response?.results || [];
      const total = response?.total || 0;
      const page = response?.page || 1;
      const totalPages = response?.total_pages || 1;

      setUsers(Array.isArray(usersData) ? usersData : []);
      setTotalUsers(total);
      setCurrentPage(page);
      setTotalPages(totalPages);
    } catch (err) {
      console.error('Failed to fetch users:', err);
      setUsers([]);
      setTotalUsers(0);
      setCurrentPage(1);
      setTotalPages(1);
      setError('Users could not be loaded. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId: number, role: UserRole) => {
    try {
      setError(null);
      // adminApi has no role-update method yet; this is the backend contract.
      await apiClient.patch(`/admin/users/${userId}/`, { user_type: role });
      setEditDialogOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      console.error('Failed to update user role:', err);
      setError('Failed to update the user role. Please try again.');
    }
  };

  const handleCreateUser = async () => {
    try {
      setCreatingUser(true);
      setError(null);
      const { password, ...rest } = newUser;
      // adminApi has no create-user method yet; this is the backend contract.
      await apiClient.post('/admin/users/', {
        ...rest,
        ...(password ? { password } : {})
      });
      setAddDialogOpen(false);
      setNewUser(emptyNewUser);
      fetchUsers();
    } catch (err) {
      console.error('Failed to create user:', err);
      setError('Failed to create the user. Check the fields and try again.');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleStatusChange = async (userId: number, action: 'suspend' | 'activate') => {
    try {
      if (action === 'suspend') {
        await adminApi.suspendUser(userId, 'Admin action');
      } else {
        await adminApi.activateUser(userId);
      }
      fetchUsers();
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };

  const handleFilterChange = (key: keyof UserFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'error';
      case 'student': return 'primary';
      case 'customer': return 'success';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'warning';
      case 'banned': return 'error';
      default: return 'default';
    }
  };

  return (
    <AdminOnly>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Box className="card-surface" sx={{ p: 3 }}>
          <Typography variant="overline" color="text.secondary">
            Admin
          </Typography>
          <Typography variant="h4" component="h2" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', mt: 1 }}>
            <People sx={{ mr: 1 }} />
            User Management
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Manage user accounts, roles, and permissions
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Card className="card-surface" sx={{ mb: 0 }}>
          <CardContent>
            <Box
              display="flex"
              flexDirection={{ xs: 'column', md: 'row' }}
              alignItems="center"
              gap={2}
              flexWrap="wrap"
            >
              <Box flex={1} minWidth={{ xs: '100%', md: '25%' }}>
                <TextField
                  fullWidth
                  placeholder="Search users..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  InputProps={{
                    startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
                  }}
                />
              </Box>

              <Box flex={1} minWidth={{ xs: '100%', md: '15%' }}>
                <FormControl fullWidth>
                  <InputLabel>Role</InputLabel>
                  <Select
                    value={filters.user_type}
                    onChange={(e) => handleFilterChange('user_type', e.target.value)}
                  >
                    <MenuItem value="">All Roles</MenuItem>
                    <MenuItem value="admin">Admin</MenuItem>
                    <MenuItem value="customer">Customer</MenuItem>
                    <MenuItem value="student">Student</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box flex={1} minWidth={{ xs: '100%', md: '15%' }}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={filters.status}
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                  >
                    <MenuItem value="">All Status</MenuItem>
                    <MenuItem value="all">All</MenuItem>
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                    <MenuItem value="pending">Pending</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <Button
                  variant="outlined"
                  startIcon={<FilterList />}
                  onClick={() => setFilters({ user_type: '', status: '', search: '', page: 1 })}
                >
                  Clear Filters
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h6">Users ({totalUsers})</Typography>
              <Button
                variant="contained"
                startIcon={<PersonAdd />}
                onClick={() => setAddDialogOpen(true)}
              >
                Add User
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>User</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Role</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Joined</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users && Array.isArray(users) ? users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <Box display="flex" alignItems="center">
                          <Box
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: '50%',
                              backgroundColor: 'primary.light',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              mr: 1.5
                            }}
                          >
                            {user.username?.charAt(0).toUpperCase() || 'U'}
                          </Box>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              {user.username}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {user.full_name}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Chip
                          label={user.user_type || 'customer'}
                          color={getRoleColor(user.user_type || 'customer')}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={user.is_active ? 'Active' : 'Inactive'}
                          color={getStatusColor(user.is_active ? 'active' : 'inactive')}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        {user.date_joined
                          ? new Date(user.date_joined).toLocaleDateString()
                          : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Box display="flex" gap={0.5}>
                          <IconButton
                            size="small"
                            aria-label={`Edit ${user.username}`}
                            onClick={() => {
                              setSelectedUser(user);
                              const role = user.user_type;
                              setNewRole(role === 'admin' || role === 'customer' || role === 'student' ? role : 'student');
                              setEditDialogOpen(true);
                            }}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                          {user.is_active ? (
                            <IconButton
                              size="small"
                              aria-label={`Suspend ${user.username}`}
                              onClick={() => handleStatusChange(user.id, 'suspend')}
                              color="error"
                            >
                              <Block fontSize="small" />
                            </IconButton>
                          ) : (
                            <IconButton
                              size="small"
                              aria-label={`Activate ${user.username}`}
                              onClick={() => handleStatusChange(user.id, 'activate')}
                              color="success"
                            >
                              <CheckCircle fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={6} sx={{ textAlign: 'center', py: 4 }}>
                        <Typography variant="body2" color="text.secondary">
                          {loading ? 'Loading users...' : 'No users found'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Pagination */}
            <Box display="flex" justifyContent="center" mt={3}>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={handlePageChange}
                color="primary"
              />
            </Box>
          </CardContent>
        </Card>

        {/* Edit User Dialog */}
        <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)}>
          <DialogTitle>Edit User Role</DialogTitle>
          <DialogContent>
            <Typography variant="body2" mb={2}>
              Change role for: {selectedUser?.username}
            </Typography>
            <FormControl fullWidth>
              <InputLabel>Role</InputLabel>
              <Select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
              >
                <MenuItem value="student">Student</MenuItem>
                <MenuItem value="customer">Customer</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={() => selectedUser && handleRoleChange(selectedUser.id, newRole)}
              variant="contained"
            >
              Update Role
            </Button>
          </DialogActions>
        </Dialog>

        {/* Add User Dialog */}
        <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle>Add User</DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
              <TextField
                label="Username"
                required
                fullWidth
                value={newUser.username}
                onChange={(e) => setNewUser(prev => ({ ...prev, username: e.target.value }))}
              />
              <TextField
                label="Email"
                type="email"
                required
                fullWidth
                value={newUser.email}
                onChange={(e) => setNewUser(prev => ({ ...prev, email: e.target.value }))}
              />
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="First name"
                  fullWidth
                  value={newUser.first_name}
                  onChange={(e) => setNewUser(prev => ({ ...prev, first_name: e.target.value }))}
                />
                <TextField
                  label="Last name"
                  fullWidth
                  value={newUser.last_name}
                  onChange={(e) => setNewUser(prev => ({ ...prev, last_name: e.target.value }))}
                />
              </Box>
              <FormControl fullWidth>
                <InputLabel>Role</InputLabel>
                <Select
                  value={newUser.user_type}
                  label="Role"
                  onChange={(e) => setNewUser(prev => ({ ...prev, user_type: e.target.value as UserRole }))}
                >
                  <MenuItem value="student">Student</MenuItem>
                  <MenuItem value="customer">Customer</MenuItem>
                  <MenuItem value="admin">Admin</MenuItem>
                </Select>
              </FormControl>
              <TextField
                label="Password"
                type="password"
                fullWidth
                helperText="Optional. Leave blank to let the backend decide."
                value={newUser.password}
                onChange={(e) => setNewUser(prev => ({ ...prev, password: e.target.value }))}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleCreateUser}
              variant="contained"
              disabled={creatingUser || !newUser.username || !newUser.email}
            >
              {creatingUser ? 'Creating...' : 'Create User'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminOnly>
  );
}
