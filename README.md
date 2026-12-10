# MediTicket - Soporte TI Hospitalario

Aplicación web para gestionar incidencias y solicitudes de soporte técnico en instalaciones hospitalarias. Desarrollada con Next.js (App Router), TypeScript, Tailwind CSS, Prisma y SQLite.

## Funcionalidades principales

- Control de acceso por roles: Administrador (Jefatura TI en Sótano 3), Técnico (Soporte Técnico en Sótano 1) y Usuario (personal médico, de enfermería y administrativo).
- Registro público restringido a personal solicitante con selector de áreas del hospital; la creación y autorización de cuentas de Técnico y Administrador se realiza solo desde el panel del Administrador.
- Clasificación automática en tiempo real por palabras clave al redactar una incidencia, con sugerencia de categoría, prioridad y verificación previa.
- Balanceo automático de carga entre técnicos de Sótano 1 y botón rápido para tomar tickets desde la tabla, el tablero Kanban o el detalle.
- Tablero Kanban por estado, notas internas para el equipo técnico, alertas generales del hospital y comprobante imprimible en PDF.

## Requisitos e instalación

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Generar el cliente de Prisma, crear las tablas y cargar los datos iniciales:
   ```bash
   npm run prisma:generate
   npm run prisma:push
   npm run prisma:seed
   ```

3. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

La aplicación queda disponible en `http://localhost:3000`.

## Cuentas de prueba

Contraseña por defecto para todas las cuentas: `123`

| Rol | Nombre | Correo | Área / Ubicación |
|---|---|---|---|
| ADMIN | Ing. Roberto Silva | `admin@hospital.org` | Sótano 3 - Jefatura y Administración TI |
| TECNICO | Carlos Mendoza | `carlos.tecnico@hospital.org` | Sótano 1 - Soporte Técnico TI |
| TECNICO | Ana Gómez | `ana.tecnico@hospital.org` | Sótano 1 - Soporte Técnico TI |
| USUARIO | Dra. María Torres | `maria.medica@hospital.org` | Urgencias y Triaje |
| USUARIO | Lic. Javier Pérez | `javier.enfermeria@hospital.org` | UCI / Cuidados Intensivos |
