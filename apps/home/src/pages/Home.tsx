import { memo, useEffect, type ReactNode } from 'react';
import { useTranslation } from '../i18n';

import { useDocumentHead } from '../hooks/useDocumentHead';
import styles from './Home.module.css';

type Zone = 'umbra' | 'penumbra' | 'antumbra' | 'bead';

type ShadowProps = {
  readonly zone: Zone;
  readonly href: string;
  readonly name: string;
  readonly description: string;
  /** Further ways in beside the zone's own: its demo, its code. */
  readonly links?: readonly { readonly href: string; readonly label: string }[];
  /** What the zone tells besides, folded under its links. */
  readonly more?: ReactNode;
};

/**
 * One project, standing on the shadow it is named after.
 *
 * The light comes first, the beads that break through at the disc's edge, and then the regions the
 * eclipse casts, read outward from the middle — the full shadow, the partial one around it, and
 * what is left past its tip. So the ground each one stands on is the ordering: nothing here is
 * numbered, because the page already lightens and darkens in the order the names do. The light
 * leads because it is the piece a visitor should meet on the first screen.
 *
 * Every playground is its own build served out of `public/playground/`, and Bead, its page and its
 * demo, at its own domain, https://beadproto.dev/, so the link is a plain anchor: it leaves this
 * application rather than being matched by a router, and this application has no second page to
 * route to.
 *
 * Each one lands on the page that answers what the piece does, not on its home. A reader who has
 * decided to look has already been sold; making them navigate is asking them to decide twice.
 */
const Shadow = ({ zone, href, name, description, links, more }: ShadowProps) => {
  return (
    <li className={[styles['zone'], styles[zone]].join(' ')}>
      <a className={styles['zoneLink']} href={href}>
        {/* How much of the disc the shadow covers: all of it, half of it, only its edge — or the light at it. */}
        {zone === 'bead' ? (
          // Bead's own mark, site/src/favicon.svg of its repository, drawn in the zone's ink: the
          // disc, its lit rim, and the three beads breaking through at its edge
          <svg className={styles['mark']} viewBox="2.6 4.7 25 25" aria-hidden="true">
            <circle cx="14" cy="18" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M 15.82 7.66 A 10.5 10.5 0 0 1 24.19 15.46"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.9"
              strokeOpacity="0.6"
            />
            <circle cx="15.94" cy="6.97" r="1.8" fill="currentColor" />
            <circle cx="21.64" cy="9.81" r="2.5" fill="currentColor" />
            <circle cx="24.87" cy="15.29" r="1.5" fill="currentColor" />
          </svg>
        ) : (
          <span className={styles['mark']} aria-hidden="true" />
        )}
        <span className={styles['zoneName']}>{name}</span>
      </a>
      <p className={styles['zoneText']}>{description}</p>
      {links === undefined ? null : (
        <p className={styles['zoneSource']}>
          {links.map((link) => {
            return (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            );
          })}
        </p>
      )}
      {more}
    </li>
  );
};

