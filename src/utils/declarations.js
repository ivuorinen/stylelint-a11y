import valueParser from 'postcss-value-parser';
import { toPx } from './lengths.js';

/**
 * The declaration for a property that actually applies within a rule.
 *
 * A property declared more than once in the same rule resolves to its last
 * declaration, so judging every declaration reports fallbacks that never take
 * effect — `font-size: 10px; font-size: 20px` renders at 20px. `!important`
 * beats a later non-important declaration in the same rule and so wins here
 * too.
 *
 * `isTarget` receives the lowercased property name. Pass a predicate covering
 * a shorthand and its longhands together (`outline`, `outline-style`,
 * `outline-width`) so the last declaration across the family is the one
 * returned, which is correct for the common orderings in both directions.
 *
 * Known limitation: this does not resolve shorthand-versus-longhand
 * interaction. `outline-style: none` followed by `outline: 1px solid red` is
 * judged on the shorthand alone, which happens to be right; the reverse order
 * is judged on the longhand, which is also right. Partial resets
 * (`outline: 1px solid red; outline-width: 0`) are judged on the longhand and
 * so are also right. Only exotic mixtures fall outside it, and resolving those
 * would mean implementing the cascade.
 *
 * `node` is a PostCSS `Rule`, which always carries `nodes`; passing a nodeless
 * node throws rather than silently reporting no declaration.
 *
 * @returns the winning declaration node, or `null` when the rule declares none.
 */
export function effectiveDeclaration(node, isTarget) {
  let last = null;
  let important = null;

  for (const child of node.nodes) {
    if (child.type !== 'decl' || !isTarget(child.prop.toLowerCase())) continue;

    last = child;

    if (child.important) important = child;
  }

  return important ?? last;
}

/**
 * A rule and every at-rule nested inside it, each an independent declaration
 * context.
 *
 * `.a { color: red; @media screen { display: none } }` declares `display` only
 * under that condition, but it is still a declaration of `.a` and must be
 * judged. Merging the nested declarations into the rule's own list would be
 * wrong: `.a { display: none; @media print { display: block } }` is
 * unconditionally `display: none` outside print, and a flat last-wins scan
 * would read it as `block`. Resolving each context separately gets both right.
 */
export function* declarationContexts(rule) {
  yield rule;

  for (const child of rule.nodes) {
    if (child.type === 'atrule' && child.nodes) yield* declarationContexts(child);
  }
}

/** True if `violates` holds for the rule or any at-rule nested inside it. */
export function someContext(rule, violates) {
  for (const context of declarationContexts(rule)) {
    if (violates(context)) return true;
  }

  return false;
}

/**
 * The rules a nested rule sits in, nearest first, looking through at-rules between them. In
 * `.a { @media screen { & b { } } }`, `& b` sits in `.a`.
 */
export function* enclosingRules(rule) {
  for (let node = rule.parent; node.type !== 'root'; node = node.parent) {
    if (node.type === 'rule') yield node;
  }
}

/**
 * A property name with any vendor prefix removed, so `-webkit-box-shadow` is
 * recognised as `box-shadow`. Hand-written legacy CSS carries the prefixed
 * spelling alone; autoprefixed output carries both.
 */
export const unprefixed = (prop) => prop.replace(/^-\w+-/, '');

/** `effectiveDeclaration` for a single property name. */
export const effectiveValue = (node, prop) => {
  const declaration = effectiveDeclaration(node, (name) => name === prop);

  return declaration ? declaration.value : null;
};

const SIDES = ['top', 'right', 'bottom', 'left'];

/** The logical longhand of each physical side, for left-to-right horizontal text. */
const LOGICAL_SIDES = new Map([
  ['top', 'block-start'],
  ['right', 'inline-end'],
  ['bottom', 'block-end'],
  ['left', 'inline-start'],
]);

