import { test, expect } from '@playwright/test';
import { openStudio, openPanel, slider, setSlider, isDesktop } from './helpers';

test.describe('Studio', () => {
  test("s'ouvre sans erreur", async ({ page }) => {
    const errors = await openStudio(page);
    await expect(page).toHaveTitle(/Buldy/);
    await expect(page.locator('#exportOpen')).toBeVisible();
    await page.waitForTimeout(500);
    expect(errors).toEqual([]);
  });

  test('lecture et pause', async ({ page }) => {
    await openStudio(page);
    const play = page.locator('#playBtn');
    await expect(play).toHaveAttribute('aria-pressed', 'false');
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'true');
    await expect(play).toHaveAccessibleName('Pause');
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'false');
  });

  test("changer d'état et d'expression", async ({ page }) => {
    await openStudio(page);
    const ecoute = page.locator('#etats button[data-v="ecoute"]');
    await ecoute.click();
    await expect(ecoute).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#etats button[data-v="repos"]')).toHaveAttribute('aria-pressed', 'false');
    const joie = page.locator('#exprs button').nth(1);
    await joie.click();
    await expect(joie).toHaveAttribute('aria-pressed', 'true');
  });

  test('annuler et rétablir un réglage', async ({ page }) => {
    await openStudio(page);
    const undo = page.locator('#undoBtn'), redo = page.locator('#redoBtn');
    await expect(undo).toBeDisabled();
    await openPanel(page, 'left');
    const before = await slider(page, 'size').inputValue();
    await setSlider(page, 'size', 1.4);
    await expect(slider(page, 'size')).toHaveValue('1.4');
    await expect(undo).toBeEnabled();
    await page.keyboard.press('Escape');
    await undo.click();
    await expect(slider(page, 'size')).toHaveValue(before);
    await expect(redo).toBeEnabled();
    await redo.click();
    await expect(slider(page, 'size')).toHaveValue('1.4');
  });

  test('aléatoire change le personnage et se rattrape', async ({ page }) => {
    await openStudio(page);
    const state = () => page.evaluate(() => localStorage.getItem('buldy-studio'));
    const before = await state();
    await page.locator('#random').click();
    await page.waitForTimeout(500);
    expect(await state()).not.toEqual(before);
    await page.locator('#undoBtn').click();
    await page.waitForTimeout(100);
    expect(JSON.parse((await state())!)).toMatchObject(JSON.parse(before ?? '{}'));
  });

  test("enregistrer un agent, et le retrouver après rechargement", async ({ page }) => {
    await openStudio(page);
    await openPanel(page, 'right');
    await page.locator('#libSave').click();
    const dlg = page.locator('dialog[open]');
    await dlg.locator('input[name="t"]').fill('Testeur');
    await dlg.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page.locator('#lib')).toContainText('Testeur');
    await page.reload();
    await openPanel(page, 'right');
    await expect(page.locator('#lib')).toContainText('Testeur');
  });

  test("exporter en PNG", async ({ page }) => {
    test.skip(!isDesktop(page), "sur écran tactile, l'export passe par la feuille de partage du système");
    await openStudio(page);
    await page.locator('#exportOpen').click();
    const dlg = page.locator('#exportDlg');
    await expect(dlg).toBeVisible();
    await dlg.locator('#expFormat button[data-v="png"]').click();
    await dlg.locator('#expName').fill('test-buldy');
    const [file] = await Promise.all([page.waitForEvent('download'), dlg.locator('#expGo').click()]);
    expect(file.suggestedFilename()).toBe('test-buldy.png');
  });

  test('raccourcis clavier', async ({ page }) => {
    test.skip(!isDesktop(page), 'pas de clavier sur tablette ni sur mobile');
    await openStudio(page);
    await page.locator('body').press('?');
    await expect(page.locator('#keysDlg')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#keysDlg')).toBeHidden();
    await page.locator('body').press('2');
    await expect(page.locator('#etats button[data-v="ecoute"]')).toHaveAttribute('aria-pressed', 'true');
  });
});
