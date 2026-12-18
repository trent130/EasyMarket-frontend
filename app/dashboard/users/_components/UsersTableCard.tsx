import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Pagination,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {
  Block,
  CheckCircle,
  Edit,
  PersonAdd,
} from '@mui/icons-material';
import { Users } from 'lucide-react';
import { LoadingState } from '@/components/LoadingState';
import { EmptyState } from '@/components/ui/empty-state';
import { getRoleColor, getStatusColor } from '../_lib/users';
import type { UserManagementState } from '../_hooks/useUserManagement';

interface UsersTableCardProps {
  users: UserManagementState;
}

export function UsersTableCard({ users }: UsersTableCardProps) {
  const {
    users: userList,
    loading,
    error,
    totalUsers,
    currentPage,
    totalPages,
    setAddDialogOpen,
    setSelectedUser,
    setNewRole,
    setEditDialogOpen,
    handleStatusChange,
    handlePageChange,
  } = users;

  return (
    <Card className="card-surface">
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
              {userList && Array.isArray(userList) && userList.length > 0 ? userList.map((user) => (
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
  );
}
