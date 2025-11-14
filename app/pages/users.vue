<script setup lang="ts">
import {
  getUsers,
  createUser as createUserService,
  updateUser,
  deleteUser as deleteUserService,
  type User,
} from '~/services/user.service';

definePageMeta({
  middleware: 'auth',
});

const toast = useToast();
const { formatDate, fromNow } = useDatetime();

// Estado reactivo
const users = ref<User[]>([]);
const loading = ref(false);
const showCreateModal = ref(false);
const showEditModal = ref(false);
const showDeleteModal = ref(false);
const editingUser = ref<User | null>(null);
const deletingUser = ref<User | null>(null);

// Formularios
const createForm = reactive({
  email: '',
  password: '',
  name: '',
  isActive: true,
  roles: ['user'],
});

const editForm = reactive({
  email: '',
  password: '',
  name: '',
  isActive: true,
  roles: [] as string[],
});

// Cargar usuarios
async function loadUsers() {
  loading.value = true;
  try {
    const response = await getUsers();
    users.value = response.data || [];
  } catch (error) {
    console.error('❌ Error al cargar usuarios:', error);
  } finally {
    loading.value = false;
  }
}

// Crear usuario
async function createUser() {
  try {
    await createUserService(createForm);

    // Limpiar formulario y cerrar modal
    Object.assign(createForm, {
      email: '',
      password: '',
      name: '',
      isActive: true,
      roles: ['user'],
    });
    showCreateModal.value = false;

    // Recargar lista
    await loadUsers();

    // Notificación de éxito
    toast.add({
      title: 'Usuario creado',
      description: 'El usuario ha sido creado exitosamente',
      color: 'success',
      icon: 'i-heroicons-check-circle',
    });
  } catch (error: unknown) {
    console.error('Error al crear usuario:', error);
    const err = error as { data?: { message?: string } };
    toast.add({
      title: 'Error',
      description: err.data?.message || 'Error al crear usuario',
      color: 'error',
      icon: 'i-heroicons-x-circle',
    });
  }
}

// Editar usuario
async function editUser() {
  if (!editingUser.value) return;

  try {
    const updateData: {
      email?: string;
      password?: string;
      name?: string | null;
      isActive?: boolean;
      roles?: string[];
    } = {
      email: editForm.email,
      name: editForm.name,
      isActive: editForm.isActive,
      roles: editForm.roles,
    };

    // Solo incluir password si se proporciona
    if (editForm.password) {
      updateData.password = editForm.password;
    }

    await updateUser(editingUser.value.id, updateData);

    // Cerrar modal y recargar
    showEditModal.value = false;
    editingUser.value = null;
    await loadUsers();

    toast.add({
      title: 'Usuario actualizado',
      description: 'El usuario ha sido actualizado exitosamente',
      color: 'success',
      icon: 'i-heroicons-check-circle',
    });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    const err = error as { data?: { message?: string } };
    toast.add({
      title: 'Error',
      description: err.data?.message || 'Error al actualizar usuario',
      color: 'error',
      icon: 'i-heroicons-x-circle',
    });
  }
}

// Eliminar usuario
async function deleteUser() {
  if (!deletingUser.value) return;

  try {
    await deleteUserService(deletingUser.value.id);

    showDeleteModal.value = false;
    deletingUser.value = null;
    await loadUsers();

    toast.add({
      title: 'Usuario eliminado',
      description: 'El usuario ha sido eliminado exitosamente',
      color: 'success',
      icon: 'i-heroicons-check-circle',
    });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    const err = error as { data?: { message?: string } };
    toast.add({
      title: 'Error',
      description: err.data?.message || 'Error al eliminar usuario',
      color: 'error',
      icon: 'i-heroicons-x-circle',
    });
  }
}

// Abrir modal de edición
function openEditModal(user: User) {
  editingUser.value = user;
  Object.assign(editForm, {
    email: user.email,
    password: '',
    name: user.name || '',
    isActive: user.isActive,
    roles: user.roles || [],
  });
  showEditModal.value = true;
}

