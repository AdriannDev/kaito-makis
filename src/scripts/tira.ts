/** Lleva un botón al centro de su tira horizontal. */
export function centrar(tira: HTMLElement, el: Element) {
  const a = tira.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  tira.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2) });
}

/** Al pasar con el teclado, la tira avanza para que el botón enfocado se vea entero. */
export function seguirFoco(tira: HTMLElement) {
  tira.addEventListener('focusin', (e) => {
    const el = e.target as Element;
    if (el.matches(':focus-visible')) centrar(tira, el);
  });
}
