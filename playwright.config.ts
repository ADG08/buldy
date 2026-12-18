// Tests de bout en bout : le site construit, servi par `astro preview`, sur trois tailles d'écran.
import { defineConfig, devices } from '@playwright/test';

const PORT = 4329;
const CI = !!process.env.CI;
export const API_URL = 'http://api.buldy.test';

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  workers: CI ? 1 : undefined,   // recommandé par Playwright en CI : des résultats stables
  globalTimeout: CI ? 10 * 60_000 : undefined,   // arrête avant le job, pour que le rapport sorte quand même
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'fr-FR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'ordinateur', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'tablette', use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, hasTouch: true } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: `npm run build && npx astro preview --port ${PORT} --ignore-lock`,
    url: `http://localhost:${PORT}`,
    // une API fictive : les tests la simulent avec page.route (voir tests/connexion.spec.ts)
    env: { API_URL },
    reuseExistingServer: !CI,
    timeout: 120_000,
  },
});
