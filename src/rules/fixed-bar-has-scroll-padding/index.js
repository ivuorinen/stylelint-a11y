import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import { boxSides, declarationContexts, effectiveDeclaration } from '../../utils/declarations.js';
import { toPx } from '../../utils/lengths.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';
import { selectorSubjects } from '../../utils/selectors.js';

export const ruleName = 'a11y/fixed-bar-has-scroll-padding';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector) =>
    `Expected scroll-padding to keep focus clear of the fixed bar in ${selector}`,
});

/** Positions that keep a box on screen while the page scrolls under it. */
const PINNED_POSITIONS = new Set(['fixed', 'sticky', '-webkit-sticky']);

/** Widths that span the viewport. */
const FULL_WIDTHS = new Set(['100%', '100vw']);

/** Heights that fill the viewport, which make a pinned box an overlay rather than a bar. */
const FULL_HEIGHTS = new Set(['100%', '100vh', '100dvh', '100svh', '100lvh']);

/** Table parts: a sticky table header scrolls with its table, not over the page. */
const TABLE_PARTS = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption']);

const effectiveText = (context, isTarget) =>
  effectiveDeclaration(context, isTarget)?.value.trim().toLowerCase() ?? null;

const isPinned = (side) => side !== null && toPx(side) === 0;

/** True when `context` makes the box as tall as the viewport, through its height or minimum. */
const fillsHeight = (context) =>
  [
    effectiveText(context, (name) => name === 'height' || name === 'block-size'),
    effectiveText(context, (name) => name === 'min-height' || name === 'min-block-size'),
  ].some((value) => FULL_HEIGHTS.has(value));

/**
 * The `position` declaration of a bar that `context` pins to the top or bottom edge across
 * the page, or `null`. A box pinned to both edges, or as tall as the viewport, is an overlay
 * such as a modal backdrop, not a bar.
 */
function pinnedBar(context) {
  const position = effectiveDeclaration(context, (name) => name === 'position');

  if (!position || !PINNED_POSITIONS.has(position.value.trim().toLowerCase())) return null;
  if (effectiveText(context, (name) => name === 'display') === 'none') return null;
  if (effectiveText(context, (name) => name === 'visibility') === 'hidden') return null;

  const sides = boxSides(context, 'inset');

  if (isPinned(sides.top) === isPinned(sides.bottom) || fillsHeight(context)) return null;

  const width = effectiveText(context, (name) => name === 'width' || name === 'inline-size');
  const spans = (isPinned(sides.left) && isPinned(sides.right)) || FULL_WIDTHS.has(width);

  return spans ? position : null;
}

export default function (actual) {
  return (root, result) => {
    const validOptions = utils.validateOptions(result, ruleName, { actual });

    if (!validOptions || !actual) {
      return;
    }

    let setsScrollPadding = false;

    root.walkDecls((declaration) => {
      setsScrollPadding ||= declaration.prop.toLowerCase().startsWith('scroll-padding');
    });

    // `scroll-padding` anywhere in the file is taken to make room for the bar.
    if (setsScrollPadding) return;

    root.walkRules((rule) => {
      if (!isStandardSyntaxRule(rule) || !rule.selector) {
        return;
      }

      if (selectorSubjects(rule.selector).every((subject) => TABLE_PARTS.has(subject.type))) {
        return;
      }

      for (const context of declarationContexts(rule)) {
        if (inPrintOnlyMedia(context)) continue;

        const position = pinnedBar(context);

        if (position) {
          utils.report({
            message: messages.expected(rule.selector),
            node: position,
            ruleName,
            result,
          });
        }
      }
    });
  };
}
