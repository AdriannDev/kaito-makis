/** Ruta a un archivo de `public/`, aunque la web viva en una subcarpeta. */
export const ruta = (file: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${file}`;
