/** Ruta a un archivo de `public/` o a otra página, aunque la web viva en una subcarpeta. */
export const ruta = (file: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${file}`;

/**
 * Enlace a una sección de la portada desde la página `desde` (Astro.url.pathname).
 * En la misma portada queda en «#id»: con la ruta entera, una dirección con parámetros (los que agrega Instagram) recargaría la página.
 */
export const seccion = (id: string, desde: string) => (desde === ruta('') ? `#${id}` : ruta(`#${id}`));
