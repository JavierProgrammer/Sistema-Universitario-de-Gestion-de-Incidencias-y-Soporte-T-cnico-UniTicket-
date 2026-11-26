import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const { userId, message, isInternal } = body;

    if (!userId || !message) {
      return NextResponse.json(
        { error: 'El usuario y el mensaje son obligatorios' },
        { status: 400 }
      );
    }

    const comment = await prisma.ticketComment.create({
      data: {
        ticketId: id,
        userId,
        message,
        isInternal: Boolean(isInternal),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error('Error al agregar comentario:', error);
    return NextResponse.json(
      { error: 'Error interno al agregar comentario' },
      { status: 500 }
    );
  }
}
