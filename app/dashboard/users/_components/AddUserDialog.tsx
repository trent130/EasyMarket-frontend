import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import type { UserRole } from '../_lib/users';
import type { UserManagementState } from '../_hooks/useUserManagement';

interface AddUserDialogProps {
  users: UserManagementState;
}

export function AddUserDialog({ users }: AddUserDialogProps) {
  const {
    addDialogOpen,
    setAddDialogOpen,
    newUser,
    setNewUser,
    creatingUser,
    handleCreateUser,
  } = users;

  return (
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
  );
}
