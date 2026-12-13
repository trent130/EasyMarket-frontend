"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  Pagination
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
import { Users } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { adminApi } from '@/services/api/admin';
import { AdminUser } from '@/types/admin';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

type UserManagementUser = AdminUser;
type UserRole = 'admin' | 'student' | 'customer';

interface UserFilters {
  user_type?: 'admin' | 'student' | 'customer' | '';
  status?: 'active' | 'inactive' | '';
  search?: string;
  page?: number;
}

const emptyNewUser = {
  username: '',
  email: '',
  first_name: '',
  last_name: '',
  user_type: '' as UserRole | '',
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
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput, 350);
  // Incremented per request so a slow response for old filters cannot
  // overwrite the results of a newer one.
  const requestIdRef = useRef(0);

  useEffect(() => {
    setFilters((prev) =>
      (prev.search ?? '') === debouncedSearch
        ? prev
        : { ...prev, search: debouncedSearch, page: 1 }
    );
  }, [debouncedSearch]);

  const fetchUsers = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    try {
      setLoading(true);
      setError(null);
      // The backend reads is_active today and status once the filters stream lands;
      // send both so the filter works against either contract.
      const apiFilters = {
        ...filters,
        status: filters.status === '' ? undefined : filters.status,
        is_active: filters.status === 'active'
          ? true
          : filters.status === 'inactive'
            ? false
            : undefined,
      };
      const response = await adminApi.getUsers(apiFilters);
      if (requestId !== requestIdRef.current) return;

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
      if (requestId !== requestIdRef.current) return;
      console.error('Failed to fetch users:', err);
      setUsers([]);
      setTotalUsers(0);
      setCurrentPage(1);
      setTotalPages(1);
      setError('Users could not be loaded. Check your connection and try again.');
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [filters]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId: string, role: UserRole) => {
    try {
      setError(null);
      await adminApi.updateUserRole(userId, role);
      setEditDialogOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      console.error('Failed to update user role:', err);
      setError('Failed to update the user role. Please try again.');
    }
  };

  const handleCreateUser = async () => {
    if (!newUser.user_type) {
      setError('Please choose a role for the new user.');
      return;
    }
    try {
      setCreatingUser(true);
      setError(null);
      await adminApi.createUser({ ...newUser, user_type: newUser.user_type });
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

  const handleStatusChange = async (userId: string, action: 'suspend' | 'activate') => {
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
          <Typography variant="h6" component="h2" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', mt: 1 }}>
            <People sx={{ mr: 1 }} />
            User Management
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Manage user accounts, roles, and permissions
          </Typography>
        </Box>

        {error && (
          <ErrorState
            title="User management error"
            message={error}
            onRetry={() => void fetchUsers()}
          />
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
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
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
                    <MenuItem value="active">Active</MenuItem>
                    <MenuItem value="inactive">Inactive</MenuItem>
                  </Select>
                </FormControl>
              </Box>

              <Box>
                <Button
                  variant="outlined"
                  startIcon={<FilterList />}
                  onClick={() => {
                    setSearchInput('');
                    setFilters({ user_type: '', status: '', search: '', page: 1 });
                  }}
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
                  {users && Array.isArray(users) && users.length > 0 ? users.map((user) => (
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
                      <TableCell colSpan={6} sx={{ p: 0 }}>
                        {loading ? (
                          <div className="p-4">
                            <LoadingState variant="skeleton" count={4} aria-label="Loading users" />
                          </div>
                        ) : error ? null : (
                          <EmptyState
                            icon={Users}
                            title="No users found"
                            description="Try adjusting your search or filters."
                          />
                        )}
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
              <FormControl fullWidth required>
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
                required
                fullWidth
                helperText="Required by the backend when creating a user."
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
              disabled={creatingUser || !newUser.username || !newUser.email || !newUser.password || !newUser.user_type}
            >
              {creatingUser ? 'Creating...' : 'Create User'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </AdminOnly>
  );
}
