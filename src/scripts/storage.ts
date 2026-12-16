// Le projet s'appelait « Bulle » : ses données étaient rangées sous des clés « bulle-… ».
// Au premier chargement, on les recopie sous « buldy-… » pour ne perdre aucun agent, puis on efface les anciennes.
// Sans effet les fois suivantes (importé par le studio et par le sélecteur de couleur).
try {
  for (const k of Object.keys(localStorage)) {
    if (!k.startsWith('bulle-')) continue;
    const nk = 'buldy-' + k.slice(6);
    if (localStorage.getItem(nk) === null) localStorage.setItem(nk, localStorage.getItem(k) ?? '');
    localStorage.removeItem(k);
  }
} catch { /* stockage indisponible (navigation privée) : rien à migrer */ }
export {};
