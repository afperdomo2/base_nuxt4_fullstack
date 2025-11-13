<script setup lang="ts">
definePageMeta({
  middleware: 'guest',
});

const formData = reactive({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const loading = ref(false);
const error = ref('');

async function handleRegister() {
  loading.value = true;
  error.value = '';

  // Validar que las contraseñas coincidan
  if (formData.password !== formData.confirmPassword) {
    error.value = 'Las contraseñas no coinciden';
    loading.value = false;
    return;
  }

  try {
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: {
        name: formData.name,
        email: formData.email,
        password: formData.password,
      },
    });

    // Refrescar la sesión
    const { fetch: refreshSession } = useUserSession();
    await refreshSession();

    // Redirigir al home
    await navigateTo('/');
  } catch (e: unknown) {
    const err = e as any
    error.value = err.data?.message || 'Error al registrarse'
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
        <h2 class="text-2xl font-bold text-center">Crear Cuenta</h2>
      </template>

      <form @submit.prevent="handleRegister" class="space-y-4">
        <div class="space-y-2">
          <label for="name" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Nombre
          </label>
          <UInput
            id="name"
            v-model="formData.name"
            type="text"
            placeholder="Tu nombre"
            required
            :disabled="loading"
            class="w-full"
          />
        </div>

        <div class="space-y-2">
          <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Email
          </label>
          <UInput
            id="email"
            v-model="formData.email"
            type="email"
            placeholder="tu@email.com"
            required
            :disabled="loading"
            class="w-full"
          />
        </div>

        <div class="space-y-2">
          <label for="password" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Contraseña
          </label>
          <UInput
            id="password"
            v-model="formData.password"
            type="password"
            placeholder="••••••••"
            required
            :disabled="loading"
            class="w-full"
          />
        </div>

        <div class="space-y-2">
          <label for="confirmPassword" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Confirmar Contraseña
          </label>
          <UInput
            id="confirmPassword"
            v-model="formData.confirmPassword"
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
          Registrarse
        </UButton>

        <div class="text-center text-sm">
          <span class="text-gray-600 dark:text-gray-400"
            >¿Ya tienes cuenta?</span
          >
          <NuxtLink
            to="/login"
            class="text-primary-500 hover:text-primary-600 ml-1"
          >
            Inicia sesión aquí
          </NuxtLink>
        </div>
      </form>
    </UCard>
  </div>
</template>
