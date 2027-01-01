-- CreateTable
CREATE TABLE "photos" (
    "id" UUID NOT NULL,
    "mime_type" TEXT NOT NULL,
    "content" BYTEA NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "photos_pkey" PRIMARY KEY ("id")
);

-- Dernier rempart si le contrôle de l'application est contourné : 2 Mo au maximum (MAX_PHOTO_BYTES).
ALTER TABLE "photos"
  ADD CONSTRAINT "photos_content_size_check" CHECK (octet_length("content") BETWEEN 1 AND 2097152);
