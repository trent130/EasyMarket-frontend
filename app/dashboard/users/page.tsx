"use client";

import { Box } from '@mui/material';
import { AdminOnly } from '@/components/RoleGuard';
import { ErrorState } from '@/components/ui/error-state';
import { useUserManagement } from './_hooks/useUserManagement';
import { UserFiltersCard } from './_components/UserFiltersCard';
import { UsersTableCard } from './_components/UsersTableCard';
import { EditRoleDialog } from './_components/EditRoleDialog';
import { AddUserDialog } from './_components/AddUserDialog';

export default function UserManagement() {
  const users = useUserManagement();

  return (
    <AdminOnly>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-[-0.01em] md:text-3xl">User Management</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage user accounts, roles, and permissions
            </p>
          </div>
        </div>

        {users.error && (
          <ErrorState
            title="User management error"
            message={users.error}
            onRetry={() => void users.fetchUsers()}
          />
        )}

        {/* Filters */}
        <UserFiltersCard users={users} />

        {/* Users Table */}
        <UsersTableCard users={users} />

        {/* Edit User Dialog */}
        <EditRoleDialog users={users} />

        {/* Add User Dialog */}
        <AddUserDialog users={users} />
      </Box>
    </AdminOnly>
  );
}
