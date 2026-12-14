import valueParser from 'postcss-value-parser';
import { ROOT_FONT_SIZE_PX, toPx } from './lengths.js';
import { splitTopLevelCommas } from './lists.js';

/**
 * True if an at-rule is a *media query* mentioning `feature`.
 *
 * The `name` check matters: without it an `@supports (prefers-reduced-motion:
 * reduce)` block counted as a feature query, and its contents were read as an
 * override that the browser would never apply as one.
 */
export const isFeatureQuery = (node, feature) =>
  !!node &&
  node.type === 'atrule' &&
  node.name.toLowerCase() === 'media' &&
  !!node.params &&
  node.params.toLowerCase().includes(feature);

/** True if one media query is `print` or `only print`, with any `and` conditions. */
const isPrintQuery = (query) => {
  const words = query.trim().split(/\s+/);

  return words[0] === 'print' || (words[0] === 'only' && words[1] === 'print');
};

/**
 * True if `node`, or an at-rule enclosing it, is a media query that applies
 * to print output alone.
 *
 * Every comma-separated query must be print: `@media screen, print` also
 * applies on screens, and `@media not print` means everything *except* print.
 * Queries are split into words rather than matched with
 * `/^\s*(?:only\s+)?print\b/`, whose adjacent `\s*` and nested `\s+` make it
 * ambiguous enough for ReDoS detectors to flag.
 */
export function inPrintOnlyMedia(node) {
  // Starts at `node`, not its parent: a declaration context can itself be the
  // nested `@media print` block, as in `.a { @media print { display: none } }`.
  for (let ancestor = node; ancestor; ancestor = ancestor.parent) {
    if (
      ancestor.type === 'atrule' &&
      ancestor.name.toLowerCase() === 'media' &&
      splitTopLevelCommas(ancestor.params.toLowerCase()).every(isPrintQuery)
    ) {
      return true;
    }
  }

  return false;
}

/**
 * The `@media (<feature>)` blocks among `nodes` that can override a rule those
 * nodes are siblings of.
 *
 * Deliberately does **not** descend into `@media`, `@supports`, `@container`,
 * `@layer` or `@scope`. Every one of them narrows when its contents apply, so
 * a counterpart inside one does not cover a rule outside it:
 *
 * - `@supports`, `@container` and a nested `@media` each add a condition. An
 *   override gated on `@supports (color: red)` reduces no motion on a browser
 *   where that condition is false, while the animated rule outside the group
 *   still applies — so accepting it reports clean on a stylesheet that fails
 *   exactly the users this rule protects.
 * - `@layer` changes the cascade layer and `@scope` changes proximity, so an
 *   override inside either does not necessarily win over a rule outside it:
 *   unlayered styles beat every layer.
 *
 * A counterpart written in the same group as the rule it overrides is a
 * *sibling* of that rule, so it is found without any descent.
 */
export const featureQueryBlocks = (nodes, feature) =>
  nodes.filter((node) => isFeatureQuery(node, feature) && node.nodes);

/**
 * A query length in px. In a media or container query `em` and `rem` both use the initial
 * font size, 16px, whatever the stylesheet sets.
 */
function queryLengthPx(text) {
  const dimension = valueParser.unit(text);

  if (dimension && dimension.unit.toLowerCase() === 'em') {
    return Number(dimension.number) * ROOT_FONT_SIZE_PX;
  }

  return toPx(text);
}

/**
 * One query split into words at top-level whitespace, with each parenthesised group kept
 * whole: `screen and (min-width: 600px)` gives `screen`, `and`, `(min-width: 600px)`.
 */
function queryWords(query) {
  const words = [];
  let word = '';
  let depth = 0;

  const flush = () => {
    if (word) words.push(word);
    word = '';
  };

  for (const char of query) {
    if (depth === 0 && /\s/.test(char)) {
      flush();
      continue;
    }

    word += char;

    if (char === '(') depth += 1;
    else if (char === ')') {
      // A stray `)` must not leave the depth negative, where whitespace would never split.
      depth = Math.max(depth - 1, 0);

      if (depth === 0) flush();
    }
  }

  flush();

  return words;
}

const COMPARISON = /(<=|>=|<|>|=)/;

const FLIPPED = new Map([
  ['<', '>'],
  ['<=', '>='],
  ['>', '<'],
  ['>=', '<='],
  ['=', '='],
]);

