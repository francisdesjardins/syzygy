# penumbra

The partial shadow — the soft half of an eclipse, and the half of a design system that ports.

Two sheets, and neither carries a brand. `tokens.system.css` is scale, rhythm, motion and stacking,
with **no colour and no typeface in it at all**. `tokens.skin.base.css` is colour, and carries only
the part every project needs and none of them decides differently: surfaces, three ranks of text, a
divider, a control edge, the four semantics with their washes, a scrim, the scrollbar, and one soft
lift. What is left for a project to write is a typeface and eight colours.

```css
@import 'penumbra/tokens.system.css';
@import 'penumbra/tokens.skin.base.css';
@import './tokens.overrides.css'; /* yours, if you change or add a token */
@import './tokens.skin.css'; /* yours: the typefaces and the brand */
```

Take the base or leave it. A project that wants none of it imports the system half alone and
declares all 24 names itself. A project that wants most of it changes the rest in
`tokens.overrides.css`.

## Overriding a token

`tokens.overrides.css` is optional, and it is the project's. It holds what the project changes of
either sheet and the tokens it adds to them, each with its reason beside it. The skin keeps the
typefaces and the eight brand colours.

```css
/* tokens.overrides.css */
:root {
  /* the ground carries the accent's violet */
  --app-bg: #f5f2f8;
}

:root[data-color-scheme='dark'] {
  --app-bg: #0c0910;
}
```

The dark block is needed: the base has a dark ground of its own, which a light override leaves in
place.

`penumbra-layers` reads the sheets and refuses a base or system token restated in the skin, an
override that repeats penumbra's own value in the same scheme, and a typeface or a brand colour in
the overrides.

```bash
penumbra-layers tokens.skin.css                                    # nothing overridden
penumbra-layers --overrides tokens.overrides.css tokens.skin.css
```

## Why the split has a gate

`tokens.system.css` existed twice — one copy per playground — and its own header predicted that the
day the two projects shared a monorepo, the copies would collapse into one package. They had already
drifted by then, though only in that header's wording: not one declaration differed. The prose rule
held for months and then the file moved anyway, which is the argument for a check rather than a
comment.

`yarn check` runs the rule in both directions. The system half refuses a colour or a typeface. The
base refuses a typeface, refuses the names a project paints itself with, and refuses any token the
system half already declares — two files answering for one name means the winner is import order
rather than intent. Both refuse a sheet that has become suspiciously small, since an empty file
satisfies every other rule trivially.

## What a skin owes

A skin defines the eight brand colours, the typefaces and their dark-scheme counterparts under
`:root[data-color-scheme='dark']`. Two rules are carried in the token _names_ so nobody has to read
a comment to obey them:

- **`--app-flame` is a fill; `--app-accent` is the ink.** A brand colour bright enough to fill with
  is rarely dark enough to read as text.
- **A filled primary hovers _away from its ink_.** Which direction that is depends on the scheme:
  where the ink is white the fill deepens, where the ink is dark the fill brightens. Getting it
  backwards is not a taste question — it is a contrast failure, and the first indigo tried for one
  of these skins measured 4.22:1 and was refused.

Pairs are measured rather than chosen, and the gate is `penumbra-contrast`, shipped here for the
same reason the pair table is: `--app-primary-ink on --app-primary` owes 4.5:1 because of what
those two names mean, and a consumer keeping its own copy of that table would be maintaining a
definition it does not own.

```bash
penumbra-contrast tokens.skin.css             # the base, then your skin over it
penumbra-contrast tokens.overrides.css tokens.skin.css   # with your overrides between them
penumbra-contrast --no-base tokens.skin.css   # you replaced the base outright
penumbra-contrast                             # the base alone; brand pairs do not apply
```

Sixteen pairs in both schemes, eleven of which are the base's own — which is why the eleven are
measured on every run and the five that need a brand token only once a skin exists.

## Not shipped here, on purpose

A palette. The base is a ground and a set of semantics — the colours a project inherits without
losing anything it would have chosen. A brand is the opposite, and shipping one would make it the
default nobody picked.

The skins in this repo are what is left after that subtraction: eleven or twelve declarations each,
and they are nothing alike.

## How this repo is run

Friendly warning, so nothing here surprises you: **I commit to `main`.** No release branches, no
deprecation cycles, and **no semver** — the `1.0.0` in `package.json` is a placeholder, not a
promise. A name can change between two commits if a better one turns up, and it does.

That is a deliberate trade, not neglect. Nothing here is published, so nobody's build breaks when a
name improves; what you get instead is a surface that says what it means. The day any of it is
published, that freedom ends and the usual ceremony starts — versions, a migration note per break,
the lot. Until then the CHANGELOG records every rename, organised by date, and it explains _why_
each name moved rather than only that it did.

If you have copied a declaration out of these sheets, pin the commit you took it from.