export const Home = memo(() => {
  const { t, language } = useTranslation();
  // Bead's page in the language chosen here: its own choice reads `?lng=` before the browser's
  const beadPage = `https://beadproto.dev/?lng=${language}`;

  useDocumentHead({
    title: t('seo.home.title'),
    description: t('seo.home.description'),
    // The bare address is the English page and `?lng=fr` the French one, each the sitemap's: one
    // address a language, so a crawler neither folds the French into `/` nor reads two English pages.
    canonical:
      language === 'fr' ? 'https://francisdesjardins.ca/?lng=fr' : 'https://francisdesjardins.ca/',
    ogTitle: t('seo.home.ogTitle'),
    ogDescription: t('seo.home.ogDescription'),
    ogType: 'website',
  });

  // `#root` is empty when the browser looks for the fragment, so the page goes to it once it exists.
  useEffect(() => {
    const target = window.location.hash.slice(1);
    if (target !== '') {
      const element = document.getElementById(target);
      // a fold the fragment names opens before the page goes to it
      if (element instanceof HTMLDetailsElement) {
        element.open = true;
      }
      element?.scrollIntoView();
    }
  }, []);

  return (
    <main className={styles['page']}>
      <header className={styles['identity']}>
        <h1 className={styles['name']} id="main-heading">
          {t('home.name')}
        </h1>
        {/* No title under the name. What he does is the argument in the next column, not a label. */}
        {/*
          Two facts, two elements, so a narrow screen can only break between them. Written as one
          string with a `·` in it, the wrap fell inside "Breathing air" and split the joke.
        */}
        <p className={styles['byline']}>
          <span>{t('home.location.place')}</span>
          <span>{t('home.location.since')}</span>
          <span className={styles['bylineLinks']}>
            <a href="https://github.com/francisdesjardins">{t('home.location.github')}</a>
            <a href="mailto:me@francisdesjardins.ca">{t('home.location.email')}</a>
          </span>
        </p>
      </header>

      {/* What he does, first: the one paragraph a reader who has thirty seconds reads. */}
      <p className={styles['statement']}>{t('home.statement')}</p>

      <section className={styles['work']} aria-labelledby="work-heading">
        <h2 className={styles['sectionHeading']} id="work-heading">
          {t('home.work.title')}
        </h2>
        <p className={styles['workLede']}>{t('home.work.description')}</p>
        <ul className={styles['shadows']}>
          <Shadow
            zone="bead"
            href={beadPage}
            name={t('home.work.bead.name')}
            more={
              // How Bead is made, folded in the zone it is about. Bead's page links here by `#method`,
              // in both languages, so the id is an address and does not move.
              <details className={styles['more']} id="method">
                <summary>{t('home.method.title')}</summary>
                <p>{t('home.method.gates')}</p>
                <p>{t('home.method.sofar')}</p>
                <p>{t('home.method.rust')}</p>
                <p>
                  {t('home.method.author')} <a href={beadPage}>{t('home.method.page')}</a>
                  {t('home.method.pageRest')}
                </p>
              </details>
            }
            description={t('home.work.bead.description')}
            links={[
              { href: 'https://beadproto.dev/playground/', label: t('home.work.bead.demo') },
              {
                href: 'https://github.com/francisdesjardins/bead',
                label: t('home.work.bead.source'),
              },
            ]}
          />
          <Shadow
            zone="umbra"
            href="/playground/boot/#/getting-started"
            name={t('home.work.boot.name')}
            description={t('home.work.boot.description')}
          />
          <Shadow
            zone="penumbra"
            href="/playground/design/#/tokens"
            name={t('home.work.designSystem.name')}
            description={t('home.work.designSystem.description')}
          />
          <Shadow
            zone="antumbra"
            href="/playground/dialog/#/getting-started"
            name={t('home.work.dialog.name')}
            description={t('home.work.dialog.description')}
          />
        </ul>
      </section>

      {/*
        How he works, and beside it the method he published. The maxim leads it: the page opened
        on it before, and it reads as the reason for the two habits under it.
      */}
      <section className={styles['practice']} aria-labelledby="practice-heading">
        <h2 className={styles['sectionHeading']} id="practice-heading">
          {t('home.practice.title')}
        </h2>
        <blockquote className={styles['maxim']}>
          <p>{t('home.practice.enough')}</p>
        </blockquote>
        <p>{t('home.practice.habits')}</p>
        <details className={styles['more']}>
          <summary>{t('home.practice.thinkingTitle')}</summary>
          <p>{t('home.practice.thinking')}</p>
        </details>
        <p className={styles['quiet']}>{t('home.practice.secondary')}</p>
      </section>

      {/*
        A skill of its own, with a Bead decision as its example. It stands beside the eclipse and
        not in it: an agent reads it, there is no surface to try, and the four names are the four
        shadows.
      */}
      <aside className={styles['skill']} aria-labelledby="skill-heading">
        <h2 className={styles['skillName']} id="skill-heading">
          {/*
            The skill's own mark, the X of its repository's icon: the stroke that agrees in ink,
            the one that crosses it in the accent.
          */}
          <svg className={styles['skillMark']} viewBox="270 276 486 472" aria-hidden="true">
            <g className={styles['skillMarkAgree']}>
              <rect x="302" y="282" width="141" height="14" />
              <polygon points="340,296 425,296 685,728 600,728" />
              <rect x="581" y="728" width="141" height="14" />
            </g>
            <g className={styles['skillMarkDissent']}>
              <rect x="619" y="282" width="131" height="16" />
              <polygon points="642,298 700,298 383,725 323,725" />
              <rect x="275" y="725" width="131" height="17" />
            </g>
          </svg>
          <a href="https://github.com/francisdesjardins/tenth-man">{t('home.skill.name')}</a>
        </h2>
        <div className={styles['skillText']}>
          <p>{t('home.skill.description')}</p>
          <p>{t('home.skill.bead')}</p>
        </div>
        <details className={styles['more']}>
          <summary>{t('home.skill.exampleTitle')}</summary>
          <p>{t('home.skill.example')}</p>
          <p>
            <a href="https://github.com/francisdesjardins/bead/blob/main/docs/decisions/0054-a-client-connects-the-loopbacks-names-to-the-loopback-itself-through-no-resolver-and-no-proxy.md#the-tenth-man">
              {t('home.skill.record')}
            </a>
          </p>
        </details>
      </aside>

      <p className={styles['note']}>{t('home.expiry')}</p>
    </main>
  );
});

Home.displayName = 'Home';
