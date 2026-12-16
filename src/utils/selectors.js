import parser from 'postcss-selector-parser';

/**
 * Runs `visit` over the parsed `selector`. Returns the (possibly rewritten)
 * selector, or `null` when it cannot be parsed.
 *
 * The single place this plugin parses a selector. A selector PostCSS accepted
 * but postcss-selector-parser rejects cannot be judged, so the parse is
 * guarded once here rather than at each call site: report nothing rather than
 * failing the whole lint run.
 */
function withParsedSelector(selector, visit) {
  try {
    return parser((selectors) => selectors.walk(visit)).processSync(selector);
  } catch {
    return null;
  }
}

/** True if any node of the parsed `selector` satisfies `predicate`. */
export function someSelectorNode(selector, predicate) {
  let found = false;

  withParsedSelector(selector, (node) => {
    if (!found && predicate(node)) found = true;
  });

  return found;
}

/** Pseudo-elements CSS 2 wrote with a single colon. */
const LEGACY_PSEUDO_ELEMENTS = new Set([':before', ':after', ':first-line', ':first-letter']);

/** Reads the last compound of one parsed selector, and the type selectors before it. */
function readSubject(selector) {
  const subject = {
    type: null,
    classes: [],
    ids: [],
    attributes: [],
    pseudoClasses: [],
    pseudoElement: false,
    nesting: false,
    ancestorTypes: [],
  };
  let compound = [];

  for (const node of selector.nodes) {
    if (node.type !== 'combinator') {
      compound.push(node);
      continue;
    }

    for (const part of compound) {
      if (part.type === 'tag') subject.ancestorTypes.push(part.value.toLowerCase());
    }
    compound = [];
  }

  for (const node of compound) {
    const value = node.value?.toLowerCase() ?? null;

    if (node.type === 'tag') subject.type = value;
    else if (node.type === 'nesting') subject.nesting = true;
    else if (node.type === 'class') subject.classes.push(value);
    else if (node.type === 'id') subject.ids.push(value);
    else if (node.type === 'attribute') {
      subject.attributes.push({ name: node.attribute.toLowerCase(), value });
    } else if (node.type === 'pseudo') {
      if (value.startsWith('::') || LEGACY_PSEUDO_ELEMENTS.has(value)) subject.pseudoElement = true;
      else subject.pseudoClasses.push(value);
    }
  }

  return subject;
}

/**
 * The subject — the last compound — of each selector in `selector`, lowercased, with attribute
 * values unquoted. Functional pseudo-classes appear by name only (`a:not(.x)` gives `:not` and
 * no class): their arguments do not describe the element. `nesting` is true when the subject
 * compound holds `&`, so the element is the enclosing rule's. `[]` when the selector cannot be
 * parsed.
 * @param {string} selector
 * @returns {{ type: string | null, classes: string[], ids: string[],
 *   attributes: { name: string, value: string | null }[], pseudoClasses: string[],
 *   pseudoElement: boolean, nesting: boolean, ancestorTypes: string[] }[]}
 */
export function selectorSubjects(selector) {
  const subjects = [];

  withParsedSelector(selector, (node) => {
    if (node.type === 'selector' && node.parent.type === 'root') subjects.push(readSubject(node));
  });

  return subjects;
}

/**
 * True when `node` is the subject of its selector rather than an argument to a
 * functional pseudo-class.
 *
 * `:not(:hover)` selects the *absence* of hover and `:has(:hover)` selects an
 * ancestor; neither is the hovered element, and rewriting either inverts what
 * the selector matches.
 */
const isSubject = (node) => {
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (parent.type === 'pseudo') return false;
  }

  return true;
};

/** True if the selector hovers the element it selects. */
export const hasSubjectHover = (selector) =>
  someSelectorNode(
    selector,
    (node) => node.type === 'pseudo' && node.value.toLowerCase() === ':hover' && isSubject(node)
  );

/**
 * The `:focus` counterpart of a `:hover` selector, or `null` when the selector
 * cannot be parsed.
 *
 * Only subject-level `:hover` is rewritten. A blanket `replace(/:hover/g, ...)`
 * also rewrote arguments, so `.card:hover .child:not(:hover)` became
 * `.card:focus .child:not(:focus)` — a different set of elements.
 */
export const toFocusSelector = (selector) =>
  withParsedSelector(selector, (node) => {
    if (node.type !== 'pseudo' || node.value.toLowerCase() !== ':hover') return;
    if (!isSubject(node)) return;

    node.value = ':focus';
  });

const FOCUS = new Set([':focus', ':focus-visible']);

