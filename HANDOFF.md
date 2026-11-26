# 📘 DOCUMENTO TÉCNICO DE HANDOFF - PROYECTO FUTURE 5 TO (UniTicket)

> **Destinatario:** Nuevo Agente / Modelo en Google Antigravity IDE  
> **Fecha de Emisión:** 11 de Septiembre de 2026  
> **Proyecto:** Sistema Universitario de Gestión de Incidencias y Soporte Técnico (**UniTicket**, anteriormente HelpDesk TI)  
> **Ruta Local del Workspace:** `c:\Users\Javier\Proyecto future 5 to\`  
> **Entorno:** Windows 10/11, Node.js v20+, SQLite (Prisma ORM)

---

## 1. RESUMEN EJECUTIVO Y OBJETIVO DEL SISTEMA

El **Proyecto future 5 to** es una aplicación web integral desarrollada para la gestión de incidencias, solicitudes y soporte técnico en el ámbito universitario.

Permite canalizar requerimientos técnicos de docentes, laboratorios y áreas administrativas, gestionados por el equipo de Soporte Técnico (TI) y supervisados por la Jefatura de Sistemas (Administrador).

### Pilares Fundamentales del Proyecto:
1. **Zero-Setup DB:** Uso exclusivo de **SQLite** mediante Prisma ORM (`prisma/dev.db`). Se descartó expresamente MySQL/XAMPP para garantizar que el proyecto se ejecute de forma inmediata en cualquier máquina solo con Node.js.
2. **Control de Acceso Basado en Roles (RBAC Estricto):** La interfaz y los endpoints de API adaptan su comportamiento y visibilidad según 3 roles: `ADMIN`, `TECNICO` y `USUARIO` (Docente/Personal).
3. **Autenticación Nativa Robusta:** Implementación de sesión mediante cookies seguras HTTP-only (`auth_session`), firmado criptográfico HMAC y contraseñas hasheadas con `crypto.scryptSync` y salt aleatorio.
4. **Sistema de Notificaciones Silenciosas:** Servicio de email en segundo plano (`src/lib/email.ts`) que simula el despacho de correos formateados a la consola de terminal (individuales y broadcast institucional).

---

## 2. STACK TECNOLÓGICO Y DEPENDENCIAS

```json
{
  "framework": "Next.js 14.2.20 (App Router)",
  "language": "TypeScript 5.7.2",
  "styling": "Tailwind CSS 3.4.16 + PostCSS + Autoprefixer",
  "database": "SQLite (archivo: prisma/dev.db)",
  "orm": "Prisma 5.22.0 (@prisma/client)",
  "icons": "Lucide React 0.468.0",
  "charts": "Recharts 2.13.3",
  "utilities": "clsx, tailwind-merge, date-fns"
}
```

---

## 3. MODELOS DE DATOS (PRISMA ORM)

Ubicación del esquema: `prisma/schema.prisma`  
*Nota técnica:* Debido a que SQLite no soporta tipos `enum` nativos de Prisma, todos los roles, estados y prioridades se modelan como `String`, validados a nivel de aplicación mediante TypeScript (`src/lib/types.ts`).

### Esquema Prisma Completo:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL") // file:./dev.db
}

model User {
  id              String          @id @default(uuid())
  name            String
  email           String          @unique
  password        String
  role            String          @default("USUARIO") // "ADMIN" | "TECNICO" | "USUARIO"
  department      String?
  avatar          String?
  ticketsCreated  Ticket[]        @relation("TicketAuthor")
  ticketsAssigned Ticket[]        @relation("TicketAssignee")
  comments        TicketComment[]
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt
}

model Category {
  id          String   @id @default(uuid())
  name        String   @unique
  description String?
  icon        String?
  tickets     Ticket[]
  createdAt   DateTime @default(now())
}

model Ticket {
  id             String          @id @default(uuid())
  ticketNumber   String          @unique // Ej: TCK-1001
  title          String
  description    String
  priority       String          @default("MEDIA") // "BAJA" | "MEDIA" | "ALTA" | "CRITICA"
  status         String          @default("ABIERTO") // "ABIERTO" | "ASIGNADO" | "EN_PROCESO" | "EN_ESPERA" | "RESUELTO" | "CERRADO"
  
  categoryId     String
  category       Category        @relation(fields: [categoryId], references: [id])
  
  authorId       String
  author         User            @relation("TicketAuthor", fields: [authorId], references: [id])
  
  assignedToId   String?
  assignedTo     User?           @relation("TicketAssignee", fields: [assignedToId], references: [id])
  
  solutionNotes  String?
  comments       TicketComment[]
  
  createdAt      DateTime        @default(now())
  updatedAt      DateTime        @updatedAt
  resolvedAt     DateTime?
}

model TicketComment {
  id         String   @id @default(uuid())
  ticketId   String
  ticket     Ticket   @relation(fields: [ticketId], references: [id], onDelete: Cascade)
  userId     String
  user       User     @relation(fields: [userId], references: [id])
  message    String
  isInternal Boolean  @default(false) // Notas privadas exclusivas para Técnicos/Admin
  createdAt  DateTime @default(now())
}
```

