'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { adminApi } from '@/services/api/admin';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import {
  emptyNewUser,
  type UserFilters,
  type UserManagementUser,
  type UserRole,
} from '../_lib/users';

export type UserManagementState = ReturnType<typeof useUserManagement>;

export function useUserManagement() {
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

  return {
    users,
    loading,
    totalUsers,
    currentPage,
    totalPages,
    filters,
    selectedUser,
    setSelectedUser,
    editDialogOpen,
    setEditDialogOpen,
    newRole,
    setNewRole,
    addDialogOpen,
    setAddDialogOpen,
    newUser,
    setNewUser,
    creatingUser,
    error,
    searchInput,
    setSearchInput,
    setFilters,
    fetchUsers,
    handleRoleChange,
    handleCreateUser,
    handleStatusChange,
    handleFilterChange,
    handlePageChange,
  };
}