/** For each number of words a property accepts, the word that sets each of its sides. */
const FOUR_SIDE_LAYOUTS = new Map([
  [1, [0, 0, 0, 0]],
  [2, [0, 1, 0, 1]],
  [3, [0, 1, 2, 1]],
  [4, [0, 1, 2, 3]],
]);
const TWO_SIDE_LAYOUTS = new Map([
  [1, [0, 0]],
  [2, [0, 1]],
]);
const ONE_SIDE_LAYOUTS = new Map([[1, [0]]]);

/** Every property of `family` that sets box sides, with the sides it sets and their layouts. */
function sideProperties(family) {
  const properties = new Map([
    [family, { sides: SIDES, layouts: FOUR_SIDE_LAYOUTS }],
    [`${family}-block`, { sides: ['top', 'bottom'], layouts: TWO_SIDE_LAYOUTS }],
    [`${family}-inline`, { sides: ['left', 'right'], layouts: TWO_SIDE_LAYOUTS }],
  ]);

  for (const side of SIDES) {
    const one = { sides: [side], layouts: ONE_SIDE_LAYOUTS };

    properties.set(family === 'padding' ? `padding-${side}` : side, one);
    properties.set(`${family}-${LOGICAL_SIDES.get(side)}`, one);
  }

  return properties;
}

const SIDE_PROPERTIES = new Map([
  ['padding', sideProperties('padding')],
  ['inset', sideProperties('inset')],
]);

/**
 * The value word that sets each side of the box in `family` (`'padding'` or `'inset'`), or
 * `null` for a side nothing sets. The shorthand, the `-block` and `-inline` pairs and the
 * single-side longhands are read in source order, so the last one to set a side wins. Logical
 * sides assume left-to-right horizontal text. A value with more words than its property takes
 * is invalid and ignored.
 */
export function boxSides(context, family) {
  const properties = SIDE_PROPERTIES.get(family);
  const sides = new Map(SIDES.map((side) => [side, null]));

  for (const node of context.nodes) {
    const property = node.type === 'decl' ? properties.get(node.prop.toLowerCase()) : undefined;

    if (!property) continue;

    const words = valueParser(node.value)
      .nodes.filter((child) => child.type !== 'space')
      .map((child) => valueParser.stringify(child));
    const layout = property.layouts.get(words.length);

    if (!layout) continue;

    property.sides.forEach((side, index) => sides.set(side, words.at(layout.at(index))));
  }

  return Object.fromEntries(sides);
}

const atMostOnePx = (text) => {
  const px = toPx(text);

  return px !== null && px <= 1;
};

/**
 * The words passed to `name()` when `value` is exactly that one function, or `null`.
 * Commas and spaces between the words are dropped.
 */
function functionWords(value, name) {
  const [node, ...rest] = valueParser(value).nodes;

  if (rest.length > 0 || node?.type !== 'function' || node.value.toLowerCase() !== name) {
    return null;
  }

  return node.nodes.filter((child) => child.type === 'word').map((child) => child.value);
}

/**
 * True when `context` uses one of the visually hidden patterns that keep text for screen
 * readers only: `clip: rect()` with every edge at 1px or less, `clip-path: inset(50%)` or
 * more, or a `width` and `height` (or their logical twins) both at 1px or less. Such text
 * is never seen, so contrast and clipping do not apply to it.
 */
export function isVisuallyHidden(context) {
  const clip = effectiveValue(context, 'clip');
  const edges = clip === null ? null : functionWords(clip, 'rect');

  if (edges?.length === 4 && edges.every(atMostOnePx)) return true;

  const clipPath = effectiveValue(context, 'clip-path');
  const inset = clipPath === null ? null : functionWords(clipPath, 'inset');
  const amount = inset?.length === 1 ? valueParser.unit(inset[0]) : false;

  if (amount && amount.unit === '%' && Number(amount.number) >= 50) return true;

  const width = effectiveDeclaration(context, (name) => name === 'width' || name === 'inline-size');
  const height = effectiveDeclaration(
    context,
    (name) => name === 'height' || name === 'block-size'
  );

  return Boolean(width && height && atMostOnePx(width.value) && atMostOnePx(height.value));
}
