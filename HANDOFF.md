# 📘 DOCUMENTO TÉCNICO DE HANDOFF - MEDITICKET (SOPORTE TI HOSPITALARIO)

> **Destinatario:** Nuevo Agente / Modelo en Google Antigravity IDE  
> **Última Actualización:** 9 de Diciembre de 2026  
> **Proyecto:** Sistema Hospitalario de Gestión de Incidencias y Soporte Técnico (**MediTicket**)  
> **Ruta Local del Workspace:** `c:\Users\Javier\Proyecto future 5 to\`  
> **Entorno:** Windows 10/11, Node.js v20+, SQLite (Prisma ORM)

---

## 1. RESUMEN EJECUTIVO Y OBJETIVO DEL SISTEMA

**MediTicket** es una aplicación web integral desarrollada para la gestión de incidencias, solicitudes y soporte técnico en instalaciones hospitalarias.

Permite canalizar requerimientos tecnológicos de médicos, enfermería, urgencias, UCI, laboratorios clínicos y áreas administrativas, gestionados por el Departamento de Tecnología (TI Hospitalaria) y supervisados por la Jefatura de TI.

### Pilares Fundamentales del Proyecto:
1. **Zero-Setup DB:** Uso exclusivo de **SQLite** mediante Prisma ORM (`prisma/dev.db`) para ejecución inmediata con Node.js.
2. **Control de Acceso Basado en Roles (RBAC Estricto):** La interfaz y los endpoints de API adaptan su comportamiento y visibilidad según 3 roles: `ADMIN`, `TECNICO` y `USUARIO` (Personal Clínico / Administrativo).
3. **Autenticación Nativa Robusta:** Implementación de sesión mediante cookies seguras HTTP-only (`auth_session`), firmado criptográfico HMAC y contraseñas hasheadas con `crypto.scryptSync` y salt aleatorio.
4. **Sistema de Notificaciones Silenciosas:** Servicio de email en segundo plano (`src/lib/email.ts`) que despacha correos formateados a la consola de terminal (individuales y broadcast hospitalario).

---

## 2. STACK TECNOLÓGICO Y DEPENDENCIAS

```json
{
  "framework": "Next.js 14.2.35 (App Router)",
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

Entidades principales: `User`, `Category` (con `defaultAssigneeId` para enrutamiento automático al especialista), `Ticket` y `TicketComment`.

---

## 4. MATRIZ DE ROLES Y REGLAS DE NEGOCIO (RBAC)

| Módulo / Capacidad | ADMIN (Jefatura TI) | TECNICO (Soporte TI) | USUARIO (Personal Clínico / Admin) |
|---|---|---|---|
| **Dashboard Principal (`/`)** | Métricas globales, gráficas y tickets críticos | Métricas de trabajo y tickets en proceso | Panel de autoservicio personal ("Mi Panel") |
| **Tablero Kanban (`/kanban`)** | Acceso total por columnas de estado | Acceso total por columnas de estado | 🚫 **Bloqueado** (mensaje de acceso restringido) |
| **Listado Tickets (`/tickets`)** | Ve todos los tickets del hospital | Ve todos los tickets del hospital | Solo ve **sus tickets** + **Alertas del Hospital** |
| **Emisión Ticket (`/tickets/nuevo`)** | A su nombre, en nombre de personal clínico o Alerta Hospital | A su nombre o a nombre de un área clínica | Solo a su nombre |
| **Auto-asignación** | Puede asignar a cualquier técnico | Botón "Asignármelo a mí" directo | 🚫 No permitido |
| **Notas Internas en Tickets** | Puede leer y escribir notas internas | Puede leer y escribir notas internas | 🚫 Ocultas por backend (`isInternal: false`) |
| **Directorio (`/usuarios`)** | Ve todo el personal y roles | Ve todo el personal y roles | Solo ve su perfil + equipo TI de guardia |
| **Alertas del Hospital** | Emite tickets con prefijo `[ALERTA HOSPITAL]` | 🚫 Solo reportes operativos estándar | Recibe banner ámbar y correo broadcast |

### ⚠️ Regla Crítica de Filtrado en Backend (`src/app/api/tickets/route.ts`):
Para el rol `USUARIO`, la consulta de tickets utiliza una cláusula `OR` combinada:
```typescript
if (currentUser?.role === 'USUARIO') {
  whereClause.OR = [
    { authorId: currentUser.id },
    { title: { contains: '[ALERTA HOSPITAL]' } } // Alertas visibles para todo el hospital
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
│   └── seed.js                 # Semilla de datos hospitalarios con contraseñas hasheadas
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts       # POST: Valida credenciales y genera cookie
│   │   │   │   ├── logout/route.ts      # POST: Limpia la cookie de sesión
│   │   │   │   ├── me/route.ts          # GET: Rehidrata el usuario actual (force-dynamic)
│   │   │   │   └── register/route.ts    # POST: Registro de nuevos usuarios
│   │   │   ├── categories/route.ts      # GET/PATCH: Categorías hospitalarias y especialistas
│   │   │   ├── stats/route.ts           # GET: Métricas e indicadores del dashboard
│   │   │   ├── tickets/
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── comments/route.ts# POST: Agregar comentarios / notas internas
│   │   │   │   │   └── route.ts         # GET (detalle protegido), PATCH (estados)
│   │   │   │   └── route.ts             # GET (listado RBAC), POST (creación + enrutamiento + email)
│   │   │   └── users/route.ts           # GET: Directorio hospitalario
│   │   ├── kanban/page.tsx              # Tablero visual por columnas de estado
│   │   ├── login/page.tsx               # Pantalla de acceso con cuentas demo hospitalarias
│   │   ├── registro/page.tsx            # Formulario de registro con selector de rol y servicio
│   │   ├── tickets/
│   │   │   ├── [id]/page.tsx            # Detalle, historial, comentarios y boleta PDF
│   │   │   ├── nuevo/page.tsx           # Creación guiada de incidencias hospitalarias
│   │   │   └── page.tsx                 # Tabla con filtros, estados y búsqueda
│   │   ├── usuarios/page.tsx            # Directorio hospitalario de contactos TI y personal
│   │   ├── globals.css                  # Estilos Tailwind globales
│   │   ├── layout.tsx                   # Layout principal (AuthContext, Sidebar, Navbar)
│   │   └── page.tsx                     # Dashboard dual (Personal Clínico vs TI/Admin)
│   ├── components/
│   │   ├── MediTicketLogo.tsx           # Isotipo vectorial SVG (cruz médica + check) y marca MediTicket
│   │   ├── Navbar.tsx                   # Barra superior con datos de sesión y logout
│   │   ├── Sidebar.tsx                  # Menú lateral adaptativo por rol RBAC
│   │   ├── TicketBadge.tsx              # Insignias de colores para estados y prioridades
│   │   └── TicketVoucher.tsx            # Comprobante oficial imprimible / PDF aislado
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

## 6. CUENTAS DE DEMOSTRACIÓN (SEED DATA)

Todas las cuentas vienen preconfiguradas con la contraseña: **`123`**

| Rol | Nombre | Correo Electrónico | Servicio / Área |
|---|---|---|---|
| **ADMIN** | Ing. Roberto Silva | `admin@hospital.org` | Sótano 3 — Jefatura y Administración TI |
| **TECNICO** | Carlos Mendoza | `carlos.tecnico@hospital.org` | Sótano 1 — Soporte Técnico TI |
| **TECNICO** | Ana Gómez | `ana.tecnico@hospital.org` | Sótano 1 — Soporte Técnico TI |
| **USUARIO** | Dra. María Torres | `maria.medica@hospital.org` | Urgencias y Triaje |
| **USUARIO** | Lic. Javier Pérez | `javier.enfermeria@hospital.org` | Estación de Enfermería - UCI |

---

## 7. COMANDOS DE INICIALIZACIÓN RÁPIDA

Ejecutar en la terminal del proyecto (`c:\Users\Javier\Proyecto future 5 to\`):

```bash
# 1. Generar cliente de Prisma
npm run prisma:generate

# 2. Sincronizar esquema con la base de datos SQLite local
npm run prisma:push

# 3. Insertar datos de prueba hospitalarios
npm run prisma:seed

# 4. Iniciar el servidor de desarrollo
npm run dev
```
La aplicación estará disponible en `http://localhost:3000`.

---

## 8. HISTORIAL DE HITOS RECIENTES

1. **Aislamiento de Impresión y Descarga en PDF (`TicketVoucher.tsx`):** Vista previa e impresión limpia únicamente del comprobante oficial de incidencia.
2. **Asignación Automática Inteligente por Categoría:** Enrutamiento inmediato al especialista TI correspondiente y balanceo de carga automático con trazabilidad en comentarios.
3. **Corrección de Error de Compilación y ChunkLoadError:** Corrección de tipado en `TicketBadge.tsx` y declaración `export const dynamic = 'force-dynamic'` en las rutas API.
4. **Migración Integral al Ámbito Hospitalario y Rebranding a "MediTicket" (9 de Diciembre de 2026):**
   - Nuevo isotipo SVG hospitalario (cruz médica con sello check clínico) en [`src/components/MediTicketLogo.tsx`](file:///c:/Users/Javier/Proyecto%20future%205%20to/src/components/MediTicketLogo.tsx) y subtítulo *"Soporte TI Hospitalario"*.
   - Actualización completa de textos, roles, alertas de contingencia (`[ALERTA HOSPITAL]`), correos institucionales (`@hospital.org`), categorías clínicas (Hardware y Equipos Clínicos, Redes y Conectividad Hospitalaria, Sistemas Clínicos HIS/HCE, Cuentas y Accesos Clínicos, Impresoras/Etiquetadoras) y datos semilla hospitalarios.
   - Mejora de visibilidad RBAC para que el personal clínico también pueda abrir el detalle de alertas generales `[ALERTA HOSPITAL]`.

5. **Control de Autorización de Roles y Catálogo Fijo de Áreas Hospitalarias (9 de Diciembre de 2026):**
   - **Blindaje de registro público (`/registro` y `POST /api/auth/register`):** El backend fuerza siempre `role: 'USUARIO'` (bloqueando auto-asignación de roles privilegiados) y el formulario utiliza un selector controlado de áreas hospitalarias (`src/lib/hospitalAreas.ts`) + opción *"Otra"*.
   - **Autorización exclusiva de `ADMIN` (`POST /api/users`, `PATCH /api/users/[id]` y `/usuarios`):** Solo un Administrador autenticado puede dar de alta nuevas cuentas con rol `TECNICO` / `ADMIN` / `USUARIO` o modificar el rol de usuarios existentes, con validación de sesión en backend.
   - **Claridad de categoría TI:** Renombrado de categoría a *"Computadoras y Estaciones de Trabajo"* para distinguir claramente el soporte de equipos informáticos del equipamiento biomédico.

6. **Estructura Real de Ubicaciones TI (Sótano 3 y Sótano 1) + Balanceo Equitativo y Botón "Tomar ticket" (9 de Diciembre de 2026):**
   - **Dos áreas oficiales del Departamento de TI (`src/lib/hospitalAreas.ts`):** `Sótano 3 — Jefatura y Administración TI` para `ADMIN` y `Sótano 1 — Soporte Técnico TI` como espacio compartido para todos los `TECNICO`.
   - **Sincronización automática de ubicación:** Al crear o cambiar el rol de un usuario en `/usuarios` (`POST /api/users` y `PATCH /api/users/[id]`), la ubicación TI se asigna automáticamente a Sótano 3 o Sótano 1.
   - **Balanceo equitativo en Sótano 1 (`POST /api/tickets` y `GET /api/categories`):** Los tickets nuevos sin asignación manual se derivan automáticamente al técnico de Sótano 1 con menor cantidad de tickets activos.
   - **Botón rápido "Tomar ticket":** Disponible en `/tickets`, `/kanban` y `/tickets/[id]` para que cualquier técnico libre en Sótano 1 pueda auto-asignarse un caso en un solo clic.

7. **Ampliación de Categorías Reales e Instrumentos de Levantamiento SIG (9 de Diciembre de 2026):**
   - **Catálogo de 6 categorías reales en `prisma/seed.js`:** Computadoras y Monitores, Periféricos e Impresoras (mouse, teclado, etiquetadoras), Red/Wi-Fi y Puntos de Acceso (repetidores inalámbricos), Telefonía Interna y Extensiones, Sistema Operativo y Software (activación de Windows, HIS/HCE, PACS) y Cuentas y Accesos Clínicos.
   - **Paquete de levantamiento académico SIG (`docs/Instrumentos_Levantamiento_SIG_MediTicket.docx`):** Documento Word profesional con 4 instrumentos listos para imprimir y aplicar (Entrevista Jefatura TI Sótano 3, Entrevista Técnicos Sótano 1, Encuesta con casillas/escala Likert para personal hospitalario y Bitácora piloto de campo para medir el cuello de botella).

8. **Clasificador Inteligente Local en Tiempo Real por Palabras Clave (9 de Diciembre de 2026):**
   - **Motor de reglas (`src/lib/ticketClassifier.ts`):** Sistema experto 100 % local y offline con normalización de texto en español (sin depender de acentos ni APIs externas). Reconoce fallas reales del hospital (red/Wi-Fi/repetidores, monitores/PCs, mouse/teclado/impresoras, telefonía interna, activación de Windows/HIS y cuentas/accesos).
   - **Integración reactiva en `/tickets/nuevo`:** Reordenó el formulario para escribir título y descripción primero, desplegando en tiempo real el panel *Asistente Inteligente de Clasificación* con palabras clave detectadas, auto-selección de categoría y prioridad (respetando cambios manuales del usuario) y consejos de verificación rápida antes de enviar.

### ⏳ Próximas Tareas en Roadmap:
1. **Mejoras en el canal de correo:** Configurar transporte SMTP real opcional si se requiere salida a servidores de correo hospitalario además de la consola.
