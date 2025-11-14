<script setup lang="ts">
import { login } from '~/services/auth.service';

definePageMeta({
  middleware: 'guest',
});

const credentials = reactive({
  email: '',
  password: '',
});

const loading = ref(false);
const error = ref('');

async function handleLogin() {
  loading.value = true;
  error.value = '';

  try {
    await login(credentials);

    // Refrescar la sesión
    const { fetch: refreshSession } = useUserSession();
    await refreshSession();

    // Redirigir al home
    await navigateTo('/');
  } catch (e: unknown) {
    const err = e as any;
    error.value = err.data?.message || 'Error al iniciar sesión';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 py-8"
  >
    <UCard class="w-full max-w-md mx-auto">
      <template #header>
        <h2 class="text-2xl font-bold text-center">Iniciar Sesión</h2>
      </template>

      <form class="space-y-4" @submit.prevent="handleLogin">
        <div class="space-y-2">
          <label
            for="email"
            class="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Email
          </label>
          <UInput
            id="email"
            v-model="credentials.email"
            type="email"
            placeholder="tu@email.com"
            required
            :disabled="loading"
            class="w-full"
          />
        </div>

        <div class="space-y-2">
          <label
            for="password"
            class="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Contraseña
          </label>
          <UInput
            id="password"
            v-model="credentials.password"
            type="password"
            placeholder="••••••••"
            required
            :disabled="loading"
            class="w-full"
          />
        </div>

        <UAlert
          v-if="error"
          color="error"
          variant="soft"
          :title="error"
          :close-button="{
            icon: 'i-heroicons-x-mark-20-solid',
            color: 'error',
            variant: 'link',
          }"
          @close="error = ''"
        />

        <UButton
          type="submit"
          color="primary"
          block
          :loading="loading"
          :disabled="loading"
        >
          Iniciar Sesión
        </UButton>

        <div class="text-center text-sm">
          <span class="text-gray-600 dark:text-gray-400"
            >¿No tienes cuenta?</span
          >
          <NuxtLink
            to="/register"
            class="text-primary-500 hover:text-primary-600 ml-1"
          >
            Regístrate aquí
          </NuxtLink>
        </div>
      </form>
    </UCard>
  </div>
</template>
