import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { TicketPriority, TicketStatus } from '@/lib/types';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const ticket = await prisma.ticket.findUnique({
      where: { id },
      include: {
        category: true,
        author: {
          select: { id: true, name: true, email: true, department: true, role: true },
        },
        assignedTo: {
          select: { id: true, name: true, email: true, department: true, role: true },
        },
        comments: {
          include: {
            user: {
              select: { id: true, name: true, email: true, role: true },
            },
          },
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { error: 'Ticket no encontrado' },
        { status: 404 }
      );
    }

    // Regla RBAC: si el usuario es personal clínico/hospitalario, solo puede ver sus propios tickets (o alertas del hospital) y sin notas internas
    const { getCurrentUserFromCookie } = await import('@/lib/auth');
    const currentUser = await getCurrentUserFromCookie();

    if (currentUser?.role === 'USUARIO') {
      if (ticket.authorId !== currentUser.id && !ticket.title.includes('[ALERTA HOSPITAL]')) {
        return NextResponse.json(
          { error: 'No tienes autorización para consultar esta incidencia técnica' },
          { status: 403 }
        );
      }
      // Filtrar notas internas del equipo técnico
      ticket.comments = ticket.comments.filter((c) => !c.isInternal);
    }

    return NextResponse.json(ticket);
  } catch (error) {
    console.error('Error al obtener el ticket:', error);
    return NextResponse.json(
      { error: 'Error interno al consultar el ticket' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { status, assignedToId, priority, solutionNotes, updatedByUserId } = body;

    const currentTicket = await prisma.ticket.findUnique({
      where: { id },
      include: { assignedTo: true },
    });

    if (!currentTicket) {
      return NextResponse.json(
        { error: 'Ticket no encontrado' },
        { status: 404 }
      );
    }

    const dataToUpdate: any = {};
    const logMessages: string[] = [];

    if (status && status !== currentTicket.status) {
      dataToUpdate.status = status as TicketStatus;
      logMessages.push(`El estado cambió de ${currentTicket.status} a ${status}.`);
      if (status === 'RESUELTO' || status === 'CERRADO') {
        dataToUpdate.resolvedAt = new Date();
      }
    }

    if (priority && priority !== currentTicket.priority) {
      dataToUpdate.priority = priority as TicketPriority;
      logMessages.push(`La prioridad cambió a ${priority}.`);
    }

    if (assignedToId !== undefined && assignedToId !== currentTicket.assignedToId) {
      dataToUpdate.assignedToId = assignedToId || null;
      if (assignedToId) {
        const tech = await prisma.user.findUnique({ where: { id: assignedToId } });
        logMessages.push(`Ticket asignado al técnico ${tech?.name || 'Desconocido'}.`);
        if (currentTicket.status === 'ABIERTO') {
          dataToUpdate.status = 'ASIGNADO';
        }
      } else {
        logMessages.push('Se retiró la asignación del técnico.');
      }
    }

    if (solutionNotes !== undefined) {
      dataToUpdate.solutionNotes = solutionNotes;
    }

    const updatedTicket = await prisma.ticket.update({
      where: { id },
      data: dataToUpdate,
      include: {
        category: true,
        author: true,
        assignedTo: true,
      },
    });

    // Registrar cambios en el historial de comentarios
    if (logMessages.length > 0 && updatedByUserId) {
      await prisma.ticketComment.create({
        data: {
          ticketId: id,
          userId: updatedByUserId,
          message: `🔄 Actualización: ${logMessages.join(' ')}`,
          isInternal: false,
        },
      });
    }

    // Enviar notificación por correo si cambió el estado (en silencio / en segundo plano)
    if (status && status !== currentTicket.status) {
      (async () => {
        try {
          const { sendTicketStatusChangeNotification } = await import('@/lib/email');
          const modifier = updatedByUserId
            ? await prisma.user.findUnique({ where: { id: updatedByUserId } })
            : null;

          await sendTicketStatusChangeNotification({
            ticketNumber: updatedTicket.ticketNumber,
            title: updatedTicket.title,
            oldStatus: currentTicket.status,
            newStatus: status,
            updatedByName: modifier?.name || 'Personal de Soporte',
            recipientEmail: updatedTicket.author.email,
            recipientName: updatedTicket.author.name,
          });
        } catch (emailErr) {
          console.error('Aviso silencioso: No se pudo enviar el correo de actualización:', emailErr);
        }
      })();
    }

    return NextResponse.json(updatedTicket);
  } catch (error) {
    console.error('Error al actualizar ticket:', error);
    return NextResponse.json(
      { error: 'Error interno al actualizar el ticket' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    await prisma.ticket.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Ticket eliminado con éxito' });
  } catch (error) {
    console.error('Error al eliminar ticket:', error);
    return NextResponse.json(
      { error: 'Error interno al eliminar el ticket' },
      { status: 500 }
    );
  }
}
