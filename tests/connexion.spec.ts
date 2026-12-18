import { test, expect, type Page } from '@playwright/test';
import { API_URL } from '../playwright.config';
import { openStudio } from './helpers';

// L'API est simulée avec page.route : on vérifie ce que fait le studio, pas l'API (elle a ses propres tests).
const ADA = { id: 1, email: 'ada@example.com', nom: 'Ada', avatar: null, comptes: ['github'] };
const connecte = (page: Page) => page.route(`${API_URL}/moi`, (r) => r.fulfill({ json: ADA }));

test.describe('Connexion', () => {
  test('sans compte, le bouton ouvre la fenêtre de connexion', async ({ page }) => {
    await openStudio(page);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    const dlg = page.getByRole('dialog', { name: 'Se connecter' });
    await expect(dlg).toBeVisible();
    await expect(dlg.getByRole('button', { name: 'Continuer avec GitHub' })).toBeVisible();
    await expect(dlg.getByRole('button', { name: 'Continuer avec Google' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dlg).toBeHidden();
  });

  test("GitHub : envoie le jeton de l'API en POST", async ({ page }) => {
    await openStudio(page);
    await page.route(`${API_URL}/auth/jeton`, (r) => r.fulfill({ json: { jeton: 'jeton-123' } }));
    const envoi = page.waitForRequest((r) => r.url() === `${API_URL}/auth/github`);
    await page.route(`${API_URL}/auth/github`, (r) => r.fulfill({ status: 204 }));
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await page.getByRole('button', { name: 'Continuer avec GitHub' }).click();
    const req = await envoi;
    expect(req.method()).toBe('POST');
    expect(req.postData()).toBe('authenticity_token=jeton-123');
  });

  test('connecté : menu avec e-mail, puis déconnexion', async ({ page }) => {
    await openStudio(page);
    await connecte(page);
    await page.reload();
    const compte = page.getByRole('button', { name: 'Compte de Ada' });
    await expect(compte).toBeVisible();

    await page.route(`${API_URL}/session`, (r) => r.fulfill({ status: 204 }));
    await compte.click();
    await expect(page.getByRole('menu')).toContainText('ada@example.com');
    await page.getByRole('menuitem', { name: 'Se déconnecter' }).click();
    await expect(page.getByRole('button', { name: 'Se connecter' })).toBeVisible();
    await expect(page.getByRole('status')).toContainText('Tu es déconnecté.');
  });

  test('au retour de GitHub, un message puis une adresse propre', async ({ page }) => {
    await openStudio(page);
    await connecte(page);
    await page.goto('/?connexion=ok');
    await expect(page.getByRole('status')).toContainText('Tu es connecté.');
    await expect(page).toHaveURL(/\/$/);
  });

  test("si l'API ne répond pas, le studio marche sans bouton de compte", async ({ page }) => {
    await page.route(`${API_URL}/**`, (r) => r.abort());
    await page.goto('/');
    await expect(page.locator('#c')).toBeVisible();
    await expect(page.locator('#compteBtn')).toBeHidden();
  });
});
