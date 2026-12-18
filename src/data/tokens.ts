// Les tokens documentés sur /design-system. Les valeurs vivent dans src/styles/global.css (:root).
export interface Token { token: string; name: string; use?: string; contrast?: string; min?: number }

export const ENCRE: Token[] = [
  { token: '--ink', name: 'Encre', use: 'Titres et texte principal', contrast: '14,4' },
  { token: '--ink-2', name: 'Encre 2', use: 'Libellés, texte secondaire', contrast: '7,3' },
  { token: '--ink-3', name: 'Encre 3', use: 'Aides, valeurs, choix inactifs', contrast: '4,6' },
  { token: '--ink-4', name: 'Encre 4', use: 'Jamais pour du texte : graduations, désactivé', contrast: '2,9' },
];
export const PAPIER: Token[] = [
  { token: '--paper-0', name: 'Papier 0', use: 'Blanc pur, cartes à plat' },
  { token: '--paper-1', name: 'Papier 1', use: "Zones à plat, cartes d'exemple" },
  { token: '--paper-2', name: 'Papier 2', use: 'Bas des cartes à plat' },
  { token: '--paper-3', name: 'Papier 3', use: "Creux d'un rail, damier" },
  { token: '--bg-1', name: 'Fond 1', use: 'Fond, côté lumière' },
  { token: '--bg-2', name: 'Fond 2', use: 'Fond, milieu' },
  { token: '--bg-3', name: 'Fond 3', use: 'Fond, côté ombre' },
];
export const TEINTES: Token[] = [
  { token: '--violet', name: 'Violet', use: "La couleur de l'app" },
  { token: '--violet-soft', name: 'Violet doux', use: 'État Repos, orbe' },
  { token: '--mint', name: 'Menthe', use: 'Verre menthe' },
  { token: '--mint-soft', name: 'Menthe douce', use: 'État Écoute, fond' },
  { token: '--pink', name: 'Rose', use: 'État Réfléchit, fond' },
  { token: '--peach', name: 'Pêche', use: 'État Parle' },
  { token: '--sky-blue', name: 'Bleu ciel', use: 'Lueur du fond' },
];
export const ROLES: Token[] = [
  { token: '--accent', name: 'Accent', use: 'Surfaces : soulignés, anneaux, sélection', contrast: '4,1', min: 3 },
  { token: '--accent-text', name: 'Accent texte', use: 'Texte et liens en violet', contrast: '5,2' },
  { token: '--gel', name: 'Verre irisé', use: 'Bouton principal, texte en --on-accent', contrast: '4,7' },
  { token: '--gel-mint', name: 'Verre menthe', use: 'Mode actif, texte en --on-mint (encre)', contrast: '10,2' },
  { token: '--iris', name: 'Irisé', use: 'Un seul élément mis en avant' },
  { token: '--alert', name: 'Alerte', use: 'Suppression, erreurs', contrast: '4,9' },
];
export const RAYONS = [
  { token: '--r-xs', value: '6', use: 'code, petites marques' },
  { token: '--r-sm', value: '10', use: 'champs, miniatures' },
  { token: '--r-md', value: '16', use: 'rails, groupes, pistes, zones' },
  { token: '--r-lg', value: '28', use: 'grandes cartes de verre' },
  { token: '--r-pill', value: '∞', use: 'boutons, menus, poignées, traits' },
];
export const ESPACEMENTS = [4, 8, 12, 16, 20, 24, 32, 48, 64].map((px) => ({ token: `--s-${px / 4}`, px }));
export const MISE_EN_PAGE = [
  { token: '--gap-app', value: '16 (--s-4)', use: "Tour de l'écran et écart entre les cartes" },
  { token: '--pad-card', value: '20 (--s-5)', use: 'Marge intérieure de toutes les cartes de verre' },
  { token: '--pad-ctl-y / -x', value: '8 × 16', use: 'Marge intérieure des boutons' },
  { token: '--ctl-sm / --ctl-md', value: '28 / 36', use: 'Les 2 hauteurs de contrôle (36 / 44 au doigt)' },
  { token: '--drawer-w', value: '340', use: 'Largeur d\'un tiroir sur tablette' },
  { token: '--tabbar-h / --tab-h', value: '64 / 48', use: 'Barre d\'onglets du mobile, et un onglet' },
  { token: '--icon', value: '16', use: 'Taille des icônes' },
];

// Qui passe devant qui. Toujours un de ces tokens, jamais un nombre posé au hasard.
export const SUPERPOSITION = [
  { token: '--z-edge', value: '3', use: 'Boutons posés sur le bord d\'une carte' },
  { token: '--z-scrim', value: '55', use: 'Voile derrière un tiroir' },
  { token: '--z-drawer', value: '60', use: 'Tiroirs et feuilles' },
  { token: '--z-tabbar', value: '70', use: 'Barre d\'onglets du mobile' },
  { token: '--z-pop', value: '1000', use: 'Menus, fenêtres, sélecteur de couleur' },
  { token: '--z-toast', value: '1100', use: 'Messages' },
];

