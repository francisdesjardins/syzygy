import { memo } from 'react';

import { useDocumentHead } from '../hooks/useDocumentHead';
import { useTranslation } from '../i18n';
import styles from './NotFound.module.css';

/**
 * What an address with no page behind it answers. Cloudflare Pages serves the built `404.html`,
 * with a 404, for every path that no file and no rule of `public/_redirects` takes.
 *
 * The page an address promised is hidden, so the drawing is an eclipse, and the moon is a cat.
 */
export const NotFound = memo(() => {
  const { t, language } = useTranslation();

  useDocumentHead({ title: t('seo.notFound.title') });

  return (
    <main className={styles['page']}>
      <div className={styles['message']}>
        <h1 className={styles['heading']}>{t('notFound.title')}</h1>
        <p className={styles['reason']}>{t('notFound.reason')}</p>
        <p>
          <a className={styles['home']} href={`/?lng=${language}`}>
            {t('notFound.home')}
          </a>
        </p>
      </div>
      <figure className={styles['eclipse']}>
        <svg viewBox="0 0 240 240" aria-hidden="true">
          <circle className={styles['sun']} cx="120" cy="120" r="116" />
          {/* An annular eclipse: the ears stay inside the sun, or a dark page would swallow them. */}
          <g className={styles['cat']}>
            <circle cx="120" cy="132" r="80" />
            <path d="M44.8 104.6 C51 87 54 62 58 43 Q60 35 67 39 C82 47 95 56 106 66 Z" />
            <path d="M195.2 104.6 C189 87 186 62 182 43 Q180 35 173 39 C158 47 145 56 134 66 Z" />
          </g>
          <g className={styles['eyes']}>
            <path d="M66 131 C74 112 98 114 106 141 C92 154 72 150 66 131 Z" />
            <path d="M174 131 C166 112 142 114 134 141 C148 154 168 150 174 131 Z" />
          </g>
          <g className={styles['cat']}>
            <ellipse cx="86" cy="133" rx="4.5" ry="14" />
            <ellipse cx="154" cy="133" rx="4.5" ry="14" />
          </g>
        </svg>
        <figcaption>{t('notFound.eclipse')}</figcaption>
      </figure>
    </main>
  );
});

NotFound.displayName = 'NotFound';
