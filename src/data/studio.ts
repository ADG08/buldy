// Données partagées par les pages Astro (le moteur src/scripts/studio.js a ses propres tables).
/** Un choix d'un sélecteur <Seg>. */
export interface Option { v: string; label: string }

export const ETATS = [
  { v: 'repos', label: 'Repos' },
  { v: 'ecoute', label: 'Écoute' },
  { v: 'reflechit', label: 'Réfléchit' },
  { v: 'parle', label: 'Parle' },
] as const;
export type Etat = (typeof ETATS)[number]['v'];

export const EXPRESSIONS = ['Neutre', 'Joie', 'Endormi', 'Surpris', 'Fâché', 'Triste', 'Méfiant', 'Amoureux', "Clin d'œil", 'Gêné'];

const opts = (list: [string, string][]): Option[] => list.map(([v, label]) => ({ v, label }));
export const SEG = {
  shape: opts([['orbe', 'Orbe'], ['avatar', 'Avatar'], ['blob', 'Blob'], ['galet', 'Galet']]),
  material: opts([['brillant', 'Brillant'], ['verre', 'Verre'], ['mat', 'Mat'], ['holo', 'Holo']]),
  eyes: opts([['pilule', 'Pilule'], ['point', 'Point'], ['anneau', 'Anneau'], ['aucun', 'Aucun']]),
  look: opts([['souris', 'Souris'], ['balade', 'Balade'], ['elements', 'Éléments'], ['fixe', 'Fixe']]),
  bg: opts([['uni', 'Uni'], ['degrade', 'Dégradé'], ['radial', 'Radial'], ['image', 'Image'], ['vide', 'Vide']]),
  frame: opts([['carre', 'Carré'], ['icone', 'Icône'], ['cercle', 'Cercle']]),
};
