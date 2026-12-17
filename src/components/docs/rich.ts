// Met en forme un texte de la doc avec les pièces du design system :
// --token, <Composant …> et .classe deviennent des <code> (avec une pastille de couleur ajoutée par la page).
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export const rich = (text: string) =>
  esc(text)
    // <Seg class="grid5"> (déjà échappé en &lt;…&gt;)
    .replace(/&lt;[A-Z][\w]*(?:[^&]|&quot;)*?&gt;/g, (m) => `<code>${m}</code>`)
    // --token, --pad-ctl-y / -x
    .replace(/(^|[\s(«])(--[a-z0-9-]+)/g, (_, pre, t) => `${pre}<code>${t}</code>`)
    // .classe (pas un point de fin de phrase)
    .replace(/(^|[\s(])(\.[a-z][\w-]*(?:\.[a-z][\w-]*)*)/g, (_, pre, c) => `${pre}<code>${c}</code>`)
    // :focus-visible
    .replace(/(^|[\s(])(:[a-z][\w-]*)/g, (_, pre, c) => `${pre}<code>${c}</code>`);
