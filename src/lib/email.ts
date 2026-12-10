// Servicio de notificaciones por correo (simulado en consola del servidor para entorno local)

interface TicketEmailData {
  ticketNumber: string;
  title: string;
  description: string;
  priority: string;
  categoryName: string;
  authorName: string;
  authorEmail: string;
  assignedToName?: string | null;
  assignedToEmail?: string | null;
}

interface StatusChangeEmailData {
  ticketNumber: string;
  title: string;
  oldStatus: string;
  newStatus: string;
  updatedByName: string;
  recipientEmail: string;
  recipientName: string;
}

interface HospitalAlertEmailData {
  ticketNumber: string;
  title: string;
  description: string;
  priority: string;
  categoryName: string;
  recipients: { name: string; email: string }[];
}

// Notifica al solicitante y al tecnico asignado cuando se registra un ticket nuevo
export async function sendTicketCreatedNotification(data: TicketEmailData) {
  const subject = `[MediTicket] Nueva incidencia: ${data.ticketNumber} - ${data.title}`;

  console.log(`[Email] Nuevo ticket ${data.ticketNumber} (${data.priority})`);
  console.log(`  Para: ${data.authorName} <${data.authorEmail}>`);
  if (data.assignedToEmail) {
    console.log(`  Copia tecnico: ${data.assignedToName} <${data.assignedToEmail}>`);
  }
  console.log(`  Asunto: ${subject}`);

  return { success: true, subject };
}

// Notifica al solicitante cuando cambia el estado de su ticket
export async function sendTicketStatusChangeNotification(data: StatusChangeEmailData) {
  const subject = `[MediTicket] Estado actualizado: ${data.ticketNumber} -> ${data.newStatus}`;

  console.log(`[Email] Cambio de estado en ${data.ticketNumber}: ${data.oldStatus} -> ${data.newStatus}`);
  console.log(`  Para: ${data.recipientName} <${data.recipientEmail}> | Actualizado por: ${data.updatedByName}`);

  return { success: true, subject };
}

// Registra el aviso masivo cuando el administrador publica una alerta general del hospital
export async function sendBroadcastHospitalAlertEmail(data: HospitalAlertEmailData) {
  const cleanTitle = data.title.replace('[ALERTA HOSPITAL] ', '');
  const subject = `[MediTicket] Alerta general del hospital: ${cleanTitle}`;

  console.log(`[Email Masivo] ${subject} (${data.ticketNumber})`);
  console.log(`  Destinatarios notificados: ${data.recipients.length} usuarios`);

  return { success: true, count: data.recipients.length, subject };
}
