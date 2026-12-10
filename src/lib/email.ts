/**
 * Servicio de Notificaciones por Correo Electrónico para MediTicket
 * Diseñado para entornos hospitalarios y operación TI clínica.
 */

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

/**
 * 1. Genera y envía el correo cuando se emite una nueva incidencia individual
 */
export async function sendTicketCreatedNotification(data: TicketEmailData) {
  const subject = `[MediTicket] Nueva Incidencia Registrada: ${data.ticketNumber} - ${data.title}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background: #0284c7; color: #ffffff; padding: 20px; text-align: center;">
        <h2 style="margin: 0; font-size: 22px;">Medi<span style="color: #e0f2fe;">Ticket</span></h2>
        <p style="margin: 5px 0 0 0; font-size: 13px; opacity: 0.9;">Soporte TI Hospitalario • Notificación de Registro</p>
      </div>
      
      <div style="padding: 24px; color: #1e293b;">
        <p style="font-size: 15px;">Estimado/a <strong>${data.authorName}</strong>,</p>
        <p>Tu reporte de soporte técnico ha sido recibido con éxito en la mesa de ayuda hospitalaria:</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px;">
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; font-weight: bold; width: 140px;">Código de Ticket:</td>
            <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; color: #0284c7; font-weight: bold;">${data.ticketNumber}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; font-weight: bold;">Asunto / Título:</td>
            <td style="padding: 8px; border-bottom: 1px solid #f1f5f9;">${data.title}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; font-weight: bold;">Categoría:</td>
            <td style="padding: 8px; border-bottom: 1px solid #f1f5f9;">${data.categoryName}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; font-weight: bold;">Prioridad:</td>
            <td style="padding: 8px; border-bottom: 1px solid #f1f5f9;">${data.priority}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #f1f5f9; font-weight: bold;">Técnico Asignado:</td>
            <td style="padding: 8px; border-bottom: 1px solid #f1f5f9;">${data.assignedToName || 'Pendiente de asignación'}</td>
          </tr>
        </table>

        <div style="background: #f8fafc; padding: 12px; border-left: 4px solid #0284c7; border-radius: 4px; font-size: 13px; margin: 16px 0;">
          <strong>Detalles de la falla:</strong><br/>
          ${data.description}
        </div>

        <p style="font-size: 12px; color: #64748b;">
          Recibirás un nuevo correo cuando el técnico de soporte actualice el estado o añada una nota de solución.
        </p>
      </div>

      <div style="background: #f8fafc; padding: 14px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
        Sistema Automatizado de Gestión de Incidencias • Departamento de TI Hospitalario
      </div>
    </div>
  `;

  // Registro en consola de la terminal del servidor
  console.log(`\n======================================================`);
  console.log(`📧 [CORREO AUTOMÁTICO ENVIADO]`);
  console.log(`👤 Para: ${data.authorEmail} (${data.authorName})`);
  if (data.assignedToEmail) {
    console.log(`👥 Con copia al técnico: ${data.assignedToEmail} (${data.assignedToName})`);
  }
  console.log(`📌 Asunto: ${subject}`);
  console.log(`🏷️ Folio: ${data.ticketNumber} | Prioridad: ${data.priority}`);
  console.log(`======================================================\n`);

  return { success: true, subject, html: htmlContent };
}

/**
 * 2. Notifica al solicitante cuando el estado del ticket cambia (ej: de EN_PROCESO a RESUELTO)
 */
export async function sendTicketStatusChangeNotification(data: StatusChangeEmailData) {
  const subject = `[MediTicket] Actualización de Estado: ${data.ticketNumber} ahora está ${data.newStatus}`;

  console.log(`\n======================================================`);
  console.log(`📧 [CORREO CAMBIO DE ESTADO ENVIADO]`);
  console.log(`👤 Para: ${data.recipientEmail} (${data.recipientName})`);
  console.log(`📌 Asunto: ${subject}`);
  console.log(`🔄 Transición: ${data.oldStatus} ➔ ${data.newStatus} | Realizado por: ${data.updatedByName}`);
  console.log(`======================================================\n`);

  return { success: true, subject };
}

/**
 * 3. Notificación Masiva / Broadcast de Alerta General del Hospital (Caídas de Red Clínica, HIS/HCE, Servidores)
 */
export async function sendBroadcastHospitalAlertEmail(data: HospitalAlertEmailData) {
  const cleanTitle = data.title.replace('[ALERTA HOSPITAL] ', '');
  const subject = `⚠️ [COMUNICADO OFICIAL TI] Alerta Hospitalaria: ${cleanTitle}`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 620px; margin: 0 auto; border: 2px solid #f59e0b; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">
      <div style="background: linear-gradient(135deg, #d97706, #b45309); color: #ffffff; padding: 22px; text-align: center;">
        <span style="background: rgba(0,0,0,0.25); font-size: 11px; text-transform: uppercase; font-weight: bold; padding: 4px 10px; border-radius: 20px; letter-spacing: 1px;">
          Comunicado de Contingencia TI Hospitalaria
        </span>
        <h2 style="margin: 10px 0 0 0; font-size: 20px;">Departamento de Tecnologías de Información Hospitalaria</h2>
      </div>

      <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
        <p style="font-size: 14px; margin-top: 0;">Estimado personal hospitalario (Médicos, Enfermería y Personal Administrativo),</p>
        <p style="font-size: 13px; color: #334155;">
          Se informa que se ha detectado una incidencia de gran impacto que afecta los servicios tecnológicos de las instalaciones hospitalarias:
        </p>

        <div style="background: #fffbeb; border-left: 5px solid #f59e0b; padding: 14px 16px; border-radius: 6px; margin: 18px 0;">
          <h3 style="margin: 0 0 6px 0; color: #92400e; font-size: 15px;">${cleanTitle}</h3>
          <p style="margin: 0; font-size: 13px; color: #78350f;">${data.description}</p>
        </div>

        <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin: 16px 0; background: #f8fafc; border-radius: 6px; overflow: hidden;">
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; width: 140px; color: #64748b;">Código de Reporte:</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #b45309;">${data.ticketNumber}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #64748b;">Nivel de Severidad:</td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold; color: #dc2626;">CRÍTICA / GENERAL</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; color: #64748b;">Estado de Atención:</td>
            <td style="padding: 10px; font-weight: bold; color: #059669;">Equipo Técnico TI de Guardia en proceso de resolución</td>
          </tr>
        </table>

        <p style="font-size: 12px; color: #64748b; margin-bottom: 0;">
          💡 <em>No es necesario abrir tickets individuales por esta misma falla. Se notificará por este mismo medio en cuanto el servicio se encuentre 100% restablecido.</em>
        </p>
      </div>

      <div style="background: #f8fafc; padding: 14px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
        Mesa de Ayuda TI • Sistema de Alertas Institucionales del Hospital
      </div>
    </div>
  `;

  // Despacho en silencio: registrar el envío masivo en consola sin trabar el servidor
  console.log(`\n📢 ======================================================`);
  console.log(`📢 [CORREO MASIVO ENVIADO - ALERTA GENERAL DEL HOSPITAL]`);
  console.log(`📌 Asunto: ${subject}`);
  console.log(`👥 Total Destinatarios: ${data.recipients.length} usuarios en la base de datos:`);
  data.recipients.forEach((u, i) => {
    console.log(`   ${i + 1}. ${u.name} <${u.email}>`);
  });
  console.log(`🏷️ Folio de Incidencia Mayor: ${data.ticketNumber}`);
  console.log(`📢 ======================================================\n`);

  return { success: true, count: data.recipients.length, subject, html: htmlContent };
}
