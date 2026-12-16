// Le HTML des composants que le studio crée à la volée (agents, groupes, éléments, préréglages).
// Une seule source : le studio (src/scripts/studio.js) et les composants Astro de la doc
// (LibItem, GroupHead) appellent ces fonctions. Ne recopie jamais ce HTML ailleurs.

/** Échappe un texte venu de l'utilisateur (nom d'agent, de groupe) avant de le mettre dans du HTML. */
export const esc = (t: unknown) =>
  String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const CHEV = `<svg class="chev" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M5.75 3.5 10.25 8 5.75 12.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export interface LibItemProps { name: string; thumb?: string; on?: boolean; dirty?: boolean }
/** Vignette d'agent : un bouton pour l'ouvrir, un « ⋯ » pour son menu (renommer, dupliquer, déplacer, exporter, supprimer). */
export const libItem = ({ name, thumb = '', on, dirty }: LibItemProps) =>
  `<div class="lib-item${on ? ' on' : ''}" draggable="true">` +
  `<button type="button" class="lib-open" title="Ouvrir · F2 : renommer"${on ? ' aria-current="true"' : ''}>` +
  `<img src="${esc(thumb)}" alt="" draggable="false"><span class="name">${dirty ? '<i class="dot" title="Modifié, pas encore mis à jour"></i>' : ''}${esc(name)}</span></button>` +
  `<button type="button" class="more" aria-haspopup="menu" aria-expanded="false" aria-label="Options de ${esc(name)}">⋯</button></div>`;

export interface GroupHeadProps { name: string; count: number; open?: boolean }
/** En-tête de groupe : il replie ou déplie le groupe ; le « ⋯ » ouvre son menu (renommer, exporter, supprimer). */
export const groupHead = ({ name, count, open = true }: GroupHeadProps) =>
  `<div class="group-head">` +
  `<button type="button" class="gopen" aria-expanded="${!!open}">${CHEV}<span class="gname">${esc(name)}</span><span class="count">${count}</span></button>` +
  `<button type="button" class="more" aria-haspopup="menu" aria-expanded="false" aria-label="Options du groupe ${esc(name)}">⋯</button></div>`;

export interface StickerProps { kind: 'img' | 'spark'; src?: string; color?: string; s: number; selected?: boolean }
/** Ligne d'un élément posé sur l'image (icône importée ou étincelle) : aperçu, taille, suppression. */
export const stickerRow = ({ kind, src, color, s, selected }: StickerProps) =>
  `<div class="st${selected ? ' sel' : ''}">` +
  `<div class="thumb"${kind === 'img' && src ? ` style="background-image:url(${esc(src)})"` : ''}>` +
  (kind === 'spark' ? `<input type="color" value="${esc(color)}" aria-label="Couleur de l'étincelle">` : '') +
  `</div><input type="range" min="30" max="500" value="${s}" aria-label="Taille de l'élément">` +
  `<input type="number" class="num" min="10" value="${Math.round(s)}" aria-label="Taille de l'élément">` +
  `<button type="button" class="x" aria-label="Supprimer l'élément">×</button></div>`;

export interface ChipProps { label: string; color: string }
/** Pastille de préréglage : une bille de couleur + un nom. */
export const chip = ({ label, color }: ChipProps) =>
  `<button type="button" class="chip" data-p="${esc(label)}"><i aria-hidden="true" style="background:radial-gradient(circle at 35% 30%,#fff,${esc(color)} 50%,color-mix(in srgb,${esc(color)},#000 40%))"></i>${esc(label)}</button>`;

/** Transforme une chaîne HTML en élément (côté navigateur). */
export const toEl = (html: string) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild as HTMLElement;
};
