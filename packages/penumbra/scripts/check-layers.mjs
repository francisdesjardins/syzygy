#!/usr/bin/env node
/**
 * Which file answers for a token, held rather than remembered.
 *
 * The cascade takes a base token restated in a skin without a word, so a value changed on purpose
 * and a value copied by mistake read the same. A project's changes go in a sheet of their own,
 * `tokens.overrides.css`, and what is in it is there deliberately.
 *
 *     penumbra-layers <skin.css>                             a project that overrides nothing
 *     penumbra-layers --overrides <overrides.css> <skin.css>
 *
 * A skin that replaces the base outright has no layer under it to check, and does not run this.
 */

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** The names a project paints itself with, and its typefaces: the skin's, wherever they are found. */
const SKIN = /^--app-((primary|accent|flame|ring|glow)\b|font-)/;

/**
 * The scheme a block paints. The base has no block for the system's own dark, so a project that
 * paints it states the base's dark values again there, and repeats nothing.
 */
const schemeOf = (selector) => {
  if (selector.includes(':not([data-color-scheme])')) {
    return 'system dark';
  }
  return selector.includes("[data-color-scheme='dark']") ? 'dark' : 'light';
};

const declarationsOf = (path) => {
  const css = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, selector, block]) => {
    return [...block.matchAll(/(--app-[\w-]+)\s*:\s*([^;]+)/g)].map(([, name, value]) => {
      return {
        name,
        value: value.replace(/\s+/g, ' ').trim(),
        scheme: schemeOf(selector),
      };
    });
  });
};

const { values, positionals } = parseArgs({
  options: { overrides: { type: 'string' } },
  allowPositionals: true,
});
if (positionals.length !== 1) {
  console.error(
    'penumbra-layers: give it one skin, and --overrides with the sheet under it if any.'
  );
  process.exit(1);
}

const [skinPath] = positionals;
const shipped = ['tokens.system.css', 'tokens.skin.base.css'].flatMap((name) => {
  return declarationsOf(resolve(root, name));
});
const skin = declarationsOf(skinPath);
const overrides = values.overrides === undefined ? [] : declarationsOf(values.overrides);

// A sheet the parser reads nothing in would pass every rule below.
for (const [path, found] of [
  [skinPath, skin],
  ...(values.overrides === undefined ? [] : [[values.overrides, overrides]]),
]) {
  if (found.length === 0) {
    console.error(`penumbra-layers: ${path} declares no --app-* token.`);
    process.exit(1);
  }
}

const shippedNames = new Set(
  shipped.map(({ name }) => {
    return name;
  })
);
const overriddenNames = new Set(
  overrides.map(({ name }) => {
    return name;
  })
);

const failures = [];
const refuse = (path, { offenders, why }) => {
  if (offenders.length > 0) {
    const where = offenders.map(({ name, value, scheme }) => {
      return `    ${name}: ${value}  (${scheme})`;
    });
    failures.push(`${path}: ${why}\n${where.join('\n')}`);
  }
};

refuse(skinPath, {
  offenders: skin.filter(({ name }) => {
    return shippedNames.has(name);
  }),
  why: 'penumbra declares these. A value changed on purpose goes in tokens.overrides.css.',
});
refuse(skinPath, {
  offenders: skin.filter(({ name }) => {
    return overriddenNames.has(name) && !shippedNames.has(name) && !SKIN.test(name);
  }),
  why: 'the overrides declare these too, so import order would decide which value wins.',
});
refuse(values.overrides, {
  offenders: overrides.filter(({ name }) => {
    return SKIN.test(name);
  }),
  why: 'a typeface or a brand colour. It belongs in tokens.skin.css.',
});
refuse(values.overrides, {
  offenders: overrides.filter((declared) => {
    return shipped.some(({ name, value, scheme }) => {
      return name === declared.name && value === declared.value && scheme === declared.scheme;
    });
  }),
  why: 'penumbra has the same value, so these override nothing and would hide its next change.',
});

if (failures.length > 0) {
  console.error('penumbra-layers: a token is declared in the wrong sheet, or twice.\n');
  for (const failure of failures) {
    console.error(`  ${failure}\n`);
  }
  process.exit(1);
}

console.log(
  `penumbra-layers: ${skinPath} restates nothing of penumbra's` +
    (values.overrides === undefined
      ? '.'
      : `, ${String(overriddenNames.size)} tokens changed or added in ${values.overrides}.`)
);
