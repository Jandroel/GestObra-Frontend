export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'LOCKED';
export type RoleName = 'ADMIN' | 'MANAGER' | 'SUPERVISOR' | 'WAREHOUSE_MANAGER' | 'CLIENT';
export type PermissionAction = 'READ' | 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT' | 'MANAGE';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: User;
}

export interface CurrentUser {
  id: string;
  fullName: string;
  email: string;
  roles: RoleName[];
  permissions: string[];
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone?: string | null;
  status: UserStatus;
  roles: RoleName[];
  permissions: string[];
  lastLoginAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserCreateRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string | null;
  roleIds: string[];
}

export interface UserUpdateRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
}

export interface UserStatusUpdateRequest {
  status: UserStatus;
}

export interface UserRolesUpdateRequest {
  roleIds: string[];
}

export interface Role {
  id: string;
  name: RoleName;
  description: string;
  permissions: Permission[];
  createdAt: string;
  updatedAt: string;
}

export interface Permission {
  id: string;
  code: string;
  module: string;
  action: PermissionAction;
  description: string;
}

export interface ApiResponse<T> {
  timestamp: string;
  status: number;
  message: string;
  data: T;
  traceId: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  sort: string;
}

export interface ValidationError {
  field: string;
  message: string;
  rejectedValue: unknown;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  traceId: string;
  validationErrors: ValidationError[];
}
