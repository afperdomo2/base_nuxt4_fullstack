/**
 * Servicio de usuarios
 * Maneja todas las peticiones relacionadas con usuarios
 */

export interface User {
  id: number;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserData {
  email: string;
  password: string;
  name?: string;
}

export interface UpdateUserData {
  email?: string;
  password?: string;
  name?: string | null;
}

export interface UsersResponse {
  success: boolean;
  data: User[];
}

export interface UserResponse {
  success: boolean;
  data?: User;
  message?: string;
}

/**
 * Obtener todos los usuarios
 */
export async function getUsers(): Promise<UsersResponse> {
  return await $fetch('/api/users', {
    method: 'GET',
  });
}

/**
 * Obtener un usuario por ID
 */
export async function getUserById(id: number): Promise<UserResponse> {
  return await $fetch(`/api/users/${id}`, {
    method: 'GET',
  });
}

/**
 * Crear un nuevo usuario
 */
export async function createUser(data: CreateUserData): Promise<UserResponse> {
  return await $fetch('/api/users', {
    method: 'POST',
    body: data,
  });
}

/**
 * Actualizar un usuario
 */
export async function updateUser(id: number, data: UpdateUserData): Promise<UserResponse> {
  return await $fetch(`/api/users/${id}`, {
    method: 'PUT',
    body: data,
  });
}

/**
 * Eliminar un usuario
 */
export async function deleteUser(id: number): Promise<UserResponse> {
  return await $fetch(`/api/users/${id}`, {
    method: 'DELETE',
  });
}
