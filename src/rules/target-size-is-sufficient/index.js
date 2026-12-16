import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import {
  boxSides,
  declarationContexts,
  effectiveDeclaration,
  isVisuallyHidden,
} from '../../utils/declarations.js';
import { formatNumber, toPx } from '../../utils/lengths.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';
import { selectorSubjects } from '../../utils/selectors.js';

export const ruleName = 'a11y/target-size-is-sufficient';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector, width, height) =>
    `Expected a target of at least 24 by 24 CSS pixels in ${selector}, found ${width} by ${height}`,
});

const MINIMUM_PX = 24;

/** Elements that are pointer targets whatever their `display`. */
const CONTROL_TYPES = new Set(['button', 'input', 'select']);

/** Values of `display` under which width and height do nothing, or nothing is shown. */
const NO_BOX_DISPLAYS = new Set(['inline', 'contents', 'none']);

/** The sides a border shorthand or width property can name, after `border`. */
const BORDER_SIDES = new Set([
  '',
  '-top',
  '-right',
  '-bottom',
  '-left',
  '-block',
  '-inline',
  '-block-start',
  '-block-end',
  '-inline-start',
  '-inline-end',
]);

const either = (a, b) => (name) => name === a || name === b;

const effectiveText = (context, isTarget) =>
  effectiveDeclaration(context, isTarget)?.value.trim().toLowerCase() ?? null;

/** True for `border`, `border-width` and their side and logical forms. */
const isBorderWidthProperty = (name) =>
  name.startsWith('border') && BORDER_SIDES.has(name.slice('border'.length).replace(/-width$/, ''));

/** True when the context draws a border, which adds to the target outside its padding. */
const setsBorder = (context) =>
  context.nodes.some((node) => {
    if (node.type !== 'decl' || !isBorderWidthProperty(node.prop.toLowerCase())) return false;

    const value = node.value.trim().toLowerCase();

    return value !== 'none' && toPx(value) !== 0;
  });

/**
 * True when a subject is a pointer target: a button, input or select, `[role="button"]`, or a
 * link given a box by a `display` other than inline. Width and height do nothing on an inline
 * link, and links in running text are exempt from 2.5.8.
 */
function isTarget(subject, display) {
  if (subject.pseudoElement) return false;
  if (subject.attributes.some(({ name, value }) => name === 'type' && value === 'hidden')) {
    return false;
  }
  if (CONTROL_TYPES.has(subject.type)) return true;
  if (subject.attributes.some(({ name, value }) => name === 'role' && value === 'button')) {
    return true;
  }

  return subject.type === 'a' && display !== null && !NO_BOX_DISPLAYS.has(display);
}

/**
 * True when the control is not shown: visually hidden, `opacity: 0`, or `visibility: hidden`.
 * Custom checkboxes and switches hide the native input this way, and the visible label is
 * the target.
 */
function isHidden(context) {
  const opacity = effectiveText(context, (name) => name === 'opacity');
  const amount = opacity === null ? false : valueParser.unit(opacity);
  const visibility = effectiveText(context, (name) => name === 'visibility');

  return (
    isVisuallyHidden(context) ||
    (Boolean(amount) && Number(amount.number) === 0) ||
    visibility === 'hidden' ||
    visibility === 'collapse'
  );
}

/** The sum of two padding sides in px, a missing side being 0, or `null` when one is unknown. */
function paddingPx(first, second) {
  const a = first === null ? 0 : toPx(first);
  const b = second === null ? 0 : toPx(second);

  return a === null || b === null ? null : a + b;
}

/**
 * The target size of `context` as `{ width, height, node }` in px, where `node` is the width
 * declaration, or `null` when the size cannot be read: an unknown length, a border, or a
 * minimum size that already reaches 24px.
 */
function targetSize(context) {
  const width = effectiveDeclaration(context, either('width', 'inline-size'));
  const height = effectiveDeclaration(context, either('height', 'block-size'));
  let widthPx = width ? toPx(width.value) : null;
  let heightPx = height ? toPx(height.value) : null;

  if (widthPx === null || heightPx === null) return null;

  const minimums = [
    effectiveText(context, either('min-width', 'min-inline-size')),
    effectiveText(context, either('min-height', 'min-block-size')),
  ];

  if (minimums.some((value) => value !== null && (toPx(value) ?? 0) >= MINIMUM_PX)) return null;

  // Under `border-box` the width and height already hold the padding and border.
  if (effectiveText(context, (name) => name === 'box-sizing') !== 'border-box') {
    if (setsBorder(context)) return null;

    const padding = boxSides(context, 'padding');
    const horizontal = paddingPx(padding.left, padding.right);
    const vertical = paddingPx(padding.top, padding.bottom);

    if (horizontal === null || vertical === null) return null;

    widthPx += horizontal;
    heightPx += vertical;
  }

  return { width: widthPx, height: heightPx, node: width };
}

export default function (actual) {
  return (root, result) => {
    const validOptions = utils.validateOptions(result, ruleName, { actual });

    if (!validOptions || !actual) {
      return;
    }

    root.walkRules((rule) => {
      if (!isStandardSyntaxRule(rule) || !rule.selector) {
        return;
      }

      const subjects = selectorSubjects(rule.selector);

      for (const context of declarationContexts(rule)) {
        const display = effectiveText(context, (name) => name === 'display');

        if (display === 'none' || inPrintOnlyMedia(context) || isHidden(context)) continue;
        if (!subjects.some((subject) => isTarget(subject, display))) continue;

        const size = targetSize(context);

        if (size && size.width < MINIMUM_PX && size.height < MINIMUM_PX) {
          utils.report({
            message: messages.expected(
              rule.selector,
              formatNumber(size.width),
              formatNumber(size.height)
            ),
            node: size.node,
            ruleName,
            result,
          });
        }
      }
    });
  };
}
