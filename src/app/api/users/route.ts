import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUserFromCookie, hashPassword } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        avatar: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json(users);
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    return NextResponse.json(
      { error: 'Error interno al consultar usuarios' },
      { status: 500 }
    );
  }
}

/**
 * Creación administrativa de cuentas (Personal del Hospital, Técnico TI o Administrador).
 * Autorizado EXCLUSIVAMENTE para usuarios autenticados con rol ADMIN.
 */
export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUserFromCookie();
    if (!currentUser || currentUser.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'No autorizado. Solo un Administrador de TI puede crear o autorizar cuentas con roles.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, email, password, role, department } = body;

    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      return NextResponse.json(
        { error: 'Nombre, correo electrónico y contraseña inicial son obligatorios.' },
        { status: 400 }
      );
    }

    if (password.length < 3) {
      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 3 caracteres.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existing) {
      return NextResponse.json(
        { error: 'Ya existe un usuario registrado con ese correo electrónico.' },
        { status: 400 }
      );
    }

    const validRoles = ['ADMIN', 'TECNICO', 'USUARIO'];
    const assignedRole = validRoles.includes(role) ? role : 'USUARIO';

    const defaultDepartmentByRole =
      assignedRole === 'ADMIN'
        ? 'Sótano 3 — Jefatura y Administración TI'
        : assignedRole === 'TECNICO'
        ? 'Sótano 1 — Soporte Técnico TI'
        : 'Consulta Externa';

    const createdUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: cleanEmail,
        password: hashPassword(password),
        role: assignedRole,
        department: department?.trim() || defaultDepartmentByRole,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        avatar: true,
      },
    });

    return NextResponse.json(createdUser, { status: 201 });
  } catch (error) {
    console.error('Error al crear usuario desde administración:', error);
    return NextResponse.json(
      { error: 'Error interno al crear la cuenta de usuario' },
      { status: 500 }
    );
  }
}
