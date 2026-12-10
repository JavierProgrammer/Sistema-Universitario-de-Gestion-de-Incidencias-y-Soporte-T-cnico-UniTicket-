import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserFromCookie } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * Actualización administrativa de rol o área de un usuario.
 * Autorizado EXCLUSIVAMENTE para usuarios autenticados con rol ADMIN.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const currentUser = await getCurrentUserFromCookie();
    if (!currentUser || currentUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No autorizado. Solo un Administrador de TI puede modificar roles o áreas.' },
        { status: 403 }
      );
    }

    const { id } = params;
    const body = await request.json();
    const { role, department } = body;

    const targetUser = await prisma.user.findUnique({ where: { id } });
    if (!targetUser) {
      return NextResponse.json(
        { error: 'Usuario no encontrado' },
        { status: 404 }
      );
    }

    // Evitar que el administrador se degrade a sí mismo accidentalmente
    if (id === currentUser.id && role && role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No puedes retirar tus propios permisos de Administrador desde tu sesión activa.' },
        { status: 400 }
      );
    }

    const validRoles = ['ADMIN', 'TECNICO', 'USUARIO'];
    const dataToUpdate: { role?: string; department?: string } = {};

    if (role) {
      if (!validRoles.includes(role)) {
        return NextResponse.json({ error: 'Rol inválido' }, { status: 400 });
      }
      dataToUpdate.role = role;

      // Sincronizar automáticamente la ubicación oficial de TI si no se especifica otra manualmente
      if (typeof department !== 'string' || !department.trim()) {
        if (role === 'ADMIN') {
          dataToUpdate.department = 'Sótano 3 — Jefatura y Administración TI';
        } else if (role === 'TECNICO') {
          dataToUpdate.department = 'Sótano 1 — Soporte Técnico TI';
        } else if (
          targetUser.department?.includes('Sótano 1') ||
          targetUser.department?.includes('Sótano 3')
        ) {
          dataToUpdate.department = 'Consulta Externa';
        }
      }
    }

    if (typeof department === 'string' && department.trim()) {
      dataToUpdate.department = department.trim();
    }

    const updated = await prisma.user.update({
      where: { id },
      data: dataToUpdate,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        avatar: true,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    return NextResponse.json(
      { error: 'Error interno al actualizar el usuario' },
      { status: 500 }
    );
  }
}
