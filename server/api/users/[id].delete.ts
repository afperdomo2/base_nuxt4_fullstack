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

    // Verificar si el usuario existe
    const existingUser = await prisma.user.findUnique({
      where: { id: parseInt(id) },
    });

    if (!existingUser) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Usuario no encontrado',
      });
    }

    // Eliminar usuario
    await prisma.user.delete({
      where: { id: parseInt(id) },
    });

    return {
      success: true,
      message: 'Usuario eliminado exitosamente',
    };
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    const err = error as { statusCode?: number; statusMessage?: string };
    throw createError({
      statusCode: err.statusCode || 500,
      statusMessage: err.statusMessage || 'Error interno del servidor',
    });
  }
});
