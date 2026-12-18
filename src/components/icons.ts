// Le jeu d'icônes de Buldy : une seule source pour le studio, la doc et le HTML créé en JavaScript.
// Toutes sur une grille de 16 × 16, trait de 1,6 aux bouts arrondis, couleur du texte (currentColor).
// Jamais d'emoji ni de caractère comme icône : leur rendu change d'un système à l'autre et ils se centrent mal.

const stroke = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';

const PATHS = {
  chevron: `<path d="M5.75 3.5 10.25 8 5.75 12.5" ${stroke} stroke-width="1.8"/>`,
  back: `<path d="M13 8H3.5M7.5 4 3.5 8l4 4" ${stroke}/>`,
  user: `<circle cx="8" cy="5.5" r="2.75" ${stroke}/><path d="M2.75 13.75a5.25 5.25 0 0 1 10.5 0" ${stroke}/>`,
  logout: `<path d="M6.5 2.75H4a1.25 1.25 0 0 0-1.25 1.25v8c0 .69.56 1.25 1.25 1.25h2.5M10 5l3 3-3 3M13 8H6.5" ${stroke}/>`,
  // logos des fournisseurs de connexion : couleurs imposées par leurs chartes, pas par nos tokens
  github: `<path fill="currentColor" d="M8 .2a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.08-2.7-1.08-.36-.92-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.23.83 1.23.83.71 1.23 1.87.87 2.33.67.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.22 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 .2Z"/>`,
  google: `<path fill="#4285F4" d="M15.68 8.18c0-.57-.05-1.11-.15-1.64H8v3.1h4.3a3.68 3.68 0 0 1-1.6 2.42v2h2.6c1.52-1.4 2.38-3.45 2.38-5.88Z"/><path fill="#34A853" d="M8 16c2.16 0 3.97-.72 5.3-1.94l-2.6-2c-.71.48-1.63.76-2.7.76-2.08 0-3.84-1.4-4.47-3.29H.85v2.07A8 8 0 0 0 8 16Z"/><path fill="#FBBC05" d="M3.53 9.53a4.8 4.8 0 0 1 0-3.06V4.4H.85a8 8 0 0 0 0 7.2l2.68-2.07Z"/><path fill="#EA4335" d="M8 3.18c1.17 0 2.23.4 3.06 1.2l2.3-2.3A7.7 7.7 0 0 0 8 0 8 8 0 0 0 .85 4.4l2.68 2.07C4.16 4.58 5.92 3.18 8 3.18Z"/>`,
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
