const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

const prisma = new PrismaClient();

// Genera el hash de contrasena usando scrypt con salt aleatorio
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

async function main() {
  console.log('Cargando datos iniciales en la base de datos...');

  // Limpia las tablas respetando el orden de llaves foraneas
  await prisma.ticketComment.deleteMany({});
  await prisma.ticket.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  const defaultHashedPassword = hashPassword('123');

  // Usuarios iniciales: Jefatura TI en Sotano 3, tecnicos en Sotano 1 y solicitantes de areas clinicas
  const admin = await prisma.user.create({
    data: {
      name: 'Ing. Roberto Silva (Admin)',
      email: 'admin@hospital.org',
      password: defaultHashedPassword,
      role: 'ADMIN',
      department: 'Sótano 3 - Jefatura y Administración TI',
    },
  });

  const tecnico1 = await prisma.user.create({
    data: {
      name: 'Carlos Mendoza (Técnico)',
      email: 'carlos.tecnico@hospital.org',
      password: defaultHashedPassword,
      role: 'TECNICO',
      department: 'Sótano 1 - Soporte Técnico TI',
    },
  });

  const tecnico2 = await prisma.user.create({
    data: {
      name: 'Ana Gómez (Técnica)',
      email: 'ana.tecnico@hospital.org',
      password: defaultHashedPassword,
      role: 'TECNICO',
      department: 'Sótano 1 - Soporte Técnico TI',
    },
  });

  const usuario1 = await prisma.user.create({
    data: {
      name: 'Lic. Javier Pérez (Enfermería)',
      email: 'javier.enfermeria@hospital.org',
      password: defaultHashedPassword,
      role: 'USUARIO',
      department: 'UCI / Cuidados Intensivos',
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

  // Categorias de soporte informatico del hospital
  const catHardware = await prisma.category.create({
    data: {
      name: 'Computadoras y Monitores',
      description: 'PCs que no encienden, monitor sin señal, pantalla azul, lentitud o fallas de hardware en estaciones de trabajo',
      icon: 'Monitor',
      defaultAssigneeId: null,
    },
  });

  const catPerifericos = await prisma.category.create({
    data: {
      name: 'Periféricos e Impresoras',
      description: 'Mouse o teclado dañado, impresoras atascadas o sin tóner, etiquetadoras de brazaletes, escáneres y cables',
      icon: 'Printer',
      defaultAssigneeId: null,
    },
  });

  const catRedes = await prisma.category.create({
    data: {
      name: 'Red, Wi-Fi y Puntos de Acceso',
      description: 'Repetidores / puntos de acceso inalámbricos sin señal, caídas de conexión, cableado de red o VPN hospitalaria',
      icon: 'Wifi',
      defaultAssigneeId: null,
    },
  });

  const catTelefonia = await prisma.category.create({
    data: {
      name: 'Telefonía Interna y Extensiones',
      description: 'Teléfonos sin tono, fallas en extensiones internas del hospital, auriculares o configuración de anexos',
      icon: 'Phone',
      defaultAssigneeId: null,
    },
  });

  const catSoftware = await prisma.category.create({
    data: {
      name: 'Sistema Operativo y Software (Windows / HIS)',
      description: 'Activación de Windows, paquetes de oficina, errores en Historia Clínica Electrónica (HIS/HCE) o visor PACS',
      icon: 'Code2',
      defaultAssigneeId: null,
    },
  });

  await prisma.category.create({
    data: {
      name: 'Cuentas y Accesos Clínicos',
      description: 'Restablecimiento de contraseñas, desbloqueo de usuarios, permisos de sistemas o correo hospitalario',
      icon: 'KeyRound',
      defaultAssigneeId: null,
    },
  });

  // Tickets de ejemplo para pruebas de estados y prioridades
  const t1 = await prisma.ticket.create({
    data: {
      ticketNumber: 'TCK-1001',
      title: 'Monitor no enciende en estación de enfermería UCI',
      description: 'La computadora enciende y se escucha el ventilador, pero el monitor no da imagen ni enciende el indicador LED. Se probó cambiar de tomacorriente sin resultado.',
      priority: 'ALTA',
      status: 'EN_PROCESO',
      categoryId: catHardware.id,
      authorId: usuario1.id,
      assignedToId: tecnico1.id,
    },
  });

  await prisma.ticket.create({
    data: {
      ticketNumber: 'TCK-1002',
      title: 'Punto de acceso / repetidor Wi-Fi sin señal en pasillo de Urgencias',
      description: 'El repetidor inalámbrico del techo en el área de Urgencias y Triaje dejó de emitir señal. Las tablets y estaciones inalámbricas no logran conectarse a la red hospitalaria.',
      priority: 'CRITICA',
      status: 'ASIGNADO',
      categoryId: catRedes.id,
      authorId: usuario2.id,
      assignedToId: tecnico2.id,
    },
  });

  await prisma.ticket.create({
    data: {
      ticketNumber: 'TCK-1003',
      title: 'Aviso de activación de Windows y mouse sin responder en Consultorio 4',
      description: 'Aparece el mensaje constante de "Activar Windows" que bloquea la personalización y el mouse óptico dejó de detectar clic izquierdo.',
      priority: 'MEDIA',
      status: 'ABIERTO',
      categoryId: catSoftware.id,
      authorId: usuario2.id,
      assignedToId: null,
    },
  });

  await prisma.ticket.create({
    data: {
      ticketNumber: 'TCK-1004',
      title: 'Impresora de brazaletes y teclado dañado en Admisión',
      description: 'La impresora térmica traba las etiquetas de pacientes y el teclado de recepción tiene varias teclas numéricas sin funcionar.',
      priority: 'BAJA',
      status: 'RESUELTO',
      categoryId: catPerifericos.id,
      authorId: usuario1.id,
      assignedToId: tecnico1.id,
      solutionNotes: 'Se limpió el cabezal térmico, se recalibró el sensor de etiquetas y se entregó teclado USB nuevo desde stock de Sótano 1.',
      resolvedAt: new Date(),
    },
  });

  await prisma.ticket.create({
    data: {
      ticketNumber: 'TCK-1005',
      title: 'Teléfono interno sin tono en Estación de Enfermería - UCI',
      description: 'La extensión interna 2405 no da tono al levantar el auricular y no entran llamadas desde Farmacia ni Laboratorio.',
      priority: 'ALTA',
      status: 'ASIGNADO',
      categoryId: catTelefonia.id,
      authorId: usuario1.id,
      assignedToId: tecnico2.id,
    },
  });

  // Comentarios iniciales de seguimiento
  await prisma.ticketComment.create({
    data: {
      ticketId: t1.id,
      userId: tecnico1.id,
      message: 'Se verificó en sitio el cable de alimentación y VGA/HDMI. La fuente interna del monitor está dañada; llevaré monitor de respaldo desde Sótano 1.',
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

  console.log('Seed completado correctamente (5 usuarios, 6 categorias, 5 tickets).');
}

main()
  .catch((e) => {
    console.error('Error al ejecutar el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
