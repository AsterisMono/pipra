import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    root: '.',
    setupFiles: ['dotenv/config'],
  },
  plugins: [tsconfigPaths()],
});
