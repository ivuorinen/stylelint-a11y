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

const isFocus = (node) => node.type === 'pseudo' && FOCUS.has(node.value.toLowerCase());

/**
 * True when `node` sits in the rightmost compound of a top-level selector: the
 * element the rule styles. `.menu:focus .icon` styles `.icon`, so its `:focus`
 * is an ancestor's, and pseudos inside `:is()`, `:has()` or `:not()` belong to
 * a nested selector, not this compound.
 */
function inSubjectCompound(node) {
  const compound = node.parent;

  if (compound.type !== 'selector' || compound.parent.type !== 'root') return false;

  return compound.nodes.slice(compound.index(node) + 1).every((n) => n.type !== 'combinator');
}

/**
 * True if any selector in `selector` puts `:focus` or `:focus-visible` on the
 * element it styles, without a `:not()` in the same compound that excludes
 * focus again (`a:focus:not(:focus-visible)` styles mouse focus only).
 * `:focus-within` and `:has(:focus)` style a container whose own focus state
 * is unknown, so they are not focus on the element.
 */
export function hasSubjectFocus(selector) {
  const compounds = new Map();

  withParsedSelector(selector, (node) => {
    if (node.type !== 'pseudo' || !inSubjectCompound(node)) return;

    const seen = compounds.get(node.parent) ?? { focus: false, excluded: false };

    if (isFocus(node)) seen.focus = true;

    if (node.value.toLowerCase() === ':not') {
      node.walkPseudos((inner) => {
        if (isFocus(inner)) seen.excluded = true;
      });
    }

    compounds.set(node.parent, seen);
  });

  return [...compounds.values()].some(({ focus, excluded }) => focus && !excluded);
}

/**
 * `selector` with subject-compound `:focus` and `:focus-visible` both written
 * as lower-case `:focus-visible`, or `null` when it cannot be parsed. Mapping
 * two selectors through it tells whether a `:focus-visible` rule covers what a
 * `:focus` rule styles, whatever the case each was written in.
 */
export const toFocusVisibleSelector = (selector) =>
  withParsedSelector(selector, (node) => {
    if (isFocus(node) && inSubjectCompound(node)) node.value = ':focus-visible';
  });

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
