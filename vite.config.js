import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { devAdminGate } from './scripts/dev-gate-plugin.js';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), devAdminGate()],
});
