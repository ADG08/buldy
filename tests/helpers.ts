import { expect, type Page } from '@playwright/test';
import { API_URL } from '../playwright.config';

/** Ouvre le studio sur un état neuf et relève les erreurs de la page. */
export async function openStudio(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // les réponses de l'API simulée (401 compris) ne sont pas des erreurs du studio
  page.on('console', (m) => { if (m.type() === 'error' && !m.location().url.startsWith(API_URL)) errors.push(m.text()); });
  // par défaut, personne n'est connecté
  await page.route(`${API_URL}/moi`, (r) => r.fulfill({ status: 401, json: { erreur: 'non connecté' } }));
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.locator('#c')).toBeVisible();
  return errors;
}

/** Ouvre un panneau comme le ferait la personne : onglet sur mobile, bouton de bord sur tablette. */
export async function openPanel(page: Page, side: 'left' | 'right') {
  const panel = page.locator(side === 'left' ? '#leftPanel' : '#rightPanel');
  const tab = page.locator(`.mtabs [data-open="${side}"]`);
  const edge = page.locator(`.edge-btn.${side}`);
  const hidden = await page.locator('.app').evaluate((el, k) => el.classList.contains('hide-' + k), side);
  if (!hidden) return panel;   // déjà ouvert (ordinateur)
  if (await tab.isVisible()) await tab.click();
  else if (await edge.isVisible()) await edge.click();
  await expect(panel).toBeInViewport();
  return panel;
}

/** Un slider du studio, relié à une clé de l'état (size, eyes.size…). */
export const slider = (page: Page, k: string) => page.locator(`#leftPanel input[type="range"][data-k="${k}"]`);

/** Change la valeur d'un slider comme un glisser, puis attend que l'historique l'enregistre (400 ms). */
export async function setSlider(page: Page, k: string, value: number) {
  await slider(page, k).evaluate((el: HTMLInputElement, v) => {
    el.value = String(v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
  await page.waitForTimeout(500);
}

export const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1280) < 700;
export const isDesktop = (page: Page) => (page.viewportSize()?.width ?? 1280) >= 1100;
