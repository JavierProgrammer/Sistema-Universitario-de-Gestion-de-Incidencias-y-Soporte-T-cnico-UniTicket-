import crypto from 'crypto';
import { cookies } from 'next/headers';
import { prisma } from './prisma';

const SECRET_KEY = process.env.SESSION_SECRET || 'mediticket_hospital_system_super_secret_key_2026';
export const AUTH_COOKIE_NAME = 'auth_session';

// Genera el hash de contrasena con scrypt y salt aleatorio
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

// Compara una contrasena ingresada contra el hash almacenado en la base de datos
export function verifyPassword(password: string, storedHash: string): boolean {
  try {
    // Si la contraseña era de texto plano antigua (ej: del seed '123')
    if (!storedHash.includes(':')) {
      return password === storedHash;
    }

    const [salt, key] = storedHash.split(':');
    const keyBuffer = Buffer.from(key, 'hex');
    const derivedKey = crypto.scryptSync(password, salt, 64);
    return crypto.timingSafeEqual(keyBuffer, derivedKey);
  } catch (err) {
    return false;
  }
}

// Crea un token de sesion firmado con HMAC valido por 7 dias
export function createSessionToken(userId: string): string {
  const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 días
  const data = JSON.stringify({ userId, expiresAt });
  const base64Data = Buffer.from(data).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SECRET_KEY)
    .update(base64Data)
    .digest('base64url');

  return `${base64Data}.${signature}`;
}

// Valida la firma y vigencia del token y devuelve el id del usuario
export function verifySessionToken(token: string): string | null {
  try {
    const [base64Data, signature] = token.split('.');
    if (!base64Data || !signature) return null;

    const expectedSignature = crypto
      .createHmac('sha256', SECRET_KEY)
      .update(base64Data)
      .digest('base64url');

    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      return null;
    }

    const jsonString = Buffer.from(base64Data, 'base64url').toString('utf8');
    const { userId, expiresAt } = JSON.parse(jsonString);

    if (Date.now() > expiresAt) {
      return null;
    }

    return userId;
  } catch (err) {
    return null;
  }
}

// Lee la cookie auth_session y consulta al usuario activo en SQLite
export async function getCurrentUserFromCookie() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    if (!token) return null;

    const userId = verifySessionToken(token);
    if (!userId) return null;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        avatar: true,
      },
    });

    return user;
  } catch (error) {
    return null;
  }
}
