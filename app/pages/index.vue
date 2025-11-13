<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
});

const { user, clear } = useUserSession();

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

const menuItems = [
  {
    label: 'Inicio',
    icon: 'i-heroicons-home',
    to: '/',
  },
  {
    label: 'Perfil',
    icon: 'i-heroicons-user',
    to: '/profile',
  },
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

            <nav class="hidden md:flex space-x-6">
              <NuxtLink
                v-for="item in menuItems"
                :key="item.label"
                :to="item.to"
                class="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                :class="{ 'bg-gray-100 dark:bg-gray-700': $route.path === item.to }"
              >
                <UIcon :name="item.icon" class="inline mr-2" />
                {{ item.label }}
              </NuxtLink>
            </nav>
          </div>

          <div class="flex items-center space-x-2 md:space-x-4">
            <div class="hidden sm:block text-sm">
              <p class="font-medium">{{ user?.name }}</p>
              <p class="text-gray-500 dark:text-gray-400 text-xs">
                {{ user?.email }}
              </p>
            </div>

            <UButton
              color="error"
              variant="soft"
              icon="i-heroicons-arrow-right-on-rectangle"
              :loading="loading"
              @click="handleLogout"
              size="sm"
              class="md:size-default"
            >
              <span class="hidden md:inline">Cerrar Sesión</span>
            </UButton>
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
