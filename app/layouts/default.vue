<script setup lang="ts">
import { logout as logoutService } from '~/services/auth.service';

const { loggedIn, user, clear } = useUserSession();
const route = useRoute();

// Rutas públicas donde no se debe mostrar el navbar
const publicRoutes = ['/login', '/register'];
const showNavbar = computed(() => {
  return loggedIn.value && !publicRoutes.includes(route.path);
});

async function logout() {
  try {
    await logoutService();
    clear();
    // Usar reloadNuxtApp para forzar recarga completa y limpiar estado
    await navigateTo('/login', { replace: true, external: true });
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
  }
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
    <!-- Navbar (solo si está logueado y no es ruta pública) -->
    <nav v-if="showNavbar" class="bg-white dark:bg-gray-800 shadow">
      <UContainer>
        <div class="flex items-center justify-between h-16">
          <!-- Logo y navegación -->
          <div class="flex items-center space-x-8">
            <NuxtLink to="/" class="flex items-center space-x-2">
              <span class="text-xl font-bold text-primary"> Mi App </span>
            </NuxtLink>

            <!-- Links de navegación -->
            <div class="hidden md:flex space-x-1">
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
          <div class="flex items-center space-x-4">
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
        </div>
      </UContainer>
    </nav>

    <!-- Contenido de la página -->
    <main :class="showNavbar ? 'pt-4' : ''">
      <slot />
    </main>
  </div>
</template>
