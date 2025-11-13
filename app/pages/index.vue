<script setup lang="ts">
definePageMeta({
  middleware: 'auth',
});

const { user } = useUserSession();
</script>

<template>
  <div>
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
