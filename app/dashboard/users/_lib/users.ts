import type { AdminUser } from '@/types/admin';

export type UserManagementUser = AdminUser;
export type UserRole = 'admin' | 'student' | 'customer';

export interface UserFilters {
  user_type?: 'admin' | 'student' | 'customer' | '';
  status?: 'active' | 'inactive' | '';
  search?: string;
  page?: number;
}

export const emptyNewUser = {
  username: '',
  email: '',
  first_name: '',
  last_name: '',
  user_type: '' as UserRole | '',
  password: ''
};

export const getRoleColor = (role: string) => {
  switch (role) {
    case 'admin': return 'error';
    case 'student': return 'primary';
    case 'customer': return 'success';
    default: return 'default';
  }
};

export const getStatusColor = (status: string) => {
  switch (status) {
    case 'active': return 'success';
    case 'inactive': return 'warning';
    case 'banned': return 'error';
    default: return 'default';
  }
};
