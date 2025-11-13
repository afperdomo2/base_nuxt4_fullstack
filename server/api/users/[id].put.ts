import prisma from '../../utils/prisma'
import bcrypt from 'bcrypt'

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id');
    const body = await readBody(event);
    const { email, password, name, isActive, roles } = body;

    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'ID de usuario requerido',
      });
    }

    // Verificar si el usuario existe
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Usuario no encontrado',
      });
    }

    // Preparar datos de actualización
    const updateData: {
      email?: string;
      name?: string | null;
      password?: string;
      isActive?: boolean;
      roles?: string[];
    } = {};
    if (email !== undefined) updateData.email = email;
    if (name !== undefined) updateData.name = name;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (roles !== undefined) updateData.roles = roles;
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    // Verificar si el email ya existe (si se está cambiando)
    if (email && email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email },
      });
      if (emailExists) {
        throw createError({
          statusCode: 409,
          statusMessage: 'El email ya está en uso',
        });
      }
    }

    // Actualizar usuario
    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        roles: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      success: true,
      data: user,
      message: 'Usuario actualizado exitosamente',
    };
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    const err = error as { statusCode?: number; statusMessage?: string };
    throw createError({
      statusCode: err.statusCode || 500,
      statusMessage: err.statusMessage || 'Error interno del servidor',
    });
  }
});
