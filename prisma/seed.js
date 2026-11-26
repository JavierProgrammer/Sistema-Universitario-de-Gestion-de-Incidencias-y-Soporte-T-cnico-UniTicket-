const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

async function main() {
  console.log('🌱 Inicializando datos de prueba para el sistema universitario...');

  // Limpiar base de datos
  await prisma.ticketComment.deleteMany({});
  await prisma.ticket.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  const defaultHashedPassword = hashPassword('123');

  // 1. Crear Usuarios de prueba
  const admin = await prisma.user.create({
    data: {
      name: 'Ing. Roberto Silva (Admin)',
      email: 'admin@soporte.edu',
      password: defaultHashedPassword,
      role: 'ADMIN',
      department: 'Jefatura de TI',
    },
  });

  const tecnico1 = await prisma.user.create({
    data: {
      name: 'Carlos Mendoza (Técnico)',
      email: 'carlos.tecnico@soporte.edu',
      password: defaultHashedPassword,
      role: 'TECNICO',
      department: 'Soporte y Hardware',
    },
  });

  const tecnico2 = await prisma.user.create({
    data: {
      name: 'Ana Gómez (Técnica)',
      email: 'ana.tecnico@soporte.edu',
      password: defaultHashedPassword,
      role: 'TECNICO',
      department: 'Redes y Telecomunicaciones',
    },
  });

  const usuario1 = await prisma.user.create({
    data: {
      name: 'Javier Pérez (Solicitante)',
      email: 'javier.usuario@soporte.edu',
      password: defaultHashedPassword,
      role: 'USUARIO',
      department: 'Laboratorio de Computación 3',
    },
  });

  const usuario2 = await prisma.user.create({
    data: {
      name: 'Dra. María Torres (Docente)',
      email: 'maria.docente@soporte.edu',
      password: defaultHashedPassword,
      role: 'USUARIO',
      department: 'Facultad de Ingeniería',
    },
  });

  // 2. Crear Categorías de Incidencias con Especialistas Asignados
  const catHardware = await prisma.category.create({
    data: {
      name: 'Hardware y Equipos',
      description: 'Problemas físicos en computadoras, monitores o componentes',
      icon: 'Monitor',
      defaultAssigneeId: tecnico1.id, // Carlos Mendoza - Especialista en Hardware
    },
  });

  const catRedes = await prisma.category.create({
    data: {
      name: 'Redes e Internet',
      description: 'Fallas de conexión Wi-Fi, cable de red o VPN institucional',
      icon: 'Wifi',
      defaultAssigneeId: tecnico2.id, // Ana Gómez - Especialista en Redes
    },
  });

  const catSoftware = await prisma.category.create({
    data: {
      name: 'Software y Licencias',
      description: 'Instalación de programas, errores de sistema operativo o suites de oficina',
      icon: 'Code2',
      defaultAssigneeId: tecnico1.id, // Soporte y Hardware / Software
    },
  });

  const catAccesos = await prisma.category.create({
    data: {
      name: 'Cuentas y Accesos',
      description: 'Restablecimiento de contraseñas, acceso al campus virtual o correos',
      icon: 'KeyRound',
      defaultAssigneeId: tecnico2.id, // Redes / Gestión de accesos
    },
  });

  const catImpresoras = await prisma.category.create({
    data: {
      name: 'Impresoras y Periféricos',
      description: 'Atasco de papel, tóner, configuración de escáneres',
      icon: 'Printer',
      defaultAssigneeId: tecnico1.id, // Hardware y Periféricos
    },
  });

  // 3. Crear Tickets de prueba con variedad de estados y prioridades
  const t1 = await prisma.ticket.create({
    data: {
      ticketNumber: 'TCK-1001',
      title: 'Pantalla azul recurrente en PC de Laboratorio 3',
      description: 'El equipo se reinicia abruptamente al abrir el software de simulación. Código de error: WHEA_UNCORRECTABLE_ERROR.',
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
      title: 'Sin acceso a internet en el aula B-204',
      description: 'El punto de acceso Wi-Fi no responde y los proyectores conectados en red no transmiten señal.',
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
      title: 'Solicitud de licencia de MATLAB para docentes',
      description: 'Se requiere activar la licencia institucional para el inicio del ciclo académico en las laptops docentes.',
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
      title: 'Impresora del departamento administrativo no jala papel',
      description: 'Se escucha un ruido de rodillos pero las hojas quedan trabadas en la bandeja inferior.',
      priority: 'BAJA',
      status: 'RESUELTO',
      categoryId: catImpresoras.id,
      authorId: usuario1.id,
      assignedToId: tecnico1.id,
      solutionNotes: 'Se reemplazaron los rodillos de alimentación (pickup rollers) y se limpió el sensor óptico. Equipo probado satisfactoriamente.',
      resolvedAt: new Date(),
    },
  });

  // 4. Comentarios y notas de seguimiento
  await prisma.ticketComment.create({
    data: {
      ticketId: t1.id,
      userId: tecnico1.id,
      message: 'He revisado los módulos de memoria RAM con MemTest86. Se detectaron sectores defectuosos en el slot 2. Procederé a reemplazo.',
      isInternal: false,
    },
  });

  await prisma.ticketComment.create({
    data: {
      ticketId: t1.id,
      userId: usuario1.id,
      message: 'Entendido, gracias por el seguimiento. Ese laboratorio tiene clase de programación mañana por la tarde.',
      isInternal: false,
    },
  });

  console.log('✅ Base de datos inicializada exitosamente.');
}

main()
  .catch((e) => {
    console.error('❌ Error en el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
