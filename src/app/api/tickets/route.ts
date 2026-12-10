import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { TicketPriority, TicketStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as TicketStatus | null;
    const priority = searchParams.get('priority') as TicketPriority | null;
    const categoryId = searchParams.get('categoryId');
    const assignedToId = searchParams.get('assignedToId');
    const authorId = searchParams.get('authorId');
    const search = searchParams.get('search');

    const whereClause: any = {};

    if (status) {
      whereClause.status = status;
    }
    if (priority) {
      whereClause.priority = priority;
    }
    if (categoryId) {
      whereClause.categoryId = categoryId;
    }
    if (assignedToId) {
      whereClause.assignedToId = assignedToId;
    }
    const { getCurrentUserFromCookie } = await import('@/lib/auth');
    const currentUser = await getCurrentUserFromCookie();

    if (currentUser?.role === 'USUARIO') {
      // Regla RBAC backend: el personal clínico/hospitalario ve sus propios tickets
      // Y TAMBIÉN las alertas generales del hospital (emitidas por el Admin)
      whereClause.OR = [
        { authorId: currentUser.id },
        { title: { contains: '[ALERTA HOSPITAL]' } },
      ];
    } else if (authorId) {
      whereClause.authorId = authorId;
    }
    if (search) {
      const searchOR = [
        { ticketNumber: { contains: search } },
        { title: { contains: search } },
        { description: { contains: search } },
      ];
      if (whereClause.OR) {
        // Ya existe un OR de RBAC (personal hospitalario): combinar con AND para no sobreescribir
        whereClause.AND = [{ OR: whereClause.OR }, { OR: searchOR }];
        delete whereClause.OR;
      } else {
        whereClause.OR = searchOR;
      }
    }

    const tickets = await prisma.ticket.findMany({
      where: whereClause,
      include: {
        category: true,
        author: {
          select: { id: true, name: true, email: true, department: true },
        },
        assignedTo: {
          select: { id: true, name: true, email: true, department: true },
        },
        _count: {
          select: { comments: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(tickets);
  } catch (error) {
    console.error('Error al listar tickets:', error);
    return NextResponse.json(
      { error: 'Error interno al consultar tickets' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      title,
      description,
      priority,
      categoryId,
      authorId,
      assignedToId,
    } = body;

    if (!title || !description || !categoryId || !authorId) {
      return NextResponse.json(
        { error: 'Faltan campos obligatorios para el ticket' },
        { status: 400 }
      );
    }

    // =========================================================
    // 1. DETERMINAR TÉCNICO ASIGNADO
    // =========================================================

    let finalAssignedToId =
      typeof assignedToId === 'string' && assignedToId.trim() !== ''
        ? assignedToId.trim()
        : null;

    let autoAssignedTechName: string | null = null;
    let isAutoAssigned = false;

    // =========================================================
    // 2. SI HAY ASIGNACIÓN MANUAL, VALIDARLA Y RESPETARLA
    // =========================================================

    if (finalAssignedToId) {
      const manualTechnician = await prisma.user.findFirst({
        where: {
          id: finalAssignedToId,
          role: 'TECNICO',
        },
      });

      if (!manualTechnician) {
        return NextResponse.json(
          {
            error: 'El usuario seleccionado no es un técnico válido',
          },
          { status: 400 }
        );
      }
    }

    // =========================================================
    // 3. SI NO HAY TÉCNICO MANUAL, ASIGNAR AUTOMÁTICAMENTE
    // =========================================================

    if (!finalAssignedToId) {
      const category = await prisma.category.findUnique({
        where: {
          id: categoryId,
        },
      });

      if (!category) {
        return NextResponse.json(
          {
            error: 'La categoría seleccionada no existe',
          },
          { status: 400 }
        );
      }

      // Buscar técnicos disponibles
      const technicians = await prisma.user.findMany({
        where: {
          role: 'TECNICO',
        },
        include: {
          ticketsAssigned: {
            where: {
              status: {
                in: [
                  'ABIERTO',
                  'ASIGNADO',
                  'EN_PROCESO',
                  'EN_ESPERA',
                ],
              },
            },
            select: {
              id: true,
            },
          },
        },
      });

      // =======================================================
      // 4. BUSCAR ESPECIALISTA SEGÚN DEPARTAMENTO
      // =======================================================

      const categoryName = category.name.toLowerCase();

      let specialist = null;

      specialist = technicians.find((technician) => {
        const department = (technician.department || '').toLowerCase();

        // Redes y Conectividad Hospitalaria
        if (
          categoryName.includes('red') ||
          categoryName.includes('internet') ||
          categoryName.includes('conectividad')
        ) {
          return (
            department.includes('red') ||
            department.includes('telecom')
          );
        }

        // Computadoras, Hardware e Impresoras/Etiquetadoras
        if (
          categoryName.includes('computadora') ||
          categoryName.includes('estación') ||
          categoryName.includes('estacion') ||
          categoryName.includes('hardware') ||
          categoryName.includes('equipo') ||
          categoryName.includes('impresora') ||
          categoryName.includes('etiquetadora') ||
          categoryName.includes('periférico')
        ) {
          return (
            department.includes('computadora') ||
            department.includes('hardware') ||
            department.includes('equipamiento') ||
            department.includes('soporte')
          );
        }

        // Cuentas y accesos clínicos
        if (
          categoryName.includes('cuenta') ||
          categoryName.includes('acceso')
        ) {
          return (
            department.includes('red') ||
            department.includes('telecom') ||
            department.includes('sistemas clínicos') ||
            department.includes('soporte')
          );
        }

        return false;
      });

      // =======================================================
      // 5. SI ENCUENTRA ESPECIALISTA, ASIGNARLO
      // =======================================================

      if (specialist) {
        finalAssignedToId = specialist.id;
        autoAssignedTechName = specialist.name;
        isAutoAssigned = true;
      }

      // =======================================================
      // 6. SI NO HAY ESPECIALISTA, BUSCAR TÉCNICO CON MENOR CARGA
      // =======================================================

      if (!finalAssignedToId && technicians.length > 0) {
        const leastBusyTechnician = technicians.reduce(
          (previous, current) => {
            return current.ticketsAssigned.length <
              previous.ticketsAssigned.length
              ? current
              : previous;
          }
        );

        finalAssignedToId = leastBusyTechnician.id;
        autoAssignedTechName = leastBusyTechnician.name;
        isAutoAssigned = true;
      }
    }

    // =========================================================
    // 7. GENERAR NÚMERO DE TICKET
    // =========================================================

    const count = await prisma.ticket.count();

    const ticketNumber = `TCK-${1001 + count}`;

    // =========================================================
    // 8. CREAR TICKET
    // =========================================================

    const newTicket = await prisma.ticket.create({
      data: {
        ticketNumber,
        title: title.trim(),
        description: description.trim(),
        priority: (priority as TicketPriority) || 'MEDIA',
        status: finalAssignedToId ? 'ASIGNADO' : 'ABIERTO',
        categoryId,
        authorId,
        assignedToId: finalAssignedToId,
      },
      include: {
        category: true,
        author: true,
        assignedTo: true,
      },
    });

    // =========================================================
    // 9. COMENTARIO INICIAL
    // =========================================================

    await prisma.ticketComment.create({
      data: {
        ticketId: newTicket.id,
        userId: authorId,
        message:
          'Incidencia creada en el sistema de soporte técnico.',
        isInternal: false,
      },
    });

    // =========================================================
    // 10. COMENTARIO DE ASIGNACIÓN AUTOMÁTICA
    // =========================================================

    if (
      isAutoAssigned &&
      autoAssignedTechName &&
      finalAssignedToId
    ) {
      await prisma.ticketComment.create({
        data: {
          ticketId: newTicket.id,
          userId: finalAssignedToId,
          message: `🤖 Asignación automática: Incidencia derivada al especialista ${autoAssignedTechName} según la categoría "${newTicket.category?.name}".`,
          isInternal: false,
        },
      });
    }

    // =========================================================
    // 11. NOTIFICACIONES POR CORREO
    // =========================================================

    (async () => {
      try {
        const {
          sendTicketCreatedNotification,
          sendBroadcastHospitalAlertEmail,
        } = await import('@/lib/email');

        // -----------------------------------------------------
        // ALERTA GENERAL DEL HOSPITAL
        // -----------------------------------------------------

        if (newTicket.title.includes('[ALERTA HOSPITAL]')) {
          const allUsers = await prisma.user.findMany({
            select: {
              name: true,
              email: true,
            },
          });

          await sendBroadcastHospitalAlertEmail({
            ticketNumber: newTicket.ticketNumber,
            title: newTicket.title,
            description: newTicket.description,
            priority: newTicket.priority,
            categoryName:
              newTicket.category?.name || 'General',
            recipients: allUsers,
          });
        }

        // -----------------------------------------------------
        // TICKET NORMAL
        // -----------------------------------------------------

        else {
          await sendTicketCreatedNotification({
            ticketNumber: newTicket.ticketNumber,
            title: newTicket.title,
            description: newTicket.description,
            priority: newTicket.priority,
            categoryName:
              newTicket.category?.name || 'General',
            authorName:
              newTicket.author?.name || 'Solicitante',
            authorEmail:
              newTicket.author?.email || '',
            assignedToName:
              newTicket.assignedTo?.name || null,
            assignedToEmail:
              newTicket.assignedTo?.email || null,
          });
        }
      } catch (emailErr) {
        console.error(
          'Aviso silencioso: Error en el despacho del correo:',
          emailErr
        );
      }
    })();

    // =========================================================
    // 12. RESPUESTA
    // =========================================================

    return NextResponse.json(newTicket, {
      status: 201,
    });
  } catch (error) {
    console.error('Error al crear ticket:', error);

    return NextResponse.json(
      {
        error: 'Error interno al crear el ticket',
      },
      {
        status: 500,
      }
    );
  }
}
