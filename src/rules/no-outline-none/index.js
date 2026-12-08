import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import { declarationContexts, effectiveDeclaration, unprefixed } from '../../utils/declarations.js';
import { hasSubjectFocus, toFocusVisibleSelector } from '../../utils/selectors.js';

export const ruleName = 'a11y/no-outline-none';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector) => `Unexpected using "outline" property in ${selector}`,
});

/** Properties that can remove the focus ring. */
const outlineProperties = new Set(['outline', 'outline-style', 'outline-width', 'outline-color']);

/** Properties that change nothing on screen, so cannot show focus. */
const nonDrawingProperties = new Set([
  'cursor',
  'will-change',
  'pointer-events',
  'user-select',
  'outline-offset',
]);

/**
 * True for a declaration that can show focus in place of the outline. 2.4.7
 * asks only that focus be visible, and the rule cannot see the unfocused
 * state, so any declaration that draws counts, whatever its value: even
 * `border: transparent` may differ from the unfocused border. Custom
 * properties count because a `var()` elsewhere on the element can draw with
 * them.
 */
function drawsIndicator(node) {
  if (node.type !== 'decl') return false;

  const prop = unprefixed(node.prop.toLowerCase());

  return (
    !outlineProperties.has(prop) &&
    !nonDrawingProperties.has(prop) &&
    prop !== 'transition' &&
    !prop.startsWith('transition-')
  );
}

/**
 * Returns true if the declaration removes the focus outline. Covers the
 * shorthand (`outline: none`, `outline: 0`, `outline: 0px`, `outline: 0 none`)
 * as well as the `outline-style` and `outline-width` longhands. Function
 * notation is ignored — a zero colour channel is not a zero outline width.
 */
function removesOutline(prop, value) {
  // Strip function notation before splitting. CSS Color 4 puts bare numbers in
  // the value — `rgb(0 0 0)` would otherwise contribute a `0` part that reads
  // as a zero outline width. Repeated until stable so nested calls
  // (`rgb(0 0 0 / calc(1 * 50%))`) are removed from the inside out.
  let stripped = value.toLowerCase().trim();
  let previous;

  do {
    previous = stripped;
    stripped = stripped.replace(/[\w-]+\([^()]*\)/g, ' ');
  } while (stripped !== previous);

  const parts = stripped.split(/\s+/).filter(Boolean);

  if (prop === 'outline-style') return parts[0] === 'none';
  if (prop === 'outline-width') return parseFloat(parts[0]) === 0;
  // A transparent ring is as invisible as a zero-width one. Function notation
  // was stripped above, so a `transparent` keyword is all that can remain.
  if (prop === 'outline-color') return parts[0] === 'transparent';

  return parts.some((part) => part === 'none' || parseFloat(part) === 0);
}

/**
 * The effective declaration of each outline property in `node` that removes
 * the focus ring.
 */
function suppressingDeclarations(node) {
  // Per property, not per family: `outline-style` and `outline-width` are
  // distinct longhands that do not override one another, so both can suppress
  // the ring at once. Taking only the last declaration across the family let
  // `outline-style: none; outline-width: 0` be "fixed" by reverting the width
  // alone — the ring stayed gone, and the next pass read the effective
  // declaration as `outline-width: revert` and reported nothing.
  //
  // Within one property the last declaration still wins, so an earlier
  // `outline: 0` fallback followed by a real ring is not a removed outline.
  return effectiveOutline(node).filter((declaration) =>
    removesOutline(declaration.prop.toLowerCase(), declaration.value)
  );
}

/** The effective declaration of each outline property `node` declares. */
const effectiveOutline = (node) =>
  [...outlineProperties]
    .map((prop) => effectiveDeclaration(node, (name) => name === prop))
    .filter(Boolean);

/**
 * Every declaration that removes the focus ring in `context`, one of the
 * declaration contexts of `rule`. Empty when the ring survives: nothing
 * removes it, or `context` or a context enclosing it within `rule` draws
 * something else. A nested context applies only where its enclosing ones do,
 * so their indicators cover it; the reverse is not true.
 */
function ringRemovedBy(context, rule) {
  const suppressing = suppressingDeclarations(context);

  for (let node = context; suppressing.length > 0; node = node.parent) {
    if (node.nodes.some(drawsIndicator)) return [];
    if (node === rule) break;
  }

  return suppressing;
}

/**
 * True if a rule after `rule` in the same file brings a focus indicator back
 * for every focus selector `rule` styles.
 *
 * It must sit where `rule` sits or at the root, so it applies at least
 * wherever `rule` does; one inside a narrower `@media` does not. Its
 * selectors, read with `:focus` as `:focus-visible`, must cover `rule`'s
 * focus selectors, and it must declare an indicator directly: something that
 * draws, or a visible outline, `!important` when the removal is.
 *
 * A rule nested directly in `rule` as `&:focus-visible` (or `&:focus`) also
 * restores: it styles every element `rule` does, in the focus state keyboard
 * users see, and its higher specificity wins wherever it is written.
 */
function restoredLater(rule, removed) {
  const root = rule.root();
  const wanted = rule.selectors.filter(hasSubjectFocus).map(toFocusVisibleSelector);
  const important = removed.some((declaration) => declaration.important);
  let after = false;
  let restored = false;

  root.walkRules((candidate) => {
    if (candidate === rule) {
      after = true;

      return;
    }

    if (!after || restored) return;

    const have = new Set(candidate.selectors.map(toFocusVisibleSelector));
    const covers =
      candidate.parent === rule
        ? have.has('&:focus-visible')
        : (candidate.parent === rule.parent || candidate.parent === root) &&
          wanted.every((selector) => have.has(selector));

    if (!covers) return;

    const outline = effectiveOutline(candidate);
    const visibleOutline =
      outline.length > 0 &&
      suppressingDeclarations(candidate).length === 0 &&
      outline.some((declaration) => !important || declaration.important);

    restored = visibleOutline || candidate.nodes.some(drawsIndicator);
  });

  return restored;
}

export default function (actual) {
  return (root, result) => {
    const validOptions = utils.validateOptions(result, ruleName, { actual });

    if (!validOptions || !actual) {
      return;
    }

    root.walkRules((rule) => {
      if (!isStandardSyntaxRule(rule) || !rule.selectors.some(hasSubjectFocus)) {
        return;
      }

      const removed = [...declarationContexts(rule)].flatMap((context) =>
        ringRemovedBy(context, rule)
      );

      if (removed.length > 0 && !restoredLater(rule, removed)) {
        utils.report({
          message: messages.expected(rule.selector),
          node: rule,
          ruleName,
          result,
          // `revert` restores the user-agent focus ring for exactly the
          // property that suppressed it. Deleting the declaration would do the
          // same but silently, and inventing a replacement ring would be a
          // design decision this rule has no basis to make.
          fix: () => {
            for (const declaration of removed) declaration.value = 'revert';
          },
        });
      }
    });
  };
}
