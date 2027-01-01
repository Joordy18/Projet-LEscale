import {
  MEDIA_URL_PREFIX,
  photoMimeTypes,
  type PhotoMimeType,
  type PhotoStorage,
  type StoredPhoto,
} from '../photo-storage';
import type { PrismaClient } from './generated/client';

/** Extrait l'identifiant d'un nom de fichier, ou `null` si le nom n'a pas la forme attendue. */
function photoId(fileName: string): string | null {
  return (
    /^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.(?:jpg|png|webp)$/.exec(fileName)?.[1] ?? null
  );
}

/** Stocke les photos des ressources dans PostgreSQL (ADR 008). */
export class PostgresPhotoStorage implements PhotoStorage {
  /**
   * @param prisma Client Prisma.
   */
  constructor(private readonly prisma: PrismaClient) {}

  async save(content: Uint8Array, mimeType: PhotoMimeType): Promise<string> {
    const { id } = await this.prisma.photo.create({
      data: { content: new Uint8Array(content), mimeType },
      select: { id: true },
    });

    return `${MEDIA_URL_PREFIX}${id}.${photoMimeTypes[mimeType]}`;
  }

  async read(fileName: string): Promise<StoredPhoto | null> {
    const id = photoId(fileName);

    return id
      ? this.prisma.photo.findUnique({ where: { id }, select: { content: true, mimeType: true } })
      : null;
  }

  async remove(url: string): Promise<void> {
    const id = url.startsWith(MEDIA_URL_PREFIX)
      ? photoId(url.slice(MEDIA_URL_PREFIX.length))
      : null;

    // Les photos du jeu d'essai (`/resources/…`) sont des fichiers du dépôt : rien à supprimer.
    if (id) {
      await this.prisma.photo.deleteMany({ where: { id } });
    }
  }
}
