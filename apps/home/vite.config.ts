import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import type { ViteDevServer } from 'vite';

/**
 * Every folder the deploy fills with a build of its own: each playground.
 *
 * Each playground is its own build, dropped into `public/playground/<capability>/` by the deploy. A
 * request for the bare directory has to reach that build's `index.html`; without this it answers
 * 404, as the host does without the `_redirects` rules.
 *
 * The names here are capabilities, not libraries: `dialog`, `boot` and `design` outlive whatever the
 * packages behind them are called. **The list has to grow with `PLAYGROUNDS` in `deploy.mjs`** — a
 * folder missing here answers 404 instead of its build, which looks like a routing bug
 * in the playground and is not one.
 */
const BUILT_FOLDERS: readonly string[] = [
  'playground/dialog',
  'playground/boot',
  'playground/design',
];

/** Serve an assembled playground in dev the way Cloudflare serves it in production. */
const playgroundRewrites = {
  name: 'playground-rewrites',
  configureServer(server: ViteDevServer): void {
    // eslint-disable-next-line max-params -- connect's middleware arity is the framework's.
    server.middlewares.use((req, _res, next) => {
      const match = /^\/([^?]+)\/(\?.*)?$/.exec(req.url ?? '');
      if (match?.[1] !== undefined && BUILT_FOLDERS.includes(match[1])) {
        req.url = `/${match[1]}/index.html${match[2] ?? ''}`;
      }
      next();
    });
  },
};

export default defineConfig({
  plugins: [react(), playgroundRewrites],
  // Two documents and no router: an address neither names answers 404 here as it does on the host.
  appType: 'mpa',
  build: {
    target: 'es2024',
    minify: 'oxc',
    sourcemap: false,
    rolldownOptions: {
      input: {
        index: fileURLToPath(new URL('index.html', import.meta.url)),
        404: fileURLToPath(new URL('404.html', import.meta.url)),
      },
      output: {
        manualChunks(id: string): string | undefined {
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'vendor';
          }
          return undefined;
        },
      },
    },
  },
  // Ports are assigned across the repository rather than negotiated at startup, and the table lives
  // in the root README. `strictPort` is the half that matters: without it Vite slides quietly to the
  // next free port, and a Playwright run then reuses whatever answers -- which for an SPA is a 200
  // and the wrong application.
  server: {
    port: 3000,
    strictPort: true,
    open: true,
  },
  preview: {
    port: 4000,
    strictPort: true,
  },
});
