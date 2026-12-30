import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
      input: './src/components.ts',
      output: {
        entryFileNames: 'components.js',
      },
    },
  },
});
