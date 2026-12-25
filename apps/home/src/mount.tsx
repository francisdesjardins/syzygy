import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';

// Penumbra, and it is imported before anything that reads it: the four sheets are this site's
// palette outright, and `app.css` below them is the reset and the element defaults.
import './styles/fonts.css';
import 'penumbra/tokens.system.css';
import 'penumbra/tokens.skin.base.css';
import './styles/tokens.overrides.css';
import './styles/tokens.skin.css';
import './styles/app.css';

import { TranslationProvider } from './i18n';
import { MainLayout } from './layouts/MainLayout';

/** Render one document's page: `index.html` and `404.html` each have an entry that calls it. */
export function mount(page: ReactNode): void {
  const rootElement = document.getElementById('root');
  if (rootElement) {
    createRoot(rootElement).render(
      <StrictMode>
        <TranslationProvider>
          <MainLayout>{page}</MainLayout>
        </TranslationProvider>
      </StrictMode>
    );
  }
}
