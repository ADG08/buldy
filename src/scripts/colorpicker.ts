import './storage';
// Sélecteur de couleur en verre liquide. Il remplace la fenêtre du navigateur (impossible à styliser)
// pour TOUS les <input type="color"> de la page, y compris ceux créés plus tard par le studio.
// L'input reste la source de vérité : on change sa valeur et on envoie 'input' / 'change',
// donc le moteur du studio n'a rien à savoir.

type HSV = { h: number; s: number; v: number };
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hex2rgb = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const rgb2hex = (r: number, g: number, b: number) => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
function hex2hsv(hex: string): HSV {
  const [r, g, b] = hex2rgb(hex).map((x) => x / 255);
  const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  let h = 0;
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}
function hsv2hex({ h, s, v }: HSV) {
  const f = (n: number) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return rgb2hex(f(5) * 255, f(3) * 255, f(1) * 255);
}

// teintes du design system proposées en raccourci
const SWATCHES = ['--violet', '--violet-soft', '--mint', '--mint-soft', '--pink', '--peach', '--sky-blue', '--ink', '--paper-0'];
const RECENT_KEY = 'buldy-couleurs-recentes';

let pop: HTMLElement | null = null;
let target: HTMLInputElement | null = null;
let hsv: HSV = { h: 0, s: 0, v: 0 };

function build() {
  const el = document.createElement('div');
  el.className = 'card cpick';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Couleur');
  el.hidden = true;
  el.innerHTML = `
    <div class="cpick-sv" tabindex="0" role="slider" aria-label="Saturation et luminosité"><i class="cpick-dot"></i></div>
    <input class="cpick-hue" type="range" min="0" max="360" step="1" aria-label="Teinte" />
    <div class="cpick-row">
      <span class="cpick-prev" aria-hidden="true"></span>
      <input class="num cpick-hex" maxlength="7" spellcheck="false" aria-label="Code hexadécimal" />
      ${'EyeDropper' in window ? '<button type="button" class="icon-btn cpick-eye" title="Pipette" aria-label="Pipette"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M10.5 2.5l3 3-1.6 1.6-3-3zM8.9 4.1l3 3-6 6H3v-2.9z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></button>' : ''}
    </div>
    <div class="cpick-sw" role="group" aria-label="Couleurs du design system"></div>
    <div class="cpick-sw cpick-recent" role="group" aria-label="Récentes"></div>`;
  document.body.append(el);

  const sv = el.querySelector<HTMLElement>('.cpick-sv')!;
  const drag = (e: PointerEvent) => {
    const r = sv.getBoundingClientRect();
    hsv.s = clamp((e.clientX - r.left) / r.width);
    hsv.v = 1 - clamp((e.clientY - r.top) / r.height);
    commit();
  };
  sv.addEventListener('pointerdown', (e) => { sv.setPointerCapture(e.pointerId); drag(e); sv.addEventListener('pointermove', drag); });
  sv.addEventListener('pointerup', () => { sv.removeEventListener('pointermove', drag); remember(); });
  sv.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? .1 : .02;
    const k: Record<string, () => void> = {
      ArrowLeft: () => (hsv.s = clamp(hsv.s - step)), ArrowRight: () => (hsv.s = clamp(hsv.s + step)),
      ArrowUp: () => (hsv.v = clamp(hsv.v + step)), ArrowDown: () => (hsv.v = clamp(hsv.v - step)),
    };
    if (k[e.key]) { e.preventDefault(); k[e.key](); commit(); }
  });
  const hue = el.querySelector<HTMLInputElement>('.cpick-hue')!;
  hue.addEventListener('input', () => { hsv.h = +hue.value; commit(); });
  hue.addEventListener('change', remember);
  const hex = el.querySelector<HTMLInputElement>('.cpick-hex')!;
  hex.addEventListener('input', () => {
    const v = hex.value.trim().replace(/^#?/, '#');
    hex.setCustomValidity(/^#[0-9a-f]{6}$/i.test(v) ? '' : 'invalide');
    if (!hex.validity.valid) return;
    hsv = hex2hsv(v.toLowerCase()); commit(false);
  });
  hex.addEventListener('change', remember);
  el.querySelector('.cpick-eye')?.addEventListener('click', async () => {
    try {
      const { sRGBHex } = await new (window as unknown as { EyeDropper: new () => { open(): Promise<{ sRGBHex: string }> } }).EyeDropper().open();
      hsv = hex2hsv(sRGBHex); commit(); remember();
    } catch { /* annulé */ }
  });
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-c]');
    if (b) { hsv = hex2hsv(b.dataset.c!); commit(); remember(); }
  });
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); close(true); } });
  return el;
}

