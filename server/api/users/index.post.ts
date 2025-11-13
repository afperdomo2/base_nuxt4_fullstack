import prisma from '../../utils/prisma'
import bcrypt from 'bcrypt'

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const { email, password, name, isActive, roles } = body

    // Validaciones básicas
    if (!email || !password) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Email y contraseña son requeridos',
      })
    }

    // Verificar si el usuario ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      throw createError({
        statusCode: 409,
        statusMessage: 'El usuario ya existe',
      })
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10)

    // Crear usuario
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null,
        isActive: isActive !== undefined ? isActive : true,
        roles: roles || ['user'],
      },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        roles: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return {
      success: true,
      data: user,
      message: 'Usuario creado exitosamente',
    }
  } catch (error) {
    console.error('Error al crear usuario:', error)
    const err = error as { statusCode?: number; statusMessage?: string }
    throw createError({
      statusCode: err.statusCode || 500,
      statusMessage: err.statusMessage || 'Error interno del servidor',
    })
  }
})