// Verre liquide : réfraction, reflet qui suit la souris, pastille des sélecteurs.
// Chargé une seule fois par page, depuis src/layouts/Base.astro.

declare global {
  interface Window { placePills?: () => void }
}

import './colorpicker';

const root = document.documentElement;
type UAData = { brands?: { brand: string }[] };
const ua = (navigator as Navigator & { userAgentData?: UAData }).userAgentData;
// la réfraction (filtre SVG dans backdrop-filter) ne marche que dans Chromium : Dia, Chrome, Arc, Edge
if (root.dataset.refract === 'on' && ua?.brands?.some((b) => /Chromium/.test(b.brand))) {
  root.classList.add('refract');
}

// reflet qui suit la souris sur chaque carte
document.addEventListener('pointermove', (e) => {
  for (const c of document.querySelectorAll<HTMLElement>('.card')) {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', `${e.clientX - r.left}px`);
    c.style.setProperty('--my', `${e.clientY - r.top}px`);
  }
}, { passive: true });

// pastille qui glisse vers le choix actif d'un <Seg>
export function placePills() {
  document.querySelectorAll<HTMLElement>('.seg').forEach((seg) => {
    let pill = seg.querySelector<HTMLElement>(':scope > .pill');
    if (!pill) {
      pill = document.createElement('span');
      pill.className = 'pill';
      seg.prepend(pill);
    }
    const on = seg.querySelector<HTMLElement>('button.on');
    if (!on || !seg.offsetWidth) { pill.style.opacity = '0'; return; }
    const key = on.dataset.v ?? on.textContent ?? '';
    const moved = pill.dataset.v && pill.dataset.v !== key;
    Object.assign(pill.style, {
      opacity: '1', left: `${on.offsetLeft}px`, top: `${on.offsetTop}px`,
      width: `${on.offsetWidth}px`, height: `${on.offsetHeight}px`,
    });
    if (moved) { pill.classList.remove('stretch'); void pill.offsetWidth; pill.classList.add('stretch'); }
    pill.dataset.v = key;
  });
}
window.placePills = placePills;

// <Seg local> : sélecteur autonome (démos), sans le moteur du studio
document.querySelectorAll<HTMLElement>('.seg[data-local]').forEach((seg) => {
  seg.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    seg.querySelectorAll('button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    placePills();
  });
});

// <Slider number local> : garde le champ numérique et le slider d'accord
document.querySelectorAll<HTMLElement>('.row[data-local]').forEach((row) => {
  const range = row.querySelector<HTMLInputElement>('input[type=range]');
  const num = row.querySelector<HTMLInputElement>('input.num');
  if (!range || !num) return;
  range.addEventListener('input', () => { num.value = range.value; });
  num.addEventListener('input', () => { range.value = num.value; });
});

const ro = new ResizeObserver(() => placePills());
ro.observe(document.body);
document.querySelectorAll('.scroll, .card, .seg').forEach((el) => ro.observe(el));
placePills();
