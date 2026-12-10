# 🏥 MediTicket - Sistema Hospitalario de Gestión de Incidencias y Soporte TI

Plataforma web integral desarrollada con **Next.js 14**, **Prisma ORM** y **SQLite** para la gestión, canalización y resolución de incidencias tecnológicas en instalaciones hospitalarias (estaciones de enfermería, consultorios, urgencias, UCI, laboratorio clínico y sistemas HIS/HCE).

---

## 🚀 Características Principales

- **Control de Acceso Basado en Roles (RBAC):**
  - **ADMIN (Jefatura de TI Hospitalaria):** Panel de control analítico, métricas globales, directorio de personal, asignación de técnicos y emisión de alertas de contingencia hospitalaria.
  - **TECNICO (Soporte Técnico TI):** Tablero Kanban interactivo, filtros de trabajo, autoasignación y gestión de notas internas de diagnóstico y resolución.
  - **USUARIO (Personal Clínico / Administrativo):** Panel de autoservicio intuitivo, creación asistida de tickets con previsualización e impresión de comprobante oficial en PDF y seguimiento en tiempo real.
- **Clasificación Automática en Tiempo Real (Sistema Experto Local):** Analiza palabras clave mientras el usuario redacta el título o la descripción (*"no hay internet"*, *"monitor no prende"*, *"activar Windows"*, *"mouse"*, *"teléfono sin tono"*, *"repetidor Wi-Fi"*) para seleccionar automáticamente la categoría, sugerir prioridad y mostrar consejos rápidos de verificación previa, funcionando 100 % sin conexión externa.
- **Balanceo Equitativo en Sótano 1 + Botón "Tomar ticket":** Todo el equipo de Soporte Técnico comparte espacio en **Sótano 1** (con Jefatura TI en **Sótano 3**). Las incidencias se asignan automáticamente al técnico con menor carga activa y cualquier compañero libre puede tomar un ticket en 1 clic desde `/tickets`, `/kanban` o el detalle del ticket.
- **Alertas de Contingencia Hospitalaria:** Canal prioritario (`[ALERTA HOSPITAL]`) para avisos críticos de red clínica, servidores o sistema de Historia Clínica Electrónica con visibilidad global para todo el hospital.
- **Zero-Setup Database:** Base de datos embebida con SQLite a través de Prisma ORM, sin requerir servidores de bases de datos externos.
- **Autenticación Nativa Segura y Autorización de Roles:** Sesiones basadas en cookies HTTP-only con firmado criptográfico HMAC, contraseñas hasheadas con `crypto.scryptSync`, registro público restringido únicamente a personal solicitante (`USUARIO`) con catálogo fijo de áreas hospitalarias, y creación/promoción de `TECNICO` y `ADMIN` autorizada exclusivamente por la Jefatura de TI desde `/usuarios`.

---

## 🛠️ Stack Tecnológico

- **Frontend & Backend:** [Next.js 14 (App Router)](https://nextjs.org/)
- **Lenguaje:** [TypeScript](https://www.typescriptlang.org/)
- **Estilos:** [Tailwind CSS](https://tailwindcss.com/)
- **Iconografía:** [Lucide React](https://lucide.dev/)
- **Gráficos & Métricas:** [Recharts](https://recharts.org/)
- **Base de Datos & ORM:** SQLite + [Prisma](https://www.prisma.io/)

---

## 📦 Instalación y Puesta en Marcha

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Generar cliente de Prisma y sincronizar la base de datos local:**
   ```bash
   npm run prisma:generate
   npm run prisma:push
   ```

3. **Cargar datos de prueba hospitalarios:**
   ```bash
   npm run prisma:seed
   ```

4. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

---

## 👥 Cuentas de Demostración (Seed Data)

Todas las cuentas vienen preconfiguradas con la contraseña: **`123`**

| Rol | Nombre | Correo Electrónico | Servicio / Área |
|---|---|---|---|
| **ADMIN** | Ing. Roberto Silva | `admin@hospital.org` | Sótano 3 — Jefatura y Administración TI |
| **TECNICO** | Carlos Mendoza | `carlos.tecnico@hospital.org` | Sótano 1 — Soporte Técnico TI |
| **TECNICO** | Ana Gómez | `ana.tecnico@hospital.org` | Sótano 1 — Soporte Técnico TI |
| **USUARIO** | Dra. María Torres | `maria.medica@hospital.org` | Urgencias y Triaje |
| **USUARIO** | Lic. Javier Pérez | `javier.enfermeria@hospital.org` | Estación de Enfermería - UCI |

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.
