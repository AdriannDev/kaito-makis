import type { ImageMetadata } from 'astro';
import datos from '../data/carta-fotos.json';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/carta/*.webp', { eager: true });

/** La foto de un producto de la carta, si ya hay una. */
export const foto = (id: string): ImageMetadata | undefined => files[`../assets/carta/${id}.webp`]?.default;

/** Lo que se ve en la foto y, si hace falta, el punto que el recorte no debe cortar. */
export const sobre = (id: string) => (datos as Record<string, { alt: string; focus?: string }>)[id];
