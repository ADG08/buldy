// @ts-check
import { defineConfig, envField } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  env: {
    schema: {
      // Adresse de l'API (comptes). Sans elle, le studio marche sans connexion et le bouton reste caché.
      API_URL: envField.string({ context: 'client', access: 'public', optional: true }),
    },
  },
});
