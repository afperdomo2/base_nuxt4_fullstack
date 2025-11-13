<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui';

definePageMeta({
  middleware: 'auth',
});

// Estado reactivo
const users = ref<
  Array<{
    id: number;
    email: string;
    name: string | null;
    createdAt: string;
    updatedAt: string;
  }>
>([]);
const loading = ref(false);
const showCreateModal = ref(false);
const showEditModal = ref(false);
const showDeleteModal = ref(false);
const editingUser = ref<{
  id: number;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
} | null>(null);
const deletingUser = ref<{
  id: number;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
} | null>(null);

// Formularios
const createForm = reactive({
  email: '',
  password: '',
  name: '',
});

const editForm = reactive({
  email: '',
  password: '',
  name: '',
});

// Cargar usuarios
async function loadUsers() {
  loading.value = true;
  try {
    console.log('🔄 Iniciando carga de usuarios...');
    const response = await $fetch('/api/users');
    console.log('✅ Respuesta recibida:', response);
    users.value = response.data || [];
    console.log('📊 Usuarios cargados:', users.value.length);
  } catch (error) {
    console.error('❌ Error al cargar usuarios:', error);
  } finally {
    loading.value = false;
  }
}

// Crear usuario
async function createUser() {
  try {
    await $fetch('/api/users', {
      method: 'POST',
      body: createForm,
    });

    // Limpiar formulario y cerrar modal
    Object.assign(createForm, { email: '', password: '', name: '' });
    showCreateModal.value = false;

    // Recargar lista
    await loadUsers();

    // Notificación de éxito
    alert('Usuario creado exitosamente');
  } catch (error: any) {
    console.error('Error al crear usuario:', error);
    alert(error.data?.message || 'Error al crear usuario');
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
    } = {
      email: editForm.email,
      name: editForm.name,
    };

    // Solo incluir password si se proporciona
    if (editForm.password) {
      updateData.password = editForm.password;
    }

    await fetch(`/api/users/${editingUser.value.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    // Cerrar modal y recargar
    showEditModal.value = false;
    editingUser.value = null;
    await loadUsers();

    alert('Usuario actualizado exitosamente');
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    const err = error as { data?: { message?: string } };
    alert(err.data?.message || 'Error al actualizar usuario');
  }
}

// Eliminar usuario
async function deleteUser() {
  if (!deletingUser.value) return;

  try {
    await fetch(`/api/users/${deletingUser.value.id}`, {
      method: 'DELETE',
    });

    showDeleteModal.value = false;
    deletingUser.value = null;
    await loadUsers();

    alert('Usuario eliminado exitosamente');
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    const err = error as { data?: { message?: string } };
    alert(err.data?.message || 'Error al eliminar usuario');
  }
}

// Abrir modal de edición
function openEditModal(user: {
  id: number;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}) {
  editingUser.value = user;
  Object.assign(editForm, {
    email: user.email,
    password: '',
    name: user.name || '',
  });
  showEditModal.value = true;
}

// Abrir modal de eliminación
function openDeleteModal(user: {
  id: number;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}) {
  deletingUser.value = user;
  showDeleteModal.value = true;
}

// Cerrar modales
function closeModals() {
  showCreateModal.value = false;
  showEditModal.value = false;
  showDeleteModal.value = false;
  editingUser.value = null;
  deletingUser.value = null;
}

// Cargar usuarios al montar el componente
onMounted(() => {
  loadUsers();
});

// Columnas de la tabla
const columns = [
  {
    accessorKey: 'id',
    header: 'ID',
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'name',
    header: 'Nombre',
  },
  {
    accessorKey: 'createdAt',
    header: 'Creado',
  },
  {
    id: 'actions',
    header: 'Acciones',
  },
];

// Items del menú de acciones
const getActionItems = (user: {
  id: number;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}): DropdownMenuItem[][] => [
  [
    {
      label: 'Editar',
      icon: 'i-heroicons-pencil',
      onSelect: () => openEditModal(user),
    },
  ],
  [
    {
      label: 'Eliminar',
      icon: 'i-heroicons-trash',
      color: 'error',
      onSelect: () => openDeleteModal(user),
    },
  ],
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
              @click="loadUsers"
              :loading="loading"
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
              <span class="text-sm text-gray-600 dark:text-gray-400">
                {{
                  new Date((row as any).original.createdAt).toLocaleDateString()
                }}
              </span>
            </template>

            <template #actions-cell="{ row }">
              <UDropdownMenu :items="getActionItems((row as any).original)">
                <UButton
                  color="neutral"
                  variant="ghost"
                  icon="i-heroicons-ellipsis-horizontal"
                  square
                />
              </UDropdownMenu>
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
        </form>
      </template>

      <template #footer="{ close }">
        <div class="flex justify-end gap-3 w-full">
          <UButton variant="ghost" @click="close" size="lg"> Cancelar </UButton>
          <UButton :loading="loading" @click="createUser" size="lg">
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
        </form>
      </template>

      <template #footer="{ close }">
        <div class="flex justify-end gap-3 w-full">
          <UButton variant="ghost" @click="close" size="lg"> Cancelar </UButton>
          <UButton :loading="loading" @click="editUser" size="lg">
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
          <UButton variant="ghost" @click="close" size="lg"> Cancelar </UButton>
          <UButton
            :loading="loading"
            color="error"
            @click="deleteUser"
            size="lg"
          >
            Eliminar Usuario
          </UButton>
        </div>
      </template>
    </UModal>
  </div>
</template>
