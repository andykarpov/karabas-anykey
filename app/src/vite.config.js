import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    base: './',
    
    plugins: [
      vue(),
      viteSingleFile(),
      tailwindcss()
    ],
    
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    
    build: {
      target: 'es2022',
      assetsInlineLimit: 100000000,
      chunkSizeWarningLimit: 100000000,
      cssCodeSplit: false,
      brotliSize: false,
      write: true,
      
      rollupOptions: {
        inlineDynamicImports: true,
        output: {
          manualChunks: undefined
        }
      }
    },

    test: {
      globals: true,
      environment: 'jsdom',
      alias: {
        '@/': fileURLToPath(new URL('./src', import.meta.url))
      },
      exclude: [
        '**/tests/e2e/**',
        '**/node_modules/**',
        '**/dist/**'
      ]
    }
  };
});
