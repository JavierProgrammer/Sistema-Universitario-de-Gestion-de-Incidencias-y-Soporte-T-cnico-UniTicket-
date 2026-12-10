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

    // Obtener técnicos para enlazar especialista
    const technicians = await prisma.user.findMany({
      where: { role: 'TECNICO' },
      select: {
        id: true,
        name: true,
        email: true,
        department: true,
        role: true,
      },
    });

    const enrichedCategories = categories.map((cat: any) => {
      let specialist = null;
      if (cat.defaultAssigneeId) {
        specialist = technicians.find((t) => t.id === cat.defaultAssigneeId) || null;
      }
      if (!specialist) {
        // Coincidencia inteligente por departamento
        const catName = (cat.name || '').toLowerCase();
        specialist =
          technicians.find((t) => {
            const dept = (t.department || '').toLowerCase();
            if (catName.includes('red') || catName.includes('internet') || catName.includes('conectividad') || catName.includes('acceso')) {
              return dept.includes('red') || dept.includes('telecom');
            }
            if (catName.includes('computadora') || catName.includes('estación') || catName.includes('estacion') || catName.includes('hardware') || catName.includes('equipo') || catName.includes('impresora') || catName.includes('etiquetadora')) {
              return dept.includes('computadora') || dept.includes('hardware') || dept.includes('equipamiento') || dept.includes('soporte');
            }
            return false;
          }) || (technicians.length > 0 ? technicians[0] : null);
      }

      return {
        ...cat,
        defaultAssigneeId: cat.defaultAssigneeId || (specialist ? specialist.id : null),
        defaultAssignee: specialist,
      };
    });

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
    console.error('Error al actualizar especialista de categoría:', error);
    return NextResponse.json(
      { error: 'Error interno al actualizar categoría' },
      { status: 500 }
    );
  }
}
