import { z } from 'zod'
import prisma from '../../utils/prisma'

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida')
})

export default defineEventHandler(async (event) => {
  try {
    const body = await readValidatedBody(event, loginSchema.parse)

    // Buscar el usuario
    const user = await prisma.user.findUnique({
      where: { email: body.email }
    })

    if (!user) {
      throw createError({
        statusCode: 401,
        message: 'Credenciales inválidas'
      })
    }

    // Verificar la contraseña
    const isPasswordValid = await verifyPassword(user.password, body.password)

    if (!isPasswordValid) {
      throw createError({
        statusCode: 401,
        message: 'Credenciales inválidas'
      })
    }

    // Verificar si el usuario está activo
    if (!user.isActive) {
      throw createError({
        statusCode: 403,
        message: 'Usuario inactivo. Contacta al administrador.'
      })
    }

    // Establecer la sesión
    await setUserSession(event, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isActive: user.isActive,
        roles: user.roles,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString()
      },
      loggedInAt: Date.now()
    })

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isActive: user.isActive,
        roles: user.roles,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString()
      }
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw createError({
        statusCode: 400,
        message: error.issues[0].message
      })
    }
    throw error
  }
})
