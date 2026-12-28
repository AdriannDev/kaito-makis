import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/fotos/*.jpg', { eager: true });

/** Foto de la página de inicio por su nombre de archivo en src/assets/fotos, sin la extensión. */
export function foto(id: string) {
  const file = files[`../assets/fotos/${id}.jpg`];
  if (!file) throw new Error(`Falta src/assets/fotos/${id}.jpg`);
  return file.default;
}

/** Anchos a servir: los de siempre que sean menores que el original, y el original. */
export const anchos = (src: ImageMetadata) => [...[360, 540, 800, 1080].filter((w) => w < src.width), src.width];
