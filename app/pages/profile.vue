<script setup lang="ts">
import { updateUser } from '~/services/user.service';

definePageMeta({
  middleware: 'auth',
});

const { user, fetch: fetchSession } = useUserSession();
const toast = useToast();

// Formulario de perfil
const profileForm = reactive({
  name: user.value?.name || '',
  email: user.value?.email || '',
});

// Formulario de cambio de contraseña
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});

const loading = ref(false);
const passwordLoading = ref(false);

// Actualizar perfil
async function updateProfile() {
  if (!user.value?.id) return;

  loading.value = true;
  try {
    const response = await updateUser(user.value.id, {
      email: profileForm.email,
      name: profileForm.name || null,
    });

    if (response.success) {
      // Actualizar la sesión
      await fetchSession();

      toast.add({
        title: 'Perfil actualizado',
        description: 'Tus datos han sido actualizados correctamente',
        color: 'success',
        icon: 'i-heroicons-check-circle',
      });
    }
  } catch (error: any) {
    toast.add({
      title: 'Error',
      description: error.data?.message || 'No se pudo actualizar el perfil',
      color: 'error',
      icon: 'i-heroicons-x-circle',
    });
  } finally {
    loading.value = false;
  }
}

// Cambiar contraseña
async function changePassword() {
  if (!user.value?.id) return;

  // Validar que las contraseñas coincidan
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    toast.add({
      title: 'Error',
      description: 'Las contraseñas no coinciden',
      color: 'error',
      icon: 'i-heroicons-x-circle',
    });
    return;
  }

  // Validar longitud mínima
  if (passwordForm.newPassword.length < 6) {
    toast.add({
      title: 'Error',
      description: 'La contraseña debe tener al menos 6 caracteres',
      color: 'error',
      icon: 'i-heroicons-x-circle',
    });
    return;
  }

  passwordLoading.value = true;
  try {
    await updateUser(user.value.id, {
      password: passwordForm.newPassword,
    });

    // Limpiar formulario
    Object.assign(passwordForm, {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });

    toast.add({
      title: 'Contraseña actualizada',
      description: 'Tu contraseña ha sido cambiada correctamente',
      color: 'success',
      icon: 'i-heroicons-check-circle',
    });
  } catch (error: any) {
    toast.add({
      title: 'Error',
      description: error.data?.message || 'No se pudo cambiar la contraseña',
      color: 'error',
      icon: 'i-heroicons-x-circle',
    });
  } finally {
    passwordLoading.value = false;
  }
}

// Actualizar formulario cuando cambie el usuario
watch(
  user,
  (newUser) => {
    if (newUser) {
      profileForm.name = newUser.name || '';
      profileForm.email = newUser.email || '';
    }
  },
  { immediate: true }
);
</script>

<template>
  <div>
    <!-- Header -->
    <div class="bg-white dark:bg-gray-800 shadow">
      <UContainer class="py-6">
        <div class="flex items-center gap-4">
          <UAvatar
            :alt="user?.name || user?.email || 'Usuario'"
            size="xl"
            :text="user?.name || user?.email"
          />
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
              {{ user?.name || 'Mi Perfil' }}
            </h1>
            <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {{ user?.email }}
            </p>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Contenido principal -->
    <UContainer class="py-8">
      <div class="grid gap-6 lg:grid-cols-2">
        <!-- Tarjeta de información personal -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-user" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Información Personal</h2>
            </div>
          </template>

          <form class="space-y-5" @submit.prevent="updateProfile">
            <UFormField label="Nombre" class="w-full">
              <UInput
                v-model="profileForm.name"
                type="text"
                placeholder="Tu nombre completo"
                size="lg"
                class="w-full"
              />
            </UFormField>

            <UFormField label="Email" required class="w-full">
              <UInput
                v-model="profileForm.email"
                type="email"
                placeholder="tu@email.com"
                required
                size="lg"
                class="w-full"
              />
            </UFormField>

            <div class="flex justify-end pt-4">
              <UButton
                type="submit"
                size="lg"
                :loading="loading"
                icon="i-heroicons-check"
              >
                Guardar Cambios
              </UButton>
            </div>
          </form>
        </UCard>

        <!-- Tarjeta de cambio de contraseña -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-lock-closed" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Cambiar Contraseña</h2>
            </div>
          </template>

          <form class="space-y-5" @submit.prevent="changePassword">
            <UFormField label="Contraseña Actual" class="w-full">
              <UInput
                v-model="passwordForm.currentPassword"
                type="password"
                placeholder="Tu contraseña actual"
                size="lg"
                class="w-full"
              />
            </UFormField>

            <UFormField label="Nueva Contraseña" required class="w-full">
              <UInput
                v-model="passwordForm.newPassword"
                type="password"
                placeholder="Mínimo 6 caracteres"
                required
                size="lg"
                class="w-full"
              />
            </UFormField>

            <UFormField label="Confirmar Contraseña" required class="w-full">
              <UInput
                v-model="passwordForm.confirmPassword"
                type="password"
                placeholder="Repite la nueva contraseña"
                required
                size="lg"
                class="w-full"
              />
            </UFormField>

            <div class="flex justify-end pt-4">
              <UButton
                type="submit"
                size="lg"
                :loading="passwordLoading"
                icon="i-heroicons-key"
                color="secondary"
              >
                Cambiar Contraseña
              </UButton>
            </div>
          </form>
        </UCard>

        <!-- Tarjeta de información de cuenta -->
        <UCard>
          <template #header>
            <div class="flex items-center gap-2">
              <UIcon name="i-heroicons-information-circle" class="w-5 h-5" />
              <h2 class="text-lg font-semibold">Información de Cuenta</h2>
            </div>
          </template>

          <dl class="space-y-4">
            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                ID de Usuario
              </dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">
                {{ user?.id }}
              </dd>
            </div>

            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                Estado
              </dt>
              <dd class="mt-1">
                <UBadge
                  :color="user?.isActive ? 'success' : 'error'"
                  variant="subtle"
                >
                  {{ user?.isActive ? 'Activo' : 'Inactivo' }}
                </UBadge>
              </dd>
            </div>

            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                Roles
              </dt>
              <dd class="mt-1 flex flex-wrap gap-1">
                <UBadge
                  v-for="role in user?.roles"
                  :key="role"
                  color="primary"
                  variant="subtle"
                >
                  {{ role }}
                </UBadge>
              </dd>
            </div>

            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                Fecha de Registro
              </dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">
                {{
                  user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : 'N/A'
                }}
              </dd>
            </div>

            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                Última Actualización
              </dt>
              <dd class="mt-1 text-sm text-gray-900 dark:text-white">
                {{
                  user?.updatedAt
                    ? new Date(user.updatedAt).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })
                    : 'N/A'
                }}
              </dd>
            </div>
          </dl>
        </UCard>
      </div>
    </UContainer>
  </div>
</template>
