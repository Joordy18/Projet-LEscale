import { getServices } from '@/lib/services';

/** `GET /media/[file]` : sert une photo de ressource téléversée par un gestionnaire. */
export async function GET(_request: Request, context: RouteContext<'/media/[file]'>) {
  const { file } = await context.params;
  const photo = await getServices().photos.read(file);

  if (!photo) {
    return new Response('Introuvable', { status: 404 });
  }

  return new Response(photo.content, {
    headers: {
      'Content-Type': photo.mimeType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      // Le navigateur ne doit jamais interpréter ce fichier autrement que comme une image.
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
