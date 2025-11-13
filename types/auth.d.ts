declare module '#auth-utils' {
  interface User {
    id: number
    email: string
    name: string | null
    createdAt?: string
    updatedAt?: string
  }

  interface UserSession {
    loggedInAt: number
  }
}

export {}
