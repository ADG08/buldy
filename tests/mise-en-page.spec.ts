import { test, expect } from '@playwright/test';
import { openStudio, openPanel, isDesktop, isMobile } from './helpers';

test.describe('Mise en page', () => {
  test('rien ne déborde horizontalement', async ({ page }) => {
    await openStudio(page);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('ordinateur : trois colonnes', async ({ page }) => {
    test.skip(!isDesktop(page), 'ordinateur seulement');
    await openStudio(page);
    await expect(page.locator('#leftPanel')).toBeInViewport();
    await expect(page.locator('#rightPanel')).toBeInViewport();
    await expect(page.locator('.mtabs')).toBeHidden();
  });

  test('tablette et mobile : un panneau à la fois, fermé par Échap', async ({ page }) => {
    test.skip(isDesktop(page), 'tablette et mobile seulement');
    await openStudio(page);
    await expect(page.locator('#leftPanel')).not.toBeInViewport({ ratio: 0.5 });
    await openPanel(page, 'left');
    await expect(page.locator('#scrim')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#scrim')).toBeHidden();
    await openPanel(page, 'right');
    await expect(page.locator('#leftPanel')).not.toBeInViewport({ ratio: 0.5 });
  });

  test('mobile : onglets en bas et cibles de 44 px', async ({ page }) => {
    test.skip(!isMobile(page), 'mobile seulement');
    await openStudio(page);
    await expect(page.locator('.mtabs')).toBeVisible();
    const box = await page.locator('#undoBtn').boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });
});
