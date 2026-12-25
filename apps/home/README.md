# home

francisdesjardins.ca — one page, and the door to everything else here.

It is a front door before it is a demo: whoever lands on it should come away knowing what its
author builds, and where to see it. Under _What's running_, Bead links to its own domain,
https://beadproto.dev/, and the three libraries link out to the playgrounds by capability —
`/playground/dialog`, `/playground/boot`, `/playground/design` — never by library name. The
tenth-man skill links to its repository.

```bash
yarn dev      # :3000
yarn build
yarn check    # type-check, lint --deny-warnings, format:check
```

## It is deployed from the repository root, not from here

`yarn deploy` at the root builds the playgrounds, drops each into
`public/playground/<capability>/`, builds this app over the top and leaves
`francisdesjardins.ca-dist.zip`. That directory is build output and is not tracked; `yarn build`
here alone produces the home with no playgrounds under it.

**A destination name is carried in four places** — the table in `deploy.mjs`, the rule in
`public/_redirects`, the dev rewrite in `vite.config.ts`, and the link on the page. They move
together or not at all, and `yarn check:capabilities` at the root is what holds them to each other
in both directions. Missing one answers a link to that playground with the not-found page.

This app has two documents: `/`, from `index.html`, and the not-found page, from `404.html`, which
Cloudflare Pages serves with a 404 for every path no file and no rule takes. Everything else it
answers for is a playground.
Bead, its page and its demo, lives at its own domain, https://beadproto.dev/; `public/_redirects`
sends every path it had here there.

## What it takes from the packages

[`penumbra`](../../packages/penumbra) — both sheets, as a dependency. Two are this site's own:
`src/styles/tokens.overrides.css`, what it changes of the base or adds to it, and
`src/styles/tokens.skin.css`, three typefaces and the eight colours a project paints itself with.
`yarn check:layers` holds each token to its sheet.

**Those four files are the palette, and there is no second one.** Nothing resolves these names
into a second representation — the stylesheets read them and that is all. `yarn check:literals`
keeps it that way: a hexadecimal anywhere in `src/**/*.tsx` fails the check, because it would be a
second palette starting — correct the day it was written, blind to the colour scheme, and invisible
to `yarn check:contrast`, which measures the tokens. `yarn check:tokens:used` closes the other
direction: every `var(--app-…)` this app spends has to name a token one of the four sheets
declares.

`src/hooks/useTheme.ts` stamps `data-color-scheme` on `:root`, which is the attribute penumbra's
dark block answers to. Setting it is the whole of switching the palette, and it runs at module
scope so the first paint is already the right scheme.

There is no component library here: `src/styles/app.css` is the reset and the element defaults, and
`src/components/IconButton.tsx` is the one control the page needs.

Penumbra's own shopfront is its playground at `/playground/design`, not a page of this site — the
three layerings, the token tables and the example skins live there, held to WCAG AA by that
workspace's `check:contrast`.

The pairing is the playgrounds' — a Palatino-class serif for display over a grotesque, mono for
identifiers. The three faces are fetched once, preloaded by `index.html`. The pairing is what makes the three read as siblings; the palettes deliberately
do not.

## The head is the page, for half the readers

`#root` is empty until the bundle runs. Googlebot runs it; Slack, LinkedIn, X and iMessage do not —
they read `index.html`'s head and stop. So the head carries the same four sentences the application
renders (`seo.home.*` in `src/i18n/translations/en/common.json`) rather than a second version of
them, and **`yarn check:head` fails when they drift apart**, which is how they came to disagree for
a year.

English only, because the head has one language and `defaultLng` is `en`. French is checked for
presence; a translated head would need a server this site does not have.

The structured data is a `@graph`: the person, then Bead, tenth-man, umbra, antumbra and penumbra
as `SoftwareSourceCode` nodes, each pointing at a surface a reader can open and at its public
repository.

The same gate compares `theme-color` and the manifest's two colours against `--app-primary` and
`--app-bg`, because a colour in a `.json` or a `<meta>` is a palette one layer below where
`check:literals` can see.

## No React Compiler

The three components that re-render on their own — the page and the two switches — are wrapped in
`memo()` by hand, and the compiler's rule is that you stop doing that. Turning it on means rewriting
the page, which is a change to the thing this app exists to present. The rest of the toolchain is the repository's: Yarn, TypeScript 7, oxlint `--type-aware`,
oxfmt, Vite.
