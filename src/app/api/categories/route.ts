import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { tickets: true },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    // Obtener técnicos de Sótano 1 con su carga activa para balanceo equitativo
    const technicians = await prisma.user.findMany({
      where: { role: 'TECNICO' },
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
        role: true,
        ticketsAssigned: {
          where: {
            status: {
              in: ['ABIERTO', 'ASIGNADO', 'EN_PROCESO', 'EN_ESPERA'],
            },
          },
          select: { id: true },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    const leastBusyTech =
      technicians.length > 0
        ? technicians.reduce((prev, curr) =>
            curr.ticketsAssigned.length < prev.ticketsAssigned.length ? curr : prev
          )
        : null;

    const suggestedAssignee = leastBusyTech
      ? {
          id: leastBusyTech.id,
          name: leastBusyTech.name,
          email: leastBusyTech.email,
          department: leastBusyTech.department,
          role: leastBusyTech.role,
          activeTicketsCount: leastBusyTech.ticketsAssigned.length,
        }
      : null;

    const enrichedCategories = categories.map((cat: any) => ({
      ...cat,
      defaultAssigneeId: suggestedAssignee ? suggestedAssignee.id : null,
      defaultAssignee: suggestedAssignee,
    }));

    return NextResponse.json(enrichedCategories);
  } catch (error) {
    console.error('Error al obtener categorías:', error);
    return NextResponse.json(
      { error: 'Error interno al consultar categorías' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { categoryId, defaultAssigneeId } = body;

    if (!categoryId) {
      return NextResponse.json(
        { error: 'Se requiere categoryId' },
        { status: 400 }
      );
    }

    const updatedCategory = await (prisma.category as any).update({
      where: { id: categoryId },
      data: {
        defaultAssigneeId: defaultAssigneeId || null,
      },
    });

    return NextResponse.json(updatedCategory);
  } catch (error) {
    console.error('Error al actualizar categoría:', error);
    return NextResponse.json(
      { error: 'Error interno al actualizar categoría' },
      { status: 500 }
    );
  }
}
