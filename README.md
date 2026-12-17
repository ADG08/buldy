# Buldy, studio de personnages

Studio pour créer de petits personnages en verre aux yeux animés, et les exporter en PNG, GIF ou vidéo. Fait avec [Astro](https://docs.astro.build).

## Commandes

| Commande          | Effet                                          |
| :---------------- | :--------------------------------------------- |
| `npm install`     | Installe les dépendances                       |
| `npm run dev`     | Serveur local sur `http://localhost:4321`      |
| `npm run build`   | Génère le site statique dans `./dist/`         |
| `npm run preview` | Affiche la version générée avant de la publier |

Node 22.23.4 ou plus récent (version paire).

## Structure

```text
public/
  favicon.svg
  tetes/orange.json        données de la tête « Orange »
src/
  layouts/Base.astro       <html>, styles globaux, filtres de verre, fond
  components/
    GlassFilters.astro     filtres SVG de réfraction
    markup.ts              HTML des composants créés à la volée (agents, groupes, éléments, préréglages)
    ui/                    composants du design system (Button, Seg, Slider, Card…)
    docs/                  composants de la page de doc (DocSection, TokenTile…)
  data/
    studio.ts              listes de choix (formes, yeux, états…)
    tokens.ts              tokens documentés sur /design-system
  pages/
    index.astro            le studio  →  /
    design-system.astro    la doc     →  /design-system
  scripts/
    glass.ts               verre liquide : réfraction, reflet, pastille des sélecteurs
    studio.js              moteur du studio (canvas, yeux, états, exports, historique)
    colorpicker.ts         sélecteur de couleur en verre (remplace celui du navigateur)
    ui.ts                  menus, fenêtres et messages
    storage.ts             reprise des données enregistrées sous l'ancien nom
    gif.js                 encodeur GIF
  styles/
    global.css             tokens (:root) et styles des composants
    docs.css               mise en page de la doc
```

## Ajouter un composant

1. Crée-le dans `src/components/ui/` et son style dans `src/styles/global.css`, avec uniquement des tokens.
2. Si le studio le crée en JavaScript, écris son HTML une seule fois dans `src/components/markup.ts` : le studio et le composant Astro l'appellent tous les deux.
3. Donne-lui tous ses états : survol, appui, focus clavier (`:focus-visible`), désactivé, et ajoute leurs classes forcées (`.is-hover`, `.is-active`, `.is-focus`).
4. Utilise-le dans le studio (`src/pages/index.astro`).
5. Dans `src/pages/design-system.astro` : un exemple, une grille d'états (`<StateGrid>`) et sa règle d'usage.

## Branches et pull requests

`main` contient toujours une version qui marche. Rien n'y arrive sans pull request.

| Branche       | Pour                                   |
| :------------ | :------------------------------------- |
| `feat/…`      | une fonctionnalité                     |
| `fix/…`       | un bug                                 |
| `refactor/…`  | réorganiser sans changer le résultat   |
| `chore/…`     | dépendances, configuration             |

Une PR = un sujet. Elle dit ce qui change, pourquoi, et comment le vérifier (modèle dans `.github/pull_request_template.md`). On fusionne en *squash* pour garder un historique lisible.
