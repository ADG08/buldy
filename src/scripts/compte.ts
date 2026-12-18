// Connexion au compte (GitHub ou Google), par l'API Rails (api/README.md).
// Le studio marche sans compte : sans API_URL, ou si l'API ne répond pas, le bouton reste caché.
import { API_URL } from 'astro:env/client';
import { openMenu, toast } from './ui';
import { icon } from '../components/icons';

interface Moi { id: number; email: string; nom: string | null; avatar: string | null; comptes: string[] }

const btn = document.querySelector<HTMLButtonElement>('#compteBtn')!;
const dlg = document.querySelector<HTMLDialogElement>('#connexionDlg')!;
const api = (chemin: string) => `${API_URL}${chemin}`;

/** La personne connectée, null si personne, undefined si l'API ne répond pas. */
async function lireMoi(): Promise<Moi | null | undefined> {
  try {
    const r = await fetch(api('/moi'), { credentials: 'include' });
    if (r.status === 401) return null;
    return r.ok ? await r.json() : undefined;
  } catch {
    return undefined;
  }
}

/** Part chez GitHub ou Google : un formulaire POST avec le jeton anti-CSRF de l'API (exigé par OmniAuth). */
async function seConnecter(fournisseur: string) {
  try {
    const r = await fetch(api('/auth/jeton'), { credentials: 'include' });
    const { jeton } = await r.json();
    const form = document.createElement('form');
    form.method = 'post';
    form.action = api(`/auth/${fournisseur}`);
    form.hidden = true;
    const champ = Object.assign(document.createElement('input'), { type: 'hidden', name: 'authenticity_token', value: jeton });
    form.append(champ);
    document.body.append(form);
    form.submit();
  } catch {
    toast("Connexion impossible pour l'instant. Réessaie dans un moment.", 'error');
  }
}

async function seDeconnecter() {
  await fetch(api('/session'), { method: 'DELETE', credentials: 'include' }).catch(() => {});
  afficher(null);
  toast('Tu es déconnecté.');
}

function afficher(moi: Moi | null) {
  btn.hidden = false;
  btn.classList.toggle('is-avatar', !!moi?.avatar);
  if (moi) {
    const nom = moi.nom || moi.email;
    btn.innerHTML = moi.avatar ? `<img class="avatar" src="${encodeURI(moi.avatar)}" alt="" referrerpolicy="no-referrer">` : icon('user');
    btn.title = btn.ariaLabel = `Compte de ${nom}`;
    btn.setAttribute('aria-haspopup', 'menu');
    btn.onclick = () => openMenu(btn, [{ heading: moi.email }, { label: 'Se déconnecter', onClick: seDeconnecter }]);
  } else {
    btn.innerHTML = icon('user');
    btn.title = btn.ariaLabel = 'Se connecter';
    btn.setAttribute('aria-haspopup', 'dialog');
    btn.onclick = () => dlg.showModal();
  }
}

/** Au retour de GitHub ou Google, l'API ajoute ?connexion=ok, echec ou trop. On l'affiche, puis on nettoie l'adresse. */
function lireRetour() {
  const url = new URL(location.href), retour = url.searchParams.get('connexion');
  if (!retour) return;
  if (retour === 'ok') toast('Tu es connecté.');
  else if (retour === 'trop') toast('Trop de tentatives. Réessaie dans quelques minutes.', 'error');
  else toast("La connexion n'a pas abouti.", 'error');
  url.searchParams.delete('connexion');
  history.replaceState(null, '', url);
}

dlg.querySelectorAll<HTMLButtonElement>('[data-fournisseur]').forEach((b) =>
  b.addEventListener('click', () => seConnecter(b.dataset.fournisseur!)));

if (API_URL) {
  lireRetour();
  lireMoi().then((moi) => { if (moi !== undefined) afficher(moi); });
}
