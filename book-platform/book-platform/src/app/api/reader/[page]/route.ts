import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: { page: string } }
) {
  const pageNum = Number(params.page);

  if (!pageNum || pageNum < 1 || pageNum > 192) {
    return NextResponse.json(
      { error: 'Invalid page' },
      { status: 400 }
    );
  }

  const imageUrl = new URL(`/images/book/${pageNum}.jpg`, request.url);

  return NextResponse.redirect(imageUrl);
}