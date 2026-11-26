# 🎓 UniTicket - Sistema Universitario de Gestión de Incidencias y Soporte Técnico

Plataforma web integral desarrollada con **Next.js 14**, **Prisma ORM** y **SQLite** para la gestión, canalización y resolución de incidencias tecnológicas en el ámbito universitario.

---

## 🚀 Características Principales

- **Control de Acceso Basado en Roles (RBAC):**
  - **ADMIN (Jefatura de TI):** Panel de control analítico, métricas globales, gestión de usuarios, asignación de técnicos y emisión de alertas institucionales de campus.
  - **TECNICO (Soporte Técnico):** Tablero Kanban interactivo, filtros de trabajo, autoasignación y gestión de notas internas de resolución.
  - **USUARIO (Docentes / Personal Administrativo):** Panel de autoservicio intuitivo, creación asistida de tickets con previsualización e impresión de comprobante oficial en PDF y seguimiento en tiempo real.
- **Asignación Automática Inteligente:** Enrutamiento instantáneo por categoría de incidencia hacia el técnico especialista correspondiente y balanceo de carga automático.
- **Alertas Institucionales de Campus:** Canal prioritario para anuncios de cortes programados o incidencias críticas con visibilidad global.
- **Zero-Setup Database:** Base de datos embebida con SQLite a través de Prisma ORM, sin requerir servidores de bases de datos externos.
- **Autenticación Nativa Segura:** Sesiones basadas en cookies HTTP-only con firmado criptográfico HMAC y contraseñas hasheadas con `crypto.scryptSync`.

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

3. **Cargar datos de prueba universitarios:**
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

| Rol | Nombre | Correo Electrónico | Departamento |
|---|---|---|---|
| **ADMIN** | Ing. Roberto Silva | `admin@soporte.edu` | Jefatura de TI |
| **TECNICO** | Carlos Mendoza | `carlos.tecnico@soporte.edu` | Soporte y Hardware |
| **TECNICO** | Ana Gómez | `ana.tecnico@soporte.edu` | Redes y Telecomunicaciones |
| **USUARIO** | Dra. María Torres | `maria.docente@soporte.edu` | Facultad de Ingeniería |
| **USUARIO** | Javier Pérez | `javier.usuario@soporte.edu` | Laboratorio de Computación 3 |

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.
