import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// « vite build » : site statique + PWA. « vite build --mode single » : un seul fichier HTML autonome.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), { name: 'pwa-liens', transformIndexHtml: (h: string) => (mode === 'single' ? h : h.replace(/<meta name="claude:search"[^>]*>\n/, '')).replace('<!--PWA-->', mode === 'single' ? '' : '<link rel="manifest" href="./manifest.webmanifest"><link rel="icon" href="./icone.svg"><link rel="apple-touch-icon" href="./icone-192.png">') }, ...(mode === 'single' ? [viteSingleFile()] : [])],
  publicDir: mode === 'single' ? false : 'public',
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist', target: 'es2020', assetsInlineLimit: mode === 'single' ? 1e8 : 4096 },
}));
