import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import type {Plugin} from 'vite';
import {defineConfig, loadEnv} from 'vite';

/** Vite SPA fallback serves index.html for /admindashboard — route to the real admin page. */
function admindashboardRoute(): Plugin {
  const rewrite = (req: {url?: string}, _res: unknown, next: () => void) => {
    const raw = req.url ?? '';
    const pathname = raw.split('?')[0] ?? '';
    if (pathname === '/admindashboard' || pathname === '/admindashboard/') {
      const query = raw.includes('?') ? raw.slice(raw.indexOf('?')) : '';
      req.url = `/admindashboard/index.html${query}`;
    }
    next();
  };
  return {
    name: 'admindashboard-route',
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    },
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [admindashboardRoute(), react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
