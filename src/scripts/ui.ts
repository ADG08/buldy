// Petits composants flottants du design system, créés à la demande :
// menu contextuel, fenêtre de saisie, fenêtre de confirmation, message bref (toast).
// Tous en verre dépoli (.pop.card), au clavier comme à la souris. Remplacent prompt(), confirm() et alert().

const el = (html: string) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild as HTMLElement;
};
const esc = (t: unknown) =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/* ---------- menu contextuel ---------- */
export type MenuItem =
  | { label: string; onClick: () => void; danger?: boolean; checked?: boolean; disabled?: boolean }
  | { heading: string }
  | 'sep';

let closeMenu: (() => void) | null = null;

/** Ouvre un menu sous `anchor`. Flèches pour se déplacer, Entrée pour choisir, Échap pour fermer. */
export function openMenu(anchor: HTMLElement, items: MenuItem[]) {
  closeMenu?.();
  const menu = el(`<div class="pop card menu" role="menu"></div>`);
  for (const it of items) {
    if (it === 'sep') menu.append(el(`<hr>`));
    else if ('heading' in it) menu.append(el(`<div class="menu-head">${esc(it.heading)}</div>`));
    else {
      const b = el(`<button type="button" role="menuitem" class="${it.danger ? 'danger' : ''}"${it.disabled ? ' disabled' : ''}>` +
        `<span class="tick" aria-hidden="true">${it.checked ? '✓' : ''}</span>${esc(it.label)}</button>`);
      b.addEventListener('click', () => { close(); it.onClick(); });
      menu.append(b);
    }
  }
  document.body.append(menu);
  // sous l'ancre, aligné à droite ; on remonte s'il n'y a pas la place
  const r = anchor.getBoundingClientRect(), m = menu.getBoundingClientRect();
  const left = Math.max(8, Math.min(innerWidth - m.width - 8, r.right - m.width));
  const top = r.bottom + 6 + m.height > innerHeight - 8 ? Math.max(8, r.top - 6 - m.height) : r.bottom + 6;
  Object.assign(menu.style, { left: `${left}px`, top: `${top}px` });
  anchor.setAttribute('aria-expanded', 'true');

  const btns = () => [...menu.querySelectorAll<HTMLButtonElement>('button:not([disabled])')];
  btns()[0]?.focus();
  const onKey = (e: KeyboardEvent) => {
    const list = btns(), i = list.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') { e.preventDefault(); close(); anchor.focus(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length]?.focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length]?.focus(); }
    else if (e.key === 'Tab') close();
  };
  const onDown = (e: PointerEvent) => { if (!menu.contains(e.target as Node) && !anchor.contains(e.target as Node)) close(); };
  function close() {
    menu.remove(); anchor.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('pointerdown', onDown, true);
    window.removeEventListener('resize', close);
    closeMenu = null;
  }
  document.addEventListener('keydown', onKey, true);
  document.addEventListener('pointerdown', onDown, true);
  window.addEventListener('resize', close);
  closeMenu = close;
}

/* ---------- fenêtres (dialog natif : focus gardé dedans, Échap pour annuler) ---------- */
function dialog(inner: string): HTMLDialogElement {
  const d = el(`<dialog class="pop card dlg"><form method="dialog">${inner}</form></dialog>`) as HTMLDialogElement;
  document.body.append(d);
  d.addEventListener('close', () => setTimeout(() => d.remove(), 200));
  // clic à côté de la fenêtre : annuler
  d.addEventListener('pointerdown', (e) => { if (e.target === d) d.close('cancel'); });
  d.showModal();
  return d;
}

export interface AskTextOptions {
  title: string;
  label: string;
  value?: string;
  ok?: string;
  /** un menu en plus (ex. le groupe où ranger l'agent) */
  choice?: { label: string; options: string[]; value: string };
}
/** Demande un nom. Renvoie null si on annule. */
export function askText(o: AskTextOptions): Promise<{ text: string; choice?: string } | null> {
  const d = dialog(
    `<h2>${esc(o.title)}</h2>` +
    `<label class="field"><span>${esc(o.label)}</span><input class="text-input" name="t" value="${esc(o.value ?? '')}" autocomplete="off" required></label>` +
    (o.choice ? `<label class="field"><span>${esc(o.choice.label)}</span><select name="c">${o.choice.options.map((x) =>
      `<option${x === o.choice!.value ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></label>` : '') +
    `<div class="dlg-actions"><button class="btn ghost" value="cancel" formnovalidate>Annuler</button><button class="btn primary" value="ok">${esc(o.ok ?? 'OK')}</button></div>`,
  );
  const input = d.querySelector<HTMLInputElement>('[name=t]')!;
  input.select();
  return new Promise((res) => d.addEventListener('close', () => {
    const text = input.value.trim();
    res(d.returnValue === 'ok' && text ? { text, choice: d.querySelector<HTMLSelectElement>('[name=c]')?.value } : null);
  }));
}

export interface AskConfirmOptions { title: string; text?: string; ok?: string; danger?: boolean }
/** Demande une confirmation. Le bouton d'annulation a le focus : Entrée par erreur ne supprime rien. */
export function askConfirm(o: AskConfirmOptions): Promise<boolean> {
  const d = dialog(
    `<h2>${esc(o.title)}</h2>${o.text ? `<p>${esc(o.text)}</p>` : ''}` +
    `<div class="dlg-actions"><button class="btn ghost" value="cancel">Annuler</button>` +
    `<button class="btn ${o.danger === false ? 'primary' : 'danger'}" value="ok">${esc(o.ok ?? 'Supprimer')}</button></div>`,
  );
  d.querySelector<HTMLButtonElement>('[value=cancel]')!.focus();
  return new Promise((res) => d.addEventListener('close', () => res(d.returnValue === 'ok')));
}

/* ---------- message bref ---------- */
let toastBox: HTMLElement | null = null;
/** Affiche un message quelques secondes en bas de l'écran (annoncé aux lecteurs d'écran). */
export function toast(msg: string, kind: 'info' | 'error' = 'info') {
  toastBox ??= document.body.appendChild(el(`<div class="toasts" role="status" aria-live="polite"></div>`));
  const t = el(`<div class="pop card toast${kind === 'error' ? ' error' : ''}">${esc(msg)}</div>`);
  toastBox.append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, kind === 'error' ? 6000 : 2600);
}
