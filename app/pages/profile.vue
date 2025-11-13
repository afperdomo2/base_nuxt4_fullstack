<script setup lang="ts">
/* eslint-disable @typescript-eslint/no-explicit-any */
import { getUserById, updateUser } from '~/services/user.service';

definePageMeta({
  middleware: 'auth',
});

const { user, fetch: fetchSession } = useUserSession();
const toast = useToast();
const { formatDate } = useDatetime();

// Estado de carga
const loading = ref(false);
const passwordLoading = ref(false);
const initialLoading = ref(true);

// Datos del usuario desde el servidor
const userData = ref<{
  id: string;
  name: string | null;
  email: string;
  isActive: boolean;
  roles: string[];
  createdAt: Date;
  updatedAt: Date;
} | null>(null);

// Formulario de perfil
const profileForm = reactive({
  name: '',
  email: '',
});

// Formulario de cambio de contraseña
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});

// Cargar datos del usuario desde el servidor
async function loadUserData() {
  if (!user.value || !(user.value as any)?.id) return;

  initialLoading.value = true;
  try {
    const response = await getUserById((user.value as any).id);
    if (response.data) {
      userData.value = response.data;
      // Actualizar formulario con datos del servidor
      profileForm.name = response.data.name || '';
      profileForm.email = response.data.email || '';
    }
  } catch (error) {
    const err = error as any;
    toast.add({
      title: 'Error',
      description:
        err.data?.message || 'No se pudieron cargar los datos del usuario',
      color: 'error',
      icon: 'i-heroicons-x-circle',
    });
  } finally {
    initialLoading.value = false;
  }
}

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
      // Recargar datos del usuario
      await loadUserData();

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

// Cargar datos del usuario al montar el componente
onMounted(() => {
  loadUserData();
});

// Actualizar formulario cuando cambie el usuario (en caso de logout/login)
watch(
  user,
  (newUser) => {
    if (newUser) {
      loadUserData();
    }
  },
  { immediate: false }
);
</script>

<template>
  <div>
    <!-- Header -->
    <div class="bg-white dark:bg-gray-800 shadow">
      <UContainer class="py-6">
        <div class="flex items-center gap-4">
          <UAvatar
            :alt="userData?.name || userData?.email || 'Usuario'"
            size="xl"
            :text="userData?.name || userData?.email"
          />
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
              {{ userData?.name || 'Mi Perfil' }}
            </h1>
            <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {{ userData?.email }}
            </p>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Contenido principal -->
    <UContainer class="py-8">
      <div v-if="initialLoading" class="flex justify-center items-center py-12">
        <UIcon
          name="i-heroicons-arrow-path"
          class="w-8 h-8 animate-spin text-blue-500"
        />
      </div>

      <div v-else class="grid gap-6 lg:grid-cols-2">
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
                Estado
              </dt>
              <dd class="mt-1">
                <UBadge
                  :color="userData?.isActive ? 'success' : 'error'"
                  variant="subtle"
                >
                  {{ userData?.isActive ? 'Activo' : 'Inactivo' }}
                </UBadge>
              </dd>
            </div>

            <div>
              <dt class="text-sm font-medium text-gray-500 dark:text-gray-400">
                Roles
              </dt>
              <dd class="mt-1 flex flex-wrap gap-1">
                <UBadge
                  v-for="role in userData?.roles"
                  :key="role"
                  color="info"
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
                  userData?.createdAt
                    ? formatDate(userData.createdAt, 'DD [de] MMMM [de] YYYY')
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
                  userData?.updatedAt
                    ? formatDate(userData.updatedAt, 'DD [de] MMMM [de] YYYY')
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
