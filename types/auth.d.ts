declare module '#auth-utils' {
  interface User {
    id: string;
    email: string;
    name: string | null;
    isActive: boolean;
    roles: string[];
    createdAt?: string;
    updatedAt?: string;
  }

  interface UserSession {
    loggedInAt: number;
  }
}

// Re-exportar el tipo User para uso en otros archivos
export type { User } from '#auth-utils';
