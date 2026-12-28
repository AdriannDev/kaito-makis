/**
 * Videos mudos y cortos: se cargan cuando están por verse y se detienen al salir de la pantalla.
 * El botón los pausa. Con movimiento reducido o ahorro de datos no arrancan solos: esperan al botón.
 */
export function videos() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
  for (const box of document.querySelectorAll<HTMLElement>('[data-video]')) {
    const video = box.querySelector('video')!;
    const button = box.querySelector<HTMLButtonElement>('[data-video-boton]')!;
    const name = button.getAttribute('aria-label')!.replace(/^\S+ /, '');
    let wanted = !calm;
    let seen = false;

    const sync = () => {
      if (wanted && seen) video.play().catch(() => { wanted = false; paint(); });
      else video.pause();
    };
    const paint = () => {
      box.toggleAttribute('data-corre', wanted);
      button.setAttribute('aria-label', `${wanted ? 'Pausar' : 'Reproducir'} ${name}`);
    };

    video.addEventListener('playing', () => box.setAttribute('data-listo', ''), { once: true });
    button.addEventListener('click', () => {
      wanted = !wanted;
      paint();
      sync();
    });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { threshold: 0.2 }).observe(box);
    paint();
  }
}
