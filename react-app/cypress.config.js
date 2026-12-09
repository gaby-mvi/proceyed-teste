import { defineConfig } from 'cypress';

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    supportFile: false,
  },
  // mobile-first: o teste roda no tamanho de um celular
  viewportWidth: 390,
  viewportHeight: 844,
});
