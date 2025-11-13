<script setup lang="ts">
import type { User } from '#auth-utils';
import type { DropdownMenuItem } from '@nuxt/ui';

definePageMeta({
  middleware: 'auth',
});

const { user, clear } = useUserSession() as {
  user: User | null;
  clear: () => Promise<void>;
};

const loading = ref(false);

async function handleLogout() {
  loading.value = true;

  try {
    await $fetch('/api/auth/logout', {
      method: 'POST',
    });

    await clear();
    await navigateTo('/login');
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  } finally {
    loading.value = false;
  }
}

const menuItems: DropdownMenuItem[][] = [
  [
    {
      label: 'Usuarios',
      icon: 'i-heroicons-users',
      to: '/users',
    },
  ],
];

const userMenuItems: DropdownMenuItem[][] = [
  [
    {
      label: 'Perfil',
      icon: 'i-heroicons-user',
      to: '/profile',
    },
  ],
  [
    {
      label: 'Cerrar Sesión',
      icon: 'i-heroicons-arrow-right-on-rectangle',
      onSelect: handleLogout,
    },
  ],
];
</script>

<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
    <!-- Navbar -->
    <nav class="bg-white dark:bg-gray-800 shadow">
      <UContainer class="py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4 md:space-x-8">
            <h1 class="text-lg md:text-xl font-bold">Mi App</h1>

            <!-- Botón de Inicio -->
            <NuxtLink to="/">
              <UButton
                color="neutral"
                variant="ghost"
                class="flex items-center space-x-2 px-3 py-2"
                :class="{ 'bg-gray-100 dark:bg-gray-700': $route.path === '/' }"
              >
                <UIcon name="i-heroicons-home" class="text-sm" />
                <span class="text-sm font-medium">Inicio</span>
              </UButton>
            </NuxtLink>

            <!-- Menú desplegable principal -->
            <UDropdownMenu :items="menuItems" class="hidden md:block">
              <UButton
                color="neutral"
                variant="ghost"
                class="flex items-center space-x-2 px-3 py-2"
              >
                <UIcon name="i-heroicons-bars-3" class="text-sm" />
                <span class="text-sm font-medium">Configuraciones</span>
                <UIcon name="i-heroicons-chevron-down" class="text-xs" />
              </UButton>
            </UDropdownMenu>

            <!-- Navegación móvil -->
            <UDropdownMenu :items="menuItems" class="md:hidden">
              <UButton color="neutral" variant="ghost" class="p-2">
                <UIcon name="i-heroicons-bars-3" class="text-sm" />
              </UButton>
            </UDropdownMenu>
          </div>

          <div class="flex items-center space-x-2 md:space-x-4">
            <!-- Menú desplegable del usuario -->
            <UDropdownMenu :items="userMenuItems">
              <UButton
                color="neutral"
                variant="ghost"
                class="flex items-center space-x-2 px-3 py-2"
              >
                <!-- Avatar o ícono de usuario -->
                <div
                  class="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center"
                >
                  <UIcon name="i-heroicons-user" class="text-white text-sm" />
                </div>
                <!-- Nombre del usuario (solo en desktop) -->
                <span class="hidden md:block text-sm font-medium">
                  {{ user?.name || 'Usuario' }}
                </span>
                <!-- Ícono de flecha -->
                <UIcon
                  name="i-heroicons-chevron-down"
                  class="text-gray-500 text-xs"
                />
              </UButton>
            </UDropdownMenu>
          </div>
        </div>
      </UContainer>
    </nav>

    <!-- Main Content -->
    <UContainer class="py-8">
      <UCard>
        <template #header>
          <h2 class="text-2xl font-bold">Bienvenido, {{ user?.name }}! 👋</h2>
        </template>

        <div class="space-y-4">
          <p class="text-gray-600 dark:text-gray-400">
            Has iniciado sesión exitosamente en tu aplicación Nuxt con
            autenticación completa.
          </p>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <UCard>
              <div class="flex items-center space-x-3">
                <UIcon
                  name="i-heroicons-check-circle"
                  class="text-green-500 text-2xl"
                />
                <div>
                  <p class="font-semibold">Autenticación</p>
                  <p class="text-sm text-gray-500">Sistema completo</p>
                </div>
              </div>
            </UCard>

            <UCard>
              <div class="flex items-center space-x-3">
                <UIcon
                  name="i-heroicons-shield-check"
                  class="text-blue-500 text-2xl"
                />
                <div>
                  <p class="font-semibold">Base de Datos</p>
                  <p class="text-sm text-gray-500">PostgreSQL + Prisma</p>
                </div>
              </div>
            </UCard>

            <UCard>
              <div class="flex items-center space-x-3">
                <UIcon
                  name="i-heroicons-sparkles"
                  class="text-purple-500 text-2xl"
                />
                <div>
                  <p class="font-semibold">UI Framework</p>
                  <p class="text-sm text-gray-500">@nuxt/ui</p>
                </div>
              </div>
            </UCard>
          </div>

          <div class="mt-6 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <h3 class="font-semibold mb-2">Información de tu sesión:</h3>
            <ul class="text-sm space-y-1 text-gray-600 dark:text-gray-400">
              <li><strong>ID:</strong> {{ user?.id }}</li>
              <li><strong>Nombre:</strong> {{ user?.name }}</li>
              <li><strong>Email:</strong> {{ user?.email }}</li>
            </ul>
          </div>
        </div>
      </UCard>
    </UContainer>
  </div>
</template>
