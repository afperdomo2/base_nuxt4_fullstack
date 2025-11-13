export interface User {
  id: string
  email: string
  name: string | null
  isActive: boolean
  roles: string[]
  createdAt?: string
  updatedAt?: string
}

declare module '#auth-utils' {
  interface User {
    id: string
    email: string
    name: string | null
    isActive: boolean
    roles: string[]
    createdAt?: string
    updatedAt?: string
  }

  interface UserSession {
    loggedInAt: number
  }
}

export {}