---

## 4. MATRIZ DE ROLES Y REGLAS DE NEGOCIO (RBAC)

| Módulo / Capacidad | ADMIN (Jefatura) | TECNICO (Soporte) | USUARIO (Docente / Personal) |
|---|---|---|---|
| **Dashboard Principal (`/`)** | Métricas globales, gráficas y tickets críticos | Métricas de trabajo y tickets en proceso | Panel de autoservicio personal ("Mi Panel") |
| **Tablero Kanban (`/kanban`)** | Acceso total con drag-and-drop | Acceso total con drag-and-drop | 🚫 **Bloqueado** (redirige o mensaje de acceso restringido) |
| **Listado Tickets (`/tickets`)** | Ve todos los tickets del campus | Ve todos los tickets del campus | Solo ve **sus tickets** + **Alertas de Campus** |
| **Emisión Ticket (`/tickets/nuevo`)** | A su nombre, en nombre de otro o Alerta Campus | A su nombre o a nombre de un docente | Solo a su nombre |
| **Auto-asignación** | Puede asignar a cualquier técnico | Botón "Asignármelo a mí" directo | 🚫 No permitido |
| **Notas Internas en Tickets** | Puede leer y escribir notas internas | Puede leer y escribir notas internas | 🚫 Ocultas por backend (`isInternal: false`) |
| **Directorio (`/usuarios`)** | Ve todos los usuarios y sus roles | Ve todos los usuarios y sus roles | Solo ve su perfil + la lista de Técnicos |
| **Alertas de Campus** | Emite tickets con prefijo `[ALERTA CAMPUS]` | 🚫 Solo reportes operativos estándar | Recibe banner ámbar y correo broadcast |

### ⚠️ Regla Crítica de Filtrado en Backend (`src/app/api/tickets/route.ts`):
Para el rol `USUARIO`, la consulta de tickets utiliza una cláusula `OR` combinada:
```typescript
if (currentUser?.role === 'USUARIO') {
  whereClause.OR = [
    { authorId: currentUser.id },
    { title: { contains: '[ALERTA CAMPUS]' } } // Alertas visibles para todos
  ];
}
```
Si el usuario además ejecuta una búsqueda (`?search=...`), se combinan con `whereClause.AND` para no sobreescribir el filtro de seguridad.

---

## 5. ESTRUCTURA DE ARCHIVOS DEL PROYECTO

