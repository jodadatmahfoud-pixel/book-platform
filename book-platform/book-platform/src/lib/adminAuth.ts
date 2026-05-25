import { NextRequest } from 'next/server';

export function verifyAdminAuth(request: NextRequest): boolean {

  const authHeader = request.headers.get('authorization');

  if (!authHeader) return false;

  const token = authHeader.replace('Bearer ', '');

  const realToken = process.env.ADMIN_SECRET_KEY;

  if (!realToken) return false;

  return token === realToken;
}