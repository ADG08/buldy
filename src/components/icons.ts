// Le jeu d'icônes de Buldy : une seule source pour le studio, la doc et le HTML créé en JavaScript.
// Toutes sur une grille de 16 × 16, trait de 1,6 aux bouts arrondis, couleur du texte (currentColor).
// Jamais d'emoji ni de caractère comme icône : leur rendu change d'un système à l'autre et ils se centrent mal.

const stroke = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';

const PATHS = {
  chevron: `<path d="M5.75 3.5 10.25 8 5.75 12.5" ${stroke} stroke-width="1.8"/>`,
  back: `<path d="M13 8H3.5M7.5 4 3.5 8l4 4" ${stroke}/>`,
  more: `<circle cx="3.5" cy="8" r="1.3" fill="currentColor"/><circle cx="8" cy="8" r="1.3" fill="currentColor"/><circle cx="12.5" cy="8" r="1.3" fill="currentColor"/>`,
  close: `<path d="M4 4l8 8M12 4l-8 8" ${stroke}/>`,
  dice: `<rect x="2.5" y="2.5" width="11" height="11" rx="3" ${stroke}/><circle cx="5.75" cy="5.75" r="1.1" fill="currentColor"/><circle cx="10.25" cy="10.25" r="1.1" fill="currentColor"/><circle cx="8" cy="8" r="1.1" fill="currentColor"/>`,
  mic: `<rect x="5.5" y="1.75" width="5" height="8" rx="2.5" ${stroke}/><path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.25" ${stroke}/>`,
  play: `<path d="M5 3.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5Z" fill="currentColor"/>`,
  pause: `<rect x="4" y="3" width="3" height="10" rx="1" fill="currentColor"/><rect x="9" y="3" width="3" height="10" rx="1" fill="currentColor"/>`,
  undo: `<path d="M6 3.5 2.5 7 6 10.5M3 7h6.5a3.5 3.5 0 0 1 0 7H8" ${stroke}/>`,
  redo: `<path d="M10 3.5 13.5 7 10 10.5M13 7H6.5a3.5 3.5 0 0 0 0 7H8" ${stroke}/>`,
  help: `<circle cx="8" cy="8" r="6" ${stroke}/><path d="M6.3 6.2a1.8 1.8 0 1 1 2.5 1.7c-.5.2-.8.6-.8 1.1v.3" ${stroke}/><circle cx="8" cy="11.4" r=".9" fill="currentColor"/>`,
  swatch: `<circle cx="8" cy="8" r="6" ${stroke}/><path d="M8 2a6 6 0 0 1 0 12Z" fill="currentColor"/>`,
  sliders: `<path d="M2.5 5h11M2.5 11h11" ${stroke}/><circle cx="6" cy="5" r="1.8" fill="var(--paper-0)" ${stroke}/><circle cx="10.5" cy="11" r="1.8" fill="var(--paper-0)" ${stroke}/>`,
  grid: `<rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1.5" ${stroke}/><rect x="9" y="2.5" width="4.5" height="4.5" rx="1.5" ${stroke}/><rect x="2.5" y="9" width="4.5" height="4.5" rx="1.5" ${stroke}/><rect x="9" y="9" width="4.5" height="4.5" rx="1.5" ${stroke}/>`,
  eyedropper: `<path d="M10.5 2.5l3 3-1.5 1.5-3-3zM9 4l3 3-6 6H3v-3z" ${stroke}/>`,
} as const;

export type IconName = keyof typeof PATHS;
export const ICON_NAMES = Object.keys(PATHS) as IconName[];

/** Le SVG d'une icône, prêt à poser dans du HTML. `cls` s'ajoute à la classe « ico ». */
export const icon = (name: IconName, size = 16, cls = '') =>
  `<svg class="ico${name === 'chevron' ? ' chev' : ''}${cls ? ' ' + cls : ''}" viewBox="0 0 16 16" width="${size}" height="${size}" aria-hidden="true">${PATHS[name]}</svg>`;
