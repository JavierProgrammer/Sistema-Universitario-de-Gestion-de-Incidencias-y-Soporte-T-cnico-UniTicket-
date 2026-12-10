const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

async function main() {
  console.log('🌱 Inicializando datos de prueba para el sistema hospitalario MediTicket...');

  // Limpiar base de datos
  await prisma.ticketComment.deleteMany({});
  await prisma.ticket.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  const defaultHashedPassword = hashPassword('123');

  // 1. Crear Usuarios de prueba hospitalarios
  const admin = await prisma.user.create({
    data: {
      name: 'Ing. Roberto Silva (Admin)',
      email: 'admin@hospital.org',
      password: defaultHashedPassword,
      role: 'ADMIN',
      department: 'Jefatura de TI Hospitalaria',
    },
  });

  const tecnico1 = await prisma.user.create({
    data: {
      name: 'Carlos Mendoza (Técnico)',
      email: 'carlos.tecnico@hospital.org',
      password: defaultHashedPassword,
      role: 'TECNICO',
      department: 'Soporte Técnico y Computadoras',
    },
  });

  const tecnico2 = await prisma.user.create({
    data: {
      name: 'Ana Gómez (Técnica)',
      email: 'ana.tecnico@hospital.org',
      password: defaultHashedPassword,
      role: 'TECNICO',
      department: 'Redes, Telecomunicaciones y Sistemas Clínicos',
    },
  });

  const usuario1 = await prisma.user.create({
    data: {
      name: 'Lic. Javier Pérez (Enfermería)',
      email: 'javier.enfermeria@hospital.org',
      password: defaultHashedPassword,
      role: 'USUARIO',
      department: 'Estación de Enfermería - UCI',
    },
  });

  const usuario2 = await prisma.user.create({
    data: {
      name: 'Dra. María Torres (Médico)',
      email: 'maria.medica@hospital.org',
      password: defaultHashedPassword,
      role: 'USUARIO',
      department: 'Urgencias y Triaje',
    },
  });

  // 2. Crear Categorías de Incidencias Informáticas Hospitalarias con Especialistas Asignados
  const catHardware = await prisma.category.create({
    data: {
      name: 'Computadoras y Estaciones de Trabajo',
      description: 'Fallas físicas en PCs, monitores, teclados, laptops y estaciones de enfermería o consultorios',
      icon: 'Monitor',
      defaultAssigneeId: tecnico1.id, // Carlos Mendoza - Especialista en Soporte Técnico y Computadoras
    },
  });

  const catRedes = await prisma.category.create({
    data: {
      name: 'Redes y Conectividad Hospitalaria',
      description: 'Fallas de conexión Wi-Fi clínica, puntos de red en salas, VPN o enlace de telecomunicaciones',
      icon: 'Wifi',
      defaultAssigneeId: tecnico2.id, // Ana Gómez - Especialista en Redes y Telecomunicaciones
    },
  });

  const catSoftware = await prisma.category.create({
    data: {
      name: 'Sistemas Clínicos y Software (HIS/HCE)',
      description: 'Errores en Historia Clínica Electrónica, sistema HIS, visor PACS o licencias de software',
      icon: 'Code2',
      defaultAssigneeId: tecnico1.id, // Soporte Técnico / Aplicaciones
    },
  });

  const catAccesos = await prisma.category.create({
    data: {
      name: 'Cuentas y Accesos Clínicos',
      description: 'Restablecimiento de contraseñas, permisos en Historia Clínica Electrónica o correo hospitalario',
      icon: 'KeyRound',
      defaultAssigneeId: tecnico2.id, // Redes y Sistemas Clínicos / Gestión de accesos
    },
  });

  const catImpresoras = await prisma.category.create({
    data: {
      name: 'Impresoras, Etiquetadoras y Periféricos',
      description: 'Impresoras de recetas, etiquetadoras de brazaletes/laboratorio, lectores de código de barras y escáneres',
      icon: 'Printer',
      defaultAssigneeId: tecnico1.id, // Soporte Técnico y Equipamiento
    },
  });

  // 3. Crear Tickets de prueba hospitalarios con variedad de estados y prioridades
  const t1 = await prisma.ticket.create({
    data: {
      ticketNumber: 'TCK-1001',
      title: 'Pantalla azul recurrente en estación de enfermería UCI',
      description: 'La terminal principal de la estación de enfermería en UCI se reinicia abruptamente al abrir el sistema de Historia Clínica Electrónica. Código de error: WHEA_UNCORRECTABLE_ERROR.',
      priority: 'ALTA',
      status: 'EN_PROCESO',
      categoryId: catHardware.id,
      authorId: usuario1.id,
      assignedToId: tecnico1.id,
    },
  });

  const t2 = await prisma.ticket.create({
    data: {
      ticketNumber: 'TCK-1002',
      title: 'Sin acceso a red ni Historia Clínica en Box de Urgencias 4',
      description: 'El punto de red y el acceso Wi-Fi clínico en el Box 4 de Urgencias no responden; el equipo médico no puede cargar evoluciones ni solicitar exámenes de laboratorio.',
      priority: 'CRITICA',
      status: 'ASIGNADO',
      categoryId: catRedes.id,
      authorId: usuario2.id,
      assignedToId: tecnico2.id,
    },
  });

  const t3 = await prisma.ticket.create({
    data: {
      ticketNumber: 'TCK-1003',
      title: 'Solicitud de acceso a visor PACS de Radiología para médicos de guardia',
      description: 'Se requiere habilitar la licencia y perfil de acceso al visor de imágenes diagnósticas PACS en las estaciones médicas del área de Urgencias y Triaje.',
      priority: 'MEDIA',
      status: 'ABIERTO',
      categoryId: catSoftware.id,
      authorId: usuario2.id,
      assignedToId: null,
    },
  });

  const t4 = await prisma.ticket.create({
    data: {
      ticketNumber: 'TCK-1004',
      title: 'Impresora de brazaletes y etiquetas en Admisión no avanza el rollo',
      description: 'Se escucha el motor de arrastre pero las etiquetas térmicas de identificación de pacientes quedan trabadas en el cabezal.',
      priority: 'BAJA',
      status: 'RESUELTO',
      categoryId: catImpresoras.id,
      authorId: usuario1.id,
      assignedToId: tecnico1.id,
      solutionNotes: 'Se limpió el cabezal térmico, se recalibró el sensor óptico de etiquetas y se reemplazó el rodillo de arrastre. Impresión de brazaletes verificada satisfactoriamente.',
      resolvedAt: new Date(),
    },
  });

  // 4. Comentarios y notas de seguimiento
  await prisma.ticketComment.create({
    data: {
      ticketId: t1.id,
      userId: tecnico1.id,
      message: 'He revisado los módulos de memoria RAM con MemTest86. Se detectaron sectores defectuosos en el slot 2. Procederé a reemplazo inmediato.',
      isInternal: false,
    },
  });

  await prisma.ticketComment.create({
    data: {
      ticketId: t1.id,
      userId: usuario1.id,
      message: 'Entendido, gracias por la pronta atención. Necesitamos esa estación operativa antes del cambio de guardia de las 19:00.',
      isInternal: false,
    },
  });

  console.log('✅ Base de datos hospitalaria inicializada exitosamente.');
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