```text
c:\Users\Javier\Proyecto future 5 to\
├── prisma/
│   ├── dev.db                  # Base de datos SQLite
│   ├── schema.prisma           # Esquema de entidades y relaciones
│   └── seed.js                 # Semilla de datos con contraseñas seguras hasheadas
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts       # POST: Valida credenciales y genera cookie
│   │   │   │   ├── logout/route.ts      # POST: Limpia la cookie de sesión
│   │   │   │   ├── me/route.ts          # GET: Rehidrata el usuario actual
│   │   │   │   └── register/route.ts    # POST: Registro de nuevos usuarios
│   │   │   ├── categories/route.ts      # GET: Listado de categorías
│   │   │   ├── stats/route.ts           # GET: Métricas e indicadores del dashboard
│   │   │   ├── tickets/
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── comments/route.ts# POST: Agregar comentarios / notas internas
│   │   │   │   │   └── route.ts         # GET (detalle protegido), PATCH (estados)
│   │   │   │   └── route.ts             # GET (listado RBAC), POST (creación + email)
│   │   │   └── users/route.ts           # GET: Directorio adaptativo según rol
│   │   ├── kanban/page.tsx              # Tablero visual por columnas de estado
│   │   ├── login/page.tsx               # Pantalla de acceso con botones demo
│   │   ├── registro/page.tsx            # Formulario de registro con selector de rol
│   │   ├── tickets/
│   │   │   ├── [id]/page.tsx            # Detalle, historial, comentarios y resolución
│   │   │   ├── nuevo/page.tsx           # Creación guiada de incidencias
│   │   │   └── page.tsx                 # Tabla con filtros, estados y búsqueda
│   │   ├── usuarios/page.tsx            # Directorio institucional de contactos
│   │   ├── globals.css                  # Estilos Tailwind globales
│   │   ├── layout.tsx                   # Layout principal (AuthContext, Sidebar, Navbar)
│   │   └── page.tsx                     # Dashboard dual (Docente vs TI/Admin)
│   ├── components/
│   │   ├── Navbar.tsx                   # Barra superior con datos de sesión y logout
│   │   ├── Sidebar.tsx                  # Menú lateral adaptativo por rol RBAC
│   │   └── TicketBadge.tsx              # Insignias de colores para estados y prioridades
│   ├── context/
│   │   └── AuthContext.tsx              # Estado global de usuario, login y logout
│   └── lib/
│       ├── auth.ts                      # Criptografía: scryptSync, cookies HMAC
│       ├── email.ts                     # Servicio de notificaciones (consola en segundo plano)
│       ├── prisma.ts                    # Instancia singleton de PrismaClient
│       └── types.ts                     # Definiciones de TypeScript
├── .env                                 # DATABASE_URL="file:./dev.db"
├── package.json                         # Scripts y dependencias
├── tailwind.config.ts                   # Configuración de estilos y tema
└── HANDOFF.md                           # Este documento técnico
```

---

## 6. SISTEMA DE AUTENTICACIÓN Y SEGURIDAD (`src/lib/auth.ts`)

- **Hash de Contraseñas:**  
  `crypto.scryptSync(password, salt, 64)`. El formato guardado en DB es `salt:derivedKeyHex`.
- **Sesión de Usuario:**  
  Cookie HTTP-only llamada `auth_session`. Contiene el payload `{ id, email, role, name, exp }` firmado con HMAC-SHA256 usando un `SECRET_KEY`.
- **Verificación en Servidor:**  
  La función helper `getCurrentUserFromCookie()` extrae el usuario actual en cualquier API route o Server Component sin necesidad de bibliotecas de terceros como NextAuth.

---

## 7. CUENTAS DE DEMOSTRACIÓN (SEED DATA)

Todas las cuentas vienen preconfiguradas con la contraseña: **`123`**

| Rol | Nombre | Correo Electrónico | Departamento |
|---|---|---|---|
| **ADMIN** | Ing. Roberto Silva | `admin@soporte.edu` | Jefatura de TI |
| **TECNICO** | Carlos Mendoza | `carlos.tecnico@soporte.edu` | Soporte y Hardware |
| **TECNICO** | Ana Gómez | `ana.tecnico@soporte.edu` | Redes y Telecomunicaciones |
| **USUARIO** | Dra. María Torres | `maria.docente@soporte.edu` | Facultad de Ingeniería |
| **USUARIO** | Javier Pérez | `javier.usuario@soporte.edu` | Laboratorio de Computación 3 |

---

## 8. COMANDOS DE INICIALIZACIÓN RÁPIDA