const HOLDS = new Map([
  ['<', (width, bound) => width < bound],
  ['<=', (width, bound) => width <= bound],
  ['>', (width, bound) => width > bound],
  ['>=', (width, bound) => width >= bound],
  ['=', (width, bound) => width === bound],
]);

/**
 * Whether one parenthesised feature can hold at viewport width `width`: `false` when it
 * cannot, `null` when a bound cannot be read, otherwise `true`.
 *
 * A container is never wider than the viewport, so for `@container` only lower bounds can
 * rule a query out, and a bound that cannot be read leaves it applying.
 */
function featureHolds(group, width, kind) {
  const inner = group.slice(1, -1).trim();
  const unknown = kind === 'media' ? null : true;
  const widthNames = kind === 'media' ? ['width'] : ['width', 'inline-size'];

  if (inner.includes('(')) return unknown;

  const colon = inner.indexOf(':');

  if (colon !== -1) {
    const name = inner.slice(0, colon).trim();
    const isMin = widthNames.some((feature) => name === `min-${feature}`);
    const isMax = kind === 'media' && name === 'max-width';

    if (!isMin && !isMax) return true;

    const bound = queryLengthPx(inner.slice(colon + 1).trim());

    if (bound === null) return unknown;

    return isMin ? bound <= width : bound >= width;
  }

  const parts = inner.split(COMPARISON).map((part) => part.trim());
  let verdict = true;

  for (let index = 1; index < parts.length; index += 2) {
    const left = parts.at(index - 1);
    const right = parts.at(index + 1);
    const featureLeft = widthNames.includes(left);

    if (featureLeft === widthNames.includes(right)) continue;

    // Read every comparison as `width <relation> bound`.
    const relation = featureLeft ? parts.at(index) : FLIPPED.get(parts.at(index));

    if (kind === 'container' && !relation.startsWith('>')) continue;

    const bound = queryLengthPx(featureLeft ? right : left);

    if (bound === null) verdict = unknown;
    else if (!HOLDS.get(relation)(width, bound)) return false;
  }

  return verdict;
}

/** Whether one media or container query can apply at viewport width `width`. */
function queryApplies(query, width, kind) {
  let words = queryWords(query);

  if (kind === 'container') {
    // A container name comes first; `not` and `or` can always apply somewhere.
    if (words.length > 0 && !words[0].startsWith('(') && words[0] !== 'not') {
      words = words.slice(1);
    }
    if (words.includes('not') || words.includes('or')) return true;
  } else {
    if (words.includes('not') || words.includes('or')) return null;

    const type = words.at(words[0] === 'only' ? 1 : 0);

    if (type && !type.startsWith('(') && type !== 'all' && type !== 'screen') return false;
  }

  let verdict = true;

  for (const word of words) {
    if (!word.startsWith('(')) continue;

    const holds = featureHolds(word, width, kind);

    if (holds === false) return false;
    if (holds === null) verdict = null;
  }

  return verdict;
}

/**
 * Whether a `@media` (`kind` `'media'`) or `@container` (`'container'`) query list can apply
 * at viewport width `width` in CSS px: `true`, `false`, or `null` when it cannot be told.
 *
 * Only width matters here. Media types other than `all` and `screen` (`print`, `speech`, …)
 * do not apply on a screen; `not` and `or` are not resolved. Queries are split into words
 * rather than matched with one regex, as `inPrintOnlyMedia` explains.
 */
export function queryListAppliesAtWidth(params, width, kind) {
  const verdicts = splitTopLevelCommas(params.toLowerCase())
    .map((query) => query.trim())
    .filter(Boolean)
    .map((query) => queryApplies(query, width, kind));

  if (verdicts.length === 0 || verdicts.includes(true)) return true;

  return verdicts.includes(null) ? null : false;
}

/**
 * Whether `node` applies at viewport width `width`, judging `node` and every `@media` and
 * `@container` around it: `false` if any cannot apply, otherwise `null` if any cannot be
 * told, otherwise `true`. `@supports`, `@layer` and other at-rules do not depend on width.
 */
export function appliesAtWidth(node, width) {
  let verdict = true;

  for (let ancestor = node; ancestor; ancestor = ancestor.parent) {
    if (ancestor.type !== 'atrule') continue;

    const kind = ancestor.name.toLowerCase();

    if (kind !== 'media' && kind !== 'container') continue;

    const applies = queryListAppliesAtWidth(ancestor.params, width, kind);

    if (applies === false) return false;
    if (applies === null) verdict = null;
  }

  return verdict;
}
