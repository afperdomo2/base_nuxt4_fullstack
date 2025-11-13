<script setup lang="ts">
import { logout as logoutService } from '~/services/auth.service';

const { loggedIn, user, clear } = useUserSession();

async function logout() {
  await logoutService();
  clear();
  await navigateTo('/login');
}

const navigationItems = computed(() => [
  {
    label: 'Inicio',
    icon: 'i-heroicons-home',
    to: '/',
  },
  {
    label: 'Usuarios',
    icon: 'i-heroicons-users',
    to: '/users',
  },
  {
    label: 'Mi Perfil',
    icon: 'i-heroicons-user-circle',
    to: '/profile',
  },
]);
</script>

<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-900">
    <!-- Navbar -->
    <nav class="bg-white dark:bg-gray-800 shadow">
      <UContainer>
        <div class="flex items-center justify-between h-16">
          <!-- Logo y navegación -->
          <div class="flex items-center space-x-8">
            <NuxtLink to="/" class="flex items-center space-x-2">
              <span class="text-xl font-bold text-primary"> Mi App </span>
            </NuxtLink>

            <!-- Links de navegación -->
            <div v-if="loggedIn" class="hidden md:flex space-x-1">
              <UButton
                v-for="item in navigationItems"
                :key="item.to"
                :to="item.to"
                variant="ghost"
                :icon="item.icon"
              >
                {{ item.label }}
              </UButton>
            </div>
          </div>

          <!-- Usuario y logout -->
          <div v-if="loggedIn" class="flex items-center space-x-4">
            <div class="text-sm text-gray-700 dark:text-gray-300">
              {{ user?.email }}
            </div>
            <UButton
              icon="i-heroicons-arrow-right-on-rectangle"
              color="error"
              variant="ghost"
              @click="logout"
            >
              Salir
            </UButton>
          </div>

          <!-- Login button para usuarios no autenticados -->
          <div v-else>
            <UButton to="/login" icon="i-heroicons-arrow-right-on-rectangle">
              Iniciar Sesión
            </UButton>
          </div>
        </div>
      </UContainer>
    </nav>

    <!-- Contenido de la página -->
    <main class="pt-4">
      <slot />
    </main>
  </div>
</template>
