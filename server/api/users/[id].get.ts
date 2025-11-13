import prisma from '../../utils/prisma';

export default defineEventHandler(async (event) => {
  try {
    const id = getRouterParam(event, 'id');

    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'ID de usuario requerido',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id },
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

    if (!user) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Usuario no encontrado',
      });
    }

    return {
      success: true,
      data: user,
    };
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    throw createError({
      statusCode: 500,
      statusMessage: 'Error interno del servidor',
    });
  }
});
