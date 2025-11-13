import { z } from 'zod'
import { hashPassword } from '#auth-utils/server'
import prisma from '~/server/utils/prisma'

const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  name: z.string().min(1, 'El nombre es requerido')
})

export default defineEventHandler(async (event) => {
  try {
    const body = await readValidatedBody(event, registerSchema.parse)

    // Verificar si el usuario ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email }
    })

    if (existingUser) {
      throw createError({
        statusCode: 400,
        message: 'El email ya está registrado'
      })
    }

    // Hashear la contraseña
    const hashedPassword = await hashPassword(body.password)

    // Crear el usuario
    const user = await prisma.user.create({
      data: {
        email: body.email,
        password: hashedPassword,
        name: body.name
      }
    })

    // Establecer la sesión
    await setUserSession(event, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      },
      loggedInAt: Date.now()
    })

    return {
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      }
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw createError({
        statusCode: 400,
        message: error.errors[0].message
      })
    }
    throw error
  }
})
