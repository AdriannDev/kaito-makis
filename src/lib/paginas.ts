/** La página de la carta se trabaja aparte: los enlaces hacia ella aparecen solos cuando el archivo existe. */
export const hayCarta = Object.keys(import.meta.glob('../pages/carta.astro')).length > 0;