export const SOMMAIRE = [
  { groupe: '', liens: [['intro', 'Bienvenue'], ['principes', 'Principes']] },
  { groupe: 'Fondations', liens: [['couleurs', 'Couleurs'], ['typo', 'Typographie'], ['verre', 'Verre liquide'], ['formes', 'Rayons & espacements'], ['mouvement', 'Mouvement'], ['icones', 'Icônes']] },
  { groupe: 'Composants', liens: [['boutons', 'Boutons'], ['selecteurs', 'Sélecteurs'], ['champs', 'Champs'], ['cartes', 'Cartes & panneaux'], ['agents', 'Agents & groupes'], ['menus', 'Menus & fenêtres']] },
  { groupe: 'Personnages', liens: [['etats', 'États & expressions']] },
] as const;

export interface TypeLevel { token: string; name: string; spec: string; use: string; sample: string; cls?: string; style: string }
// L'échelle typographique, du plus petit au plus grand. Les exemples utilisent les vrais tokens.
export const TYPO: TypeLevel[] = [
  { token: '--text-label', name: 'Libellé', spec: '11 · 600 · majuscules +0,06em', use: 'Titres de section, ÉTAT / EXPRESSION, en-têtes de tableau, règle', sample: 'Forme', style: 'font-size:var(--text-label);font-weight:var(--w-strong);letter-spacing:var(--track-label);text-transform:uppercase;color:var(--ink-3)' },
  { token: '--text-sm', name: 'Petit', spec: '12 · 400', use: 'Aides, valeurs, noms des agents, petits boutons', sample: 'En export, la souris est remplacée par « Balade ».', style: 'font-size:var(--text-sm);color:var(--ink-3)' },
  { token: '--text-base', name: 'Texte', spec: '13 · 400 (500 pour les contrôles)', use: 'Le texte normal, boutons, sélecteurs, champs', sample: 'Glisse le personnage ou les éléments.', style: 'font-size:var(--text-base)' },
  { token: '--text-lead', name: 'Introduction', spec: '15 · 400 · interligne 1,6', use: 'Le paragraphe sous un titre de la doc', sample: 'La matière de toute l\'interface.', style: 'font-size:var(--text-lead);line-height:var(--lh-prose);color:var(--ink-2)' },
  { token: '--text-title', name: 'Titre de carte', spec: '17 · 600 · −0,01em', use: 'Propriétés, Agents, la marque', sample: 'Propriétés', style: 'font-size:var(--text-title);font-weight:var(--w-strong);letter-spacing:var(--track-title)' },
  { token: '--text-page', name: 'Titre de page', spec: '28 · 600 · −0,02em', use: 'Titres de section de la doc', sample: 'Agents et groupes', style: 'font-family:var(--font-display);font-size:var(--text-page);font-weight:var(--w-strong);letter-spacing:var(--track-page)' },
  { token: '--text-display', name: 'Affiche', spec: '44 · 600 · −0,03em', use: "L'accueil de la doc, et rien d'autre", sample: 'Buldy', style: 'font-family:var(--font-display);font-size:var(--text-display);font-weight:var(--w-strong);letter-spacing:var(--track-display);line-height:var(--lh-tight)' },
];

export const ELEVATIONS = [
  { token: '--elev-1', name: 'Posé', use: 'Champs numériques, petits boutons ronds' },
  { token: '--elev-2', name: 'Soulevé', use: 'Boutons, pastille, poignées, blocs, agents' },
  { token: '--elev-2-hover', name: 'Soulevé · survol', use: 'Un peu plus haut sous la souris' },
  { token: '--elev-3', name: 'Flottant', use: 'Les grandes cartes de verre' },
];
export const EFFETS = [
  { token: '--glass-depth', name: 'Épaisseur', use: 'Lumière floue en haut et en bas, à l\'intérieur du bord', cls: '' },
  { token: '--light-gel', name: 'Gel', use: 'Éclat flou en haut, fond profond, jamais de trait net (+ --glow-violet)', cls: 'fx-gel' },
  { token: '--well', name: 'Creux', use: 'Rails des sélecteurs, sliders', cls: 'fx-well' },
  { token: '--hairline', name: 'Liseré', use: 'Bord du verre et de l\'aperçu', cls: 'fx-well' },
  { token: '--ring-select', name: 'Sélection', use: 'Bloc sélectionné, agent ouvert', cls: '' },
  { token: '--ring-focus', name: 'Focus clavier', use: 'Tous les contrôles, au clavier seulement', cls: '' },
];
export const DUREES = [
  { token: '--dur-fast', value: '0,2 s', use: 'Survol, appui, couleur, apparition', ms: 200 },
  { token: '--dur-base', value: '0,35 s', use: 'Panneaux, mise en page', ms: 350 },
  { token: '--dur-slow', value: '0,5 s', use: 'La pastille qui glisse', ms: 500 },
];