/**
 * States in which a hidden ring leaves keyboard focus visible or impossible:
 * hover and active last only while a pointer acts, and a disabled element
 * cannot take focus.
 */
const PASSING_STATES = new Set([':hover', ':active', ':disabled']);

/** Selector parts that carry no state: element names, `*`, combinators. */
const STATELESS_PARTS = new Set(['tag', 'universal', 'combinator', 'comment']);

const isFocus = (node) => node.type === 'pseudo' && FOCUS.has(node.value.toLowerCase());

/** True if the `:not()` names focus, a class, an attribute or an id. */
function notNamesState(not) {
  let found = false;

  not.walk((node) => {
    if (isFocus(node) || ['class', 'attribute', 'id'].includes(node.type)) found = true;
  });

  return found;
}

/**
 * True if the argument of functional pseudo-class `node` holds anything but
 * stateless parts: `:where(:not(:focus-visible))` and `:is(.mouse)` can
 * confine the rule to another state, while `:nth-child(2n+1)` and
 * `:lang(en)` cannot.
 */
function argumentNamesState(node) {
  let found = false;

  node.walk((part) => {
    if (part.type !== 'selector' && !STATELESS_PARTS.has(part.type)) found = true;
  });

  return found;
}

/** True if part `node` of the subject compound keeps the focus certain. */
function keepsFocusCertain(node) {
  if (node.type === 'attribute') {
    return !(node.attribute.toLowerCase() === 'tabindex' && `${node.value}`.startsWith('-'));
  }

  if (node.type !== 'pseudo') return true;

  const value = node.value.toLowerCase();

  if (value.startsWith('::') || LEGACY_PSEUDO_ELEMENTS.has(value)) return false;
  if (PASSING_STATES.has(value)) return false;
  if (value === ':not') return !notNamesState(node);

  return !argumentNamesState(node);
}

/** `isCertainFocusSelector` for one parsed complex selector. */
function isCertainFocus(selector) {
  const subjectStart = selector.nodes.findLastIndex((node) => node.type === 'combinator') + 1;
  const ancestors = selector.nodes.slice(0, subjectStart);
  const subject = selector.nodes.slice(subjectStart);

  return (
    ancestors.every((node) => STATELESS_PARTS.has(node.type)) &&
    subject.some(isFocus) &&
    subject.every(keepsFocusCertain)
  );
}

/**
 * True if a selector in `selector` certainly styles the keyboard-focused
 * element itself: `:focus` or `:focus-visible` in the last compound, and
 * nothing that could confine the rule to another state. So it is false for:
 *
 * - focus elsewhere: on an ancestor (`.menu:focus .icon`), a container
 *   (`:focus-within`, `:has(:focus)`) or inside `:is()`;
 * - a pseudo-element (`a:focus::after`), whose outline is not the focus ring;
 * - hover, active and disabled states, and `[tabindex="-1"]`, which only
 *   scripts can focus;
 * - a `:not()` naming focus, a class, an attribute or an id
 *   (`:focus:not(:focus-visible)`, `:focus:not(.focus-visible)`), any other
 *   functional pseudo-class whose argument names state
 *   (`:focus:where(:not(:focus-visible))`), and any ancestor compound beyond
 *   type and universal selectors (`body.using-mouse :focus`): scripts set
 *   input-modality state that way, and the rule cannot tell such state from a
 *   layout class.
 */
export function isCertainFocusSelector(selector) {
  const selectors = [];

  withParsedSelector(selector, (node) => {
    if (node.type === 'selector' && node.parent.type === 'root') selectors.push(node);
  });

  return selectors.some(isCertainFocus);
}

/**
 * True if rule `candidate` targets at least everything rule `required` targets.
 *
 * Compares `Rule#selectors`, PostCSS's split of the selector list, not
 * `String.split(',')`: a comma inside a functional pseudo-class is part of one
 * selector, so splitting naively tore `:is(.a, .b):hover` into `:is(.a` and
 * `.b):hover`. Reading it from the nodes also keeps `postcss` out of this
 * plugin's imports, as stylelint asks of plugins.
 *
 * Coverage, not equality, is what makes an override a counterpart: a block
 * written for `.a:hover, .a:focus` applies to every element `.a:hover` applies
 * to, so it overrides that rule. Demanding identical lists made a *broader*
 * override invisible, and `--fix` then appended another one on every pass.
 *
 * A narrower candidate still fails, which is correct — an override for `.a`
 * does not cover a rule that also styles `.b`.
 */
export function coversSelectors(candidate, required) {
  const have = new Set(candidate.selectors);

  return required.selectors.every((part) => have.has(part));
}
