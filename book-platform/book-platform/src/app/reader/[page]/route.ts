import path from 'path';

export async function GET(
  request: Request,
  { params }: { params: { page: string } }
) {

  const page = params.page;

  const imageUrl = `/images/book/${page}.jpg`;

  return Response.redirect(
    new URL(imageUrl, request.url)
  );
}