import { test, expect } from '@playwright/test';

test.describe('Design system', () => {
  test("s'ouvre sans erreur, et chaque lien du sommaire mène à sa section", async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('/design-system');
    await expect(page).toHaveTitle(/design system/i);
    const hrefs = await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    expect(hrefs.length).toBeGreaterThan(5);
    for (const h of new Set(hrefs)) {
      if (h === '#') continue;
      await expect(page.locator(h), `section ${h}`).toHaveCount(1);
    }
    expect(errors).toEqual([]);
  });

  test('le studio et la doc se répondent', async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 1280) < 700, 'sur mobile, le lien vers la doc est masqué');
    await page.goto('/');
    await page.locator('a[href="/design-system"]').first().click();
    await expect(page).toHaveURL(/design-system/);
    await page.locator('a[href="/"]').first().click();
    await expect(page.locator('#c')).toBeVisible();
  });
});
