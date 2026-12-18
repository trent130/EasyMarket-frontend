import {
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';
import { FilterList, Search } from '@mui/icons-material';
import type { UserManagementState } from '../_hooks/useUserManagement';

interface UserFiltersCardProps {
  users: UserManagementState;
}

export function UserFiltersCard({ users }: UserFiltersCardProps) {
  const {
    filters,
    searchInput,
    setSearchInput,
    setFilters,
    handleFilterChange,
  } = users;

  return (
    <Card className="rounded-2xl border border-border bg-card shadow-none" sx={{ mb: 0 }}>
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
  );
}
