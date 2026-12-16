import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import {
  declarationContexts,
  effectiveDeclaration,
  someContext,
  unprefixed,
} from '../../utils/declarations.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';
import { isCertainFocusSelector } from '../../utils/selectors.js';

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
 * removes it, it is removed only in print (where nothing takes keyboard
 * focus), or `context` or a context enclosing it within `rule` draws
 * something else. A nested context applies only where its enclosing ones do,
 * so their indicators cover it; the reverse is not true.
 */
function ringRemovedBy(context, rule) {
  const suppressing = inPrintOnlyMedia(context) ? [] : suppressingDeclarations(context);

  for (let node = context; suppressing.length > 0; node = node.parent) {
    if (node.nodes.some(drawsIndicator)) return [];
    if (node === rule) break;
  }

  return suppressing;
}

/**
 * Most characters a rule's resolved selectors may hold in total. Each nesting
 * level multiplies the selector count by its list length, and each `&`
 * repeats the enclosing selector, so either grows the text exponentially.
 */
const MAX_RESOLVED_LENGTH = 100_000;

/**
 * The selectors `rule` styles once CSS nesting is resolved: each enclosing
 * rule's selector takes the place of `&`, or comes first as an ancestor when
 * there is no `&`. Text substitution is enough here, since only the subject
 * compound and the kinds of ancestor are judged. Empty past
 * `MAX_RESOLVED_LENGTH`, which skips the rule: a missed report is acceptable,
 * a lint run that never ends is not. Each length is counted before its
 * selector is built, so no oversized string is ever allocated.
 */
function resolvedSelectors(rule) {
  let parent = rule.parent;

  while (parent.type === 'atrule') parent = parent.parent;

  if (parent.type !== 'rule') return rule.selectors;

  const enclosing = resolvedSelectors(parent);
  const resolved = [];
  let length = 0;

  for (const selector of rule.selectors) {
    const ampersands = selector.split('&').length - 1;

    for (const outer of enclosing) {
      length += ampersands
        ? selector.length + ampersands * (outer.length - 1)
        : outer.length + 1 + selector.length;

      if (length > MAX_RESOLVED_LENGTH) return [];

      resolved.push(ampersands ? selector.replaceAll('&', () => outer) : `${outer} ${selector}`);
    }
  }

  return resolved;
}

/** True if `rule`'s selector, or an enclosing rule's, names a focus pseudo-class. */
function mentionsFocus(rule) {
  for (let node = rule; node; node = node.parent) {
    if (node.type === 'rule' && /:focus/i.test(node.selector)) return true;
  }

  return false;
}

/**
 * True if `rule` styles focus and draws something in any of its contexts: a
 * visible outline, or a declaration counted by `drawsIndicator`.
 */
const drawsOnFocus = (rule) =>
  mentionsFocus(rule) &&
  someContext(
    rule,
    (context) =>
      context.nodes.some(drawsIndicator) ||
      (effectiveOutline(context).length > 0 && suppressingDeclarations(context).length === 0)
  );

export default function (actual) {
  return (root, result) => {
    const validOptions = utils.validateOptions(result, ruleName, { actual });

    if (!validOptions || !actual) {
      return;
    }

    // Any other rule in the file that styles focus and draws may be the
    // indicator: for the same element through another selector, class, layer
    // or nesting, or on a container or sibling. Matching selectors cannot
    // prove which, so such a rule clears every report. A missed failure is
    // acceptable here; an error on correct CSS is not.
    const focusRules = [];

    root.walkRules((rule) => {
      if (drawsOnFocus(rule)) focusRules.push(rule);
    });

    root.walkRules((rule) => {
      // Resolved selectors join the rule's own and its enclosing selectors,
      // so `:focus` can only appear in them if one of those names it.
      if (!isStandardSyntaxRule(rule) || !mentionsFocus(rule)) return;

      const focusSelectors = resolvedSelectors(rule).filter((selector) => /:focus/i.test(selector));

      if (!focusSelectors.some(isCertainFocusSelector)) return;

      const removed = [...declarationContexts(rule)].flatMap((context) =>
        ringRemovedBy(context, rule)
      );

      if (removed.length === 0 || focusRules.some((other) => other !== rule)) return;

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
    });
  };
}