function swatch(c: string, name: string) {
  return `<button type="button" class="cpick-chip" data-c="${c}" title="${name}" aria-label="${name}" style="--c:${c}"></button>`;
}
function fillSwatches() {
  const cs = getComputedStyle(document.documentElement);
  const toHex = (v: string) => {
    const probe = document.createElement('i'); probe.style.color = v; document.body.append(probe);
    const m = getComputedStyle(probe).color.match(/\d+/g)!; probe.remove();
    return rgb2hex(+m[0], +m[1], +m[2]);
  };
  pop!.querySelector('.cpick-sw')!.innerHTML = SWATCHES.map((t) => swatch(toHex(cs.getPropertyValue(t).trim()), t)).join('');
  const recent: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  const r = pop!.querySelector<HTMLElement>('.cpick-recent')!;
  r.hidden = !recent.length;
  r.innerHTML = recent.map((c) => swatch(c, c)).join('');
}

// dessine l'état courant et l'envoie à l'input
function commit(updateHex = true) {
  if (!pop || !target) return;
  const c = hsv2hex(hsv);
  pop.style.setProperty('--hue', `hsl(${hsv.h} 100% 50%)`);
  pop.style.setProperty('--col', c);
  const dot = pop.querySelector<HTMLElement>('.cpick-dot')!;
  dot.style.left = `${hsv.s * 100}%`; dot.style.top = `${(1 - hsv.v) * 100}%`;
  pop.querySelector<HTMLElement>('.cpick-sv')!.setAttribute('aria-valuetext', c);
  (pop.querySelector('.cpick-hue') as HTMLInputElement).value = String(Math.round(hsv.h));
  if (updateHex) (pop.querySelector('.cpick-hex') as HTMLInputElement).value = c;
  if (target.value !== c) {
    target.value = c;
    target.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
function remember() {
  if (!target) return;
  target.dispatchEvent(new Event('change', { bubbles: true }));
  const recent: string[] = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  localStorage.setItem(RECENT_KEY, JSON.stringify([target.value, ...recent.filter((c) => c !== target!.value)].slice(0, 9)));
}

function place() {
  if (!pop || !target) return;
  const r = target.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, m = 12;
  let x = r.left, y = r.bottom + 8;
  if (x + w > innerWidth - m) x = innerWidth - m - w;
  if (y + h > innerHeight - m) y = r.top - 8 - h; // pas la place en dessous : au-dessus
  pop.style.left = `${Math.max(m, x)}px`; pop.style.top = `${Math.max(m, y)}px`;
}

function open(input: HTMLInputElement) {
  pop ??= build();
  if (target === input && !pop.hidden) { close(true); return; }
  target = input;
  hsv = hex2hsv(input.value || '#000000');
  fillSwatches();
  pop.hidden = false;
  input.setAttribute('aria-expanded', 'true');
  commit(); place();
  pop.querySelector<HTMLElement>('.cpick-sv')!.focus({ preventScroll: true });
}
function close(refocus = false) {
  if (!pop || pop.hidden) return;
  pop.hidden = true;
  target?.setAttribute('aria-expanded', 'false');
  if (refocus) target?.focus();
  target = null;
}

// on intercepte la fenêtre native : clic, Entrée et Espace
document.addEventListener('click', (e) => {
  const input = (e.target as HTMLElement).closest<HTMLInputElement>('input[type=color]');
  if (input) { e.preventDefault(); if (!input.disabled) open(input); return; }
  if (pop && !pop.hidden && !pop.contains(e.target as Node)) close();
}, true);
document.addEventListener('keydown', (e) => {
  const input = (e.target as HTMLElement).closest?.<HTMLInputElement>('input[type=color]');
  if (input && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(input); }
}, true);
addEventListener('resize', () => close());
document.addEventListener('scroll', () => place(), true);
