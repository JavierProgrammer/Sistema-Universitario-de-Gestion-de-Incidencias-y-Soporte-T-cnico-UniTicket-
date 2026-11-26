import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const totalTickets = await prisma.ticket.count();
    const openTickets = await prisma.ticket.count({
      where: { status: { in: ['ABIERTO', 'ASIGNADO'] } },
    });
    const inProgressTickets = await prisma.ticket.count({
      where: { status: { in: ['EN_PROCESO', 'EN_ESPERA'] } },
    });
    const resolvedTickets = await prisma.ticket.count({
      where: { status: { in: ['RESUELTO', 'CERRADO'] } },
    });

    // Desglose por categoría
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { tickets: true },
        },
      },
    });

    const categoryStats = categories.map((cat) => ({
      name: cat.name,
      count: cat._count.tickets,
    }));

    // Desglose por prioridad
    const priorities = ['BAJA', 'MEDIA', 'ALTA', 'CRITICA'];
    const priorityStats = await Promise.all(
      priorities.map(async (priority) => {
        const count = await prisma.ticket.count({
          where: { priority: priority as any },
        });
        return { name: priority, count };
      })
    );

    // Carga de trabajo por técnico
    const technicians = await prisma.user.findMany({
      where: { role: 'TECNICO' },
      include: {
        ticketsAssigned: {
          select: { status: true },
        },
      },
    });

    const technicianStats = technicians.map((tech) => {
      const active = tech.ticketsAssigned.filter(
        (t) => t.status !== 'RESUELTO' && t.status !== 'CERRADO'
      ).length;
      const completed = tech.ticketsAssigned.filter(
        (t) => t.status === 'RESUELTO' || t.status === 'CERRADO'
      ).length;
      return {
        name: tech.name.split(' ')[0], // Primer nombre
        fullName: tech.name,
        activos: active,
        resueltos: completed,
      };
    });

    // Últimos 5 tickets creados
    const recentTickets = await prisma.ticket.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        author: { select: { name: true, department: true } },
        assignedTo: { select: { name: true } },
      },
    });

    return NextResponse.json({
      summary: {
        total: totalTickets,
        open: openTickets,
        inProgress: inProgressTickets,
        resolved: resolvedTickets,
      },
      categoryStats,
      priorityStats,
      technicianStats,
      recentTickets,
    });
  } catch (error) {
    console.error('Error al generar estadísticas:', error);
    return NextResponse.json(
      { error: 'Error interno al consultar estadísticas' },
      { status: 500 }
    );
  }
}
