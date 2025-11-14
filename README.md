# Nuxt Fullstack Application

Aplicación fullstack moderna con autenticación y gestión de usuarios, construida con Nuxt 3, Prisma, y PostgreSQL.

## 🚀 Stack Tecnológico

- **Frontend**: Nuxt 4.2.1 + Vue 3 + TypeScript
- **UI**: Nuxt UI (Tailwind CSS)
- **Backend**: Nuxt Server (Nitro) + Prisma ORM
- **Base de Datos**: PostgreSQL
- **Autenticación**: Nuxt Auth Utils (sesiones del servidor)
- **Utilidades**: Day.js, Bcrypt, Zod

## 📋 Requisitos

- Node.js 18+
- PostgreSQL 14+
- npm/pnpm/yarn/bun

## 🛠️ Configuración

### 1. Instalar Dependencias

```bash
npm install
```

### 2. Variables de Entorno

Crea un archivo `.env`:

```env
DATABASE_URL="postgresql://usuario:password@localhost:5432/nombre_bd"
NUXT_SESSION_PASSWORD="tu-password-seguro-minimo-32-caracteres"
```

### 3. Base de Datos

```bash
# Ejecutar migraciones
npx prisma migrate dev

# (Opcional) Abrir Prisma Studio
npx prisma studio
```

## 🏃 Desarrollo

```bash
npm run dev
```

El servidor inicia en `http://localhost:3001`

## 🔐 Características

### Autenticación

- Sistema de sesiones del servidor (sin JWT)
- Registro y login con validación
- Gestión de roles (user, admin, moderator)
- Protección de rutas con middleware

### Gestión de Usuarios

- CRUD completo de usuarios
- Asignación de roles
- Activación/desactivación de cuentas
- Búsqueda y filtrado

### Perfil de Usuario

- Actualización de datos personales
- Cambio de contraseña seguro
- Visualización de información del perfil

### UI/UX

- Componentes Nuxt UI con soporte dark mode
- Notificaciones toast
- Formato de fechas con Day.js (español)
- Diseño responsive

## 📁 Estructura

```text
├── app/
│   ├── pages/              # Rutas de la aplicación
│   ├── middleware/         # auth.ts, guest.ts
│   ├── layouts/            # Layout principal
│   ├── services/           # Capa de servicios API
│   └── composables/        # Composables reutilizables
├── server/
│   ├── api/
│   │   ├── auth/           # Endpoints de autenticación
│   │   └── users/          # CRUD de usuarios
│   └── utils/              # Utilidades del servidor
└── prisma/
    └── schema.prisma       # Esquema de base de datos
```

## 🗄️ Modelo de Datos

### User

- `id` (UUID): Identificador único
- `email` (String): Email único
- `password` (String): Contraseña hasheada
- `name` (String?): Nombre opcional
- `isActive` (Boolean): Estado de cuenta
- `roles` (String[]): Roles del usuario
- `createdAt`, `updatedAt`: Timestamps

## 🚀 Producción

```bash
# Build
npm run build

# Preview
npm run preview
```

## 📝 Scripts Útiles

```bash
# Limpiar caché
rm -rf .nuxt

# Regenerar tipos
npx nuxt prepare

# Gestión de BD
npx prisma migrate dev      # Crear migración
npx prisma db push          # Push directo
npx prisma studio           # GUI de base de datos
```

## 🔧 Configuración Adicional

### Puerto Personalizado

El servidor usa el puerto 3001 por defecto. Para cambiarlo, edita `nuxt.config.ts`:

```typescript
export default defineNuxtConfig({
  devServer: { port: 3000 }
})
```

### Seguridad

- Las contraseñas se hashean con bcrypt (10 rounds)
- Las sesiones son HTTP-only y firmadas
- Validación de entrada con Zod
- Verificación de email único

## 📚 Recursos

- [Nuxt 3](https://nuxt.com)
- [Nuxt UI](https://ui.nuxt.com)
- [Prisma](https://www.prisma.io)
- [Nuxt Auth Utils](https://github.com/Atinux/nuxt-auth-utils)

## 📄 Licencia

MIT