Ejecutar en la terminal del proyecto (`c:\Users\Javier\Proyecto future 5 to\`):

```bash
# 1. Generar cliente de Prisma
npm run prisma:generate

# 2. Sincronizar esquema con la base de datos SQLite local
npm run prisma:push

# 3. Insertar datos de prueba universitarios
npm run prisma:seed

# 4. Iniciar el servidor de desarrollo
npm run dev
```
La aplicación estará disponible en `http://localhost:3000`.

---

## 9. ESTADO ACTUAL Y TAREAS PENDIENTES INMEDIATAS

### ✅ Logros Recientes:
1. **Fix RBAC en Alertas de Campus:** Se corrigió `src/app/api/tickets/route.ts` para que los docentes vean tanto sus tickets como las alertas emitidas por el Administrador.
2. **Fix de colisión OR/AND:** La búsqueda con filtro de texto (`?search=...`) ya no sobreescribe la regla de visibilidad del rol `USUARIO`.

3. **Aislamiento de Impresión y Descarga en PDF (`TicketVoucher.tsx`):** Al descargar el PDF o imprimir, ya no sale todo el marco de la página web (menú lateral, barra superior, comentarios ni botones), sino única y exclusivamente el recuadro oficial del ticket con toda la información del formulario completada previamente, además de vista previa en pantalla.
4. **Rebranding Completo a "UniTicket":**
   - Implementación del nuevo isotipo vectorial SVG con la **"U" y el check integrado** ([`src/components/UniTicketLogo.tsx`](file:///c:/Users/Javier/Proyecto%20future%205%20to/src/components/UniTicketLogo.tsx)).
   - Colores y tipografía corporativos: **Uni** en azul institucional (`#0066cc`), **Ticket** en gris pizarra y subtítulo *"Soporte Universitario"*.
   - Integrado en Sidebar, Navbar, Login, comprobantes de ticket, metadatos y servicio de emails.

5. **Asignación Automática Inteligente de Tickets por Categoría (17 de Septiembre de 2026):**
   - **Qué se modificó:**
     * **Modelado Prisma (`prisma/schema.prisma` y `prisma/seed.js`):** Se introdujo el campo `defaultAssigneeId` y la relación `defaultAssignee` en la entidad `Category`, vinculada con `User` (`specialistCategories`). Se actualizaron los datos semilla vinculando cada área con su especialista (ej. Hardware e Impresoras -> Carlos Mendoza; Redes e Internet y Accesos -> Ana Gómez).
     * **Tipado TypeScript (`src/lib/types.ts`):** Se actualizó la interfaz `Category` con las propiedades `defaultAssigneeId` y `defaultAssignee`.
     * **Endpoint de Categorías (`src/app/api/categories/route.ts`):** Consulta enriquecida que mapea el técnico especialista por clave foránea y heurística departamental en `GET`, e incorpora método `PATCH` para parametrización administrativa.
     * **Motor de Enrutamiento en Creación (`src/app/api/tickets/route.ts`):** Lógica inteligente en `POST` que detecta si el ticket no tiene técnico asignado manualmente. Enruta de inmediato al especialista correspondiente y, si no existiese uno asignado, ejecuta un algoritmo de balanceo de carga derivando la incidencia al técnico con menor cantidad de tickets abiertos/en proceso. Adicionalmente, inserta un comentario de trazabilidad y auditoría interna (`🤖 Asignación automática: Incidencia derivada al especialista...`).
     * **Experiencia de Usuario Reactiva (`src/app/tickets/nuevo/page.tsx`):** Al seleccionar una categoría se despliega un badge interactivo informando quién es el especialista de dicha área. El selector de técnico preselecciona `🤖 Asignación Automática Inteligente (Recomendado)` mostrando el nombre del especialista, manteniendo la flexibilidad de asignación manual para personal administrativo/técnico.
   - **Por qué es un hito importante:**
     * **Eliminación del cuello de botella en triaje:** Las incidencias docentes ya no quedan estancadas esperando que un administrador las revise y asigne manualmente; pasan directamente a estado `ASIGNADO` con el especialista adecuado.
     * **Optimización de SLA y Balanceo de Carga:** Garantiza que los problemas de redes los atienda de inmediato el personal de telecomunicaciones y los fallos de hardware el personal de soporte físico, recurriendo al balanceo equitativo si los especialistas tienen sobrecarga.

6. **Corrección de Error de Compilación y ChunkLoadError (Noviembre de 2026):**
   - **Causa Raíz:** Se produjo un error de tipado estricto en [`src/components/TicketBadge.tsx`](file:///c:/Users/Javier/Proyecto%20future%205%20to/src/components/TicketBadge.tsx) (`Type error: Property 'text' is missing in type...`), lo cual hacía colapsar el proceso de compilación de chunks de Webpack en Next.js y provocaba que el navegador arrojara `ChunkLoadError: Loading chunk app/layout failed (timeout)` al no responder el servidor a la petición de `layout.js`.
   - **Solución Aplicada:**
     * Se normalizó el tipado de `PriorityBadge` en `TicketBadge.tsx` a `Record<TicketPriority, { label: string; bg: string }>`.
     * Se definió explícitamente `export const dynamic = 'force-dynamic'` en las rutas API dependientes de cookies y base de datos SQLite (`/api/auth/me`, `/api/stats`, `/api/users`, `/api/categories`, `/api/tickets`) para garantizar una generación limpia sin advertencias de Dynamic Server Usage.
     * Se verificó la integridad total con `npx tsc --noEmit` y `npm run build` exitosos.

### ⏳ Próximas Tareas en Roadmap:
1. ✅ **Asignación automática de tickets por categoría:** *Completado el 17 de Septiembre de 2026.*
2. **Mejoras en el canal de correo:** Configurar transporte SMTP real opcional si se requiere salida a servidores de correo institucional además de la consola.