// Abrir modal de eliminación
function openDeleteModal(user: User) {
  deletingUser.value = user;
  showDeleteModal.value = true;
}

// Cargar usuarios al montar el componente
onMounted(() => {
  loadUsers();
});

// Columnas de la tabla
const columns = [
  { accessorKey: 'name', header: 'Nombre' },
  { accessorKey: 'email', header: 'Email' },
  { accessorKey: 'roles', header: 'Roles' },
  { accessorKey: 'isActive', header: 'Estado' },
  { accessorKey: 'createdAt', header: 'Creado' },
  { id: 'actions', header: 'Acciones' },
];
</script>

<template>
  <div>
    <!-- Header -->
    <div class="bg-white dark:bg-gray-800 shadow">
      <UContainer class="py-6">
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
              Gestión de Usuarios
            </h1>
            <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Administra los usuarios del sistema
            </p>
          </div>

          <div class="flex items-center gap-3">
            <UButton
              icon="i-heroicons-arrow-path"
              size="lg"
              variant="outline"
              color="neutral"
              :loading="loading"
              @click="loadUsers"
            >
              Refrescar
            </UButton>
            <UButton
              icon="i-heroicons-plus"
              size="lg"
              @click="showCreateModal = true"
            >
              Nuevo Usuario
            </UButton>
          </div>
        </div>
      </UContainer>
    </div>

    <!-- Contenido principal -->
    <UContainer class="py-8">
      <UCard>
        <template #header>
          <h2 class="text-lg font-semibold">Lista de Usuarios</h2>
        </template>

        <!-- Tabla de usuarios -->
        <div class="overflow-x-auto">
          <UTable
            :data="users"
            :columns="columns"
            :loading="loading"
            class="w-full"
          >
            <template #createdAt-cell="{ row }">
              <span
                class="text-sm text-gray-600 dark:text-gray-400"
                :title="formatDate((row as any).original.createdAt)"
              >
                {{ fromNow((row as any).original.createdAt) }}
              </span>
            </template>

            <template #isActive-cell="{ row }">
              <UBadge
                :color="(row as any).original.isActive ? 'success' : 'error'"
                variant="subtle"
              >
                {{ (row as any).original.isActive ? 'Activo' : 'Inactivo' }}
              </UBadge>
            </template>

            <template #roles-cell="{ row }">
              <div class="flex flex-wrap gap-1">
                <UBadge
                  v-for="role in (row as any).original.roles"
                  :key="role"
                  color="info"
                  variant="subtle"
                >
                  {{ role }}
                </UBadge>
              </div>
            </template>

            <template #actions-cell="{ row }">
              <div class="flex items-center gap-2">
                <UButton
                  icon="i-heroicons-pencil"
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  square
                  aria-label="Editar usuario"
                  @click="openEditModal((row as any).original)"
                />
                <UButton
                  icon="i-heroicons-trash"
                  color="error"
                  variant="ghost"
                  size="sm"
                  square
                  aria-label="Eliminar usuario"
                  @click="openDeleteModal((row as any).original)"
                />
              </div>
            </template>
          </UTable>
        </div>

        <!-- Mensaje cuando no hay usuarios -->
        <div v-if="!loading && users.length === 0" class="text-center py-12">
          <UIcon
            name="i-heroicons-users"
            class="mx-auto h-12 w-12 text-gray-400"
          />
          <h3 class="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            No hay usuarios
          </h3>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Comienza creando tu primer usuario.
          </p>
          <div class="mt-6">
            <UButton icon="i-heroicons-plus" @click="showCreateModal = true">
              Nuevo Usuario
            </UButton>
          </div>
        </div>
      </UCard>
    </UContainer>

    <!-- Modal para crear usuario -->
    <UModal v-model:open="showCreateModal" title="Crear Nuevo Usuario">
      <template #body>
        <form class="space-y-5" @submit.prevent="createUser">
          <UFormField label="Email" required class="w-full">
            <UInput
              v-model="createForm.email"
              type="email"
              placeholder="usuario@ejemplo.com"
              required
              size="lg"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Contraseña" required class="w-full">
            <UInput
              v-model="createForm.password"
              type="password"
              placeholder="Contraseña segura"
              required
              size="lg"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Nombre (opcional)" class="w-full">
            <UInput
              v-model="createForm.name"
              type="text"
              placeholder="Nombre completo"
              size="lg"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Estado" class="w-full">
            <UCheckbox v-model="createForm.isActive" label="Usuario activo" />
          </UFormField>

          <UFormField label="Roles" class="w-full">
            <USelectMenu
              v-model="createForm.roles"
              :options="['user', 'admin', 'moderator']"
              multiple
              placeholder="Seleccionar roles"
              size="lg"
            />
          </UFormField>
        </form>
      </template>

      <template #footer="{ close }">
        <div class="flex justify-end gap-3 w-full">
          <UButton variant="ghost" size="lg" @click="close"> Cancelar </UButton>
          <UButton :loading="loading" size="lg" @click="createUser">
            Crear Usuario
          </UButton>
        </div>
      </template>
    </UModal>

    <!-- Modal para editar usuario -->
    <UModal v-model:open="showEditModal" title="Editar Usuario">
      <template #body>
        <form class="space-y-5" @submit.prevent="editUser">
          <UFormField label="Email" required class="w-full">
            <UInput
              v-model="editForm.email"
              type="email"
              placeholder="usuario@ejemplo.com"
              required
              size="lg"
              class="w-full"
            />
          </UFormField>

          <UFormField
            label="Nueva Contraseña (dejar vacío para mantener)"
            class="w-full"
          >
            <UInput
              v-model="editForm.password"
              type="password"
              placeholder="Nueva contraseña"
              size="lg"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Nombre (opcional)" class="w-full">
            <UInput
              v-model="editForm.name"
              type="text"
              placeholder="Nombre completo"
              size="lg"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Estado" class="w-full">
            <UCheckbox v-model="editForm.isActive" label="Usuario activo" />
          </UFormField>

          <UFormField label="Roles" class="w-full">
            <USelectMenu
              v-model="editForm.roles"
              :options="['user', 'admin', 'moderator']"
              multiple
              placeholder="Seleccionar roles"
              size="lg"
            />
          </UFormField>
        </form>
      </template>

      <template #footer="{ close }">
        <div class="flex justify-end gap-3 w-full">
          <UButton variant="ghost" size="lg" @click="close"> Cancelar </UButton>
          <UButton :loading="loading" size="lg" @click="editUser">
            Actualizar Usuario
          </UButton>
        </div>
      </template>
    </UModal>

    <!-- Modal de confirmación para eliminar -->
    <UModal v-model:open="showDeleteModal">
      <template #header>
        <div class="flex items-center gap-3">
          <UIcon
            name="i-heroicons-exclamation-triangle"
            class="h-6 w-6 text-red-500"
          />
          <h3 class="text-lg font-semibold text-red-600 dark:text-red-400">
            Eliminar Usuario
          </h3>
        </div>
      </template>

      <template #body>
        <p class="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
          ¿Estás seguro de que quieres eliminar al usuario
          <strong class="text-gray-900 dark:text-white">{{
            deletingUser?.email
          }}</strong
          >? Esta acción no se puede deshacer.
        </p>
      </template>

      <template #footer="{ close }">
        <div class="flex justify-end gap-3 w-full">
          <UButton variant="ghost" size="lg" @click="close"> Cancelar </UButton>
          <UButton
            :loading="loading"
            color="error"
            size="lg"
            @click="deleteUser"
          >
            Eliminar Usuario
          </UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>
