import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from '@mui/material';
import type { UserRole } from '../_lib/users';
import type { UserManagementState } from '../_hooks/useUserManagement';

interface EditRoleDialogProps {
  users: UserManagementState;
}

export function EditRoleDialog({ users }: EditRoleDialogProps) {
  const {
    editDialogOpen,
    setEditDialogOpen,
    selectedUser,
    newRole,
    setNewRole,
    handleRoleChange,
  } = users;

  return (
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
  );
}
