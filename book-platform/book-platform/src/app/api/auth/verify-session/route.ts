import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    success: true,
    email: 'buyer@getup.com',
  });
}