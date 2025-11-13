/**
 * Servicio de autenticación
 * Maneja todas las peticiones relacionadas con auth
 */

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  user?: {
    id: number;
    email: string;
    name: string | null;
    createdAt?: string;
    updatedAt?: string;
  };
  message?: string;
}

/**
 * Iniciar sesión
 */
export async function login(credentials: LoginCredentials): Promise<AuthResponse> {
  return await $fetch('/api/auth/login', {
    method: 'POST',
    body: credentials,
  });
}

/**
 * Registrar nuevo usuario
 */
export async function register(data: RegisterData): Promise<AuthResponse> {
  return await $fetch('/api/auth/register', {
    method: 'POST',
    body: data,
  });
}

/**
 * Cerrar sesión
 */
export async function logout(): Promise<void> {
  await $fetch('/api/auth/logout', {
    method: 'POST',
  });
}
