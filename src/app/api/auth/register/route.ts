import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hashPassword, createSessionToken, AUTH_COOKIE_NAME } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, department } = body;

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'El nombre, correo electrónico y contraseña son obligatorios' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    // Validar si el usuario ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Ya existe un usuario registrado con este correo institucional' },
        { status: 400 }
      );
    }

    // Seguridad RBAC: el registro público SIEMPRE crea cuentas de Personal del Hospital (USUARIO).
    // Solo un Administrador autenticado puede crear o promover cuentas TECNICO o ADMIN desde /api/users.
    const assignedRole = 'USUARIO';

    // Encriptar contraseña de forma segura
    const hashedPassword = hashPassword(password);

    // Crear el usuario en la base de datos real SQLite
    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: cleanEmail,
        password: hashedPassword,
        role: assignedRole,
        department: department ? department.trim() : 'Consulta Externa',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
      },
    });

    // Crear token de sesión real
    const token = createSessionToken(newUser.id);

    const response = NextResponse.json(
      {
        message: 'Usuario registrado exitosamente',
        user: newUser,
      },
      { status: 201 }
    );

    // Guardar cookie de sesión HTTP-only
    response.cookies.set({
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 días
    });

    return response;
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor al procesar el registro' },
      { status: 500 }
    );
  }
}
