import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import {
  declarationContexts,
  effectiveDeclaration,
  isVisuallyHidden,
  unprefixed,
} from '../../utils/declarations.js';
import { toPx } from '../../utils/lengths.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';

export const ruleName = 'a11y/no-clipped-text';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector) => `Unexpected fixed height that clips text in ${selector}`,
});

/** Properties whose presence shows that the box holds text. */
const FONT_PROPERTIES = new Set([
  'font',
  'font-family',
  'font-size',
  'font-style',
  'font-weight',
  'line-height',
  'letter-spacing',
  'word-spacing',
]);

const words = (value) =>
  valueParser(value)
    .nodes.filter((node) => node.type !== 'space')
    .map((node) => valueParser.stringify(node).toLowerCase());

/**
 * True for one length in a unit (`40px`, `3em`, `2rem`) that does not grow with its content.
 * Percentages, keywords and functions are skipped. Heights of 1px or less are the visually
 * hidden pattern, whose text is not meant to be seen.
 */
function isFixedHeight(value) {
  const parts = words(value);
  const dimension = parts.length === 1 && valueParser.unit(parts[0]);

  if (!dimension || dimension.unit === '' || dimension.unit === '%') return false;

  return (toPx(parts[0]) ?? Infinity) > 1;
}

/** True when the context hides content that overflows vertically. */
function clipsVertically(context) {
  const overflow = effectiveDeclaration(
    context,
    (name) => name === 'overflow' || name === 'overflow-y' || name === 'overflow-block'
  );

  if (!overflow) return false;

  const parts = words(overflow.value);
  // `overflow: <x> <y>` sets the vertical overflow second; one value sets both.
  const vertical = overflow.prop.toLowerCase() === 'overflow' ? parts.at(-1) : parts.at(0);

  return vertical === 'hidden' || vertical === 'clip';
}

/**
 * True when the context truncates on purpose: line clamping or an ellipsis. Extra text
 * spacing then hides no more than the design already does.
 */
function truncates(context) {
  return context.nodes.some(
    (node) =>
      node.type === 'decl' &&
      (unprefixed(node.prop.toLowerCase()) === 'line-clamp' ||
        (node.prop.toLowerCase() === 'text-overflow' &&
          node.value.toLowerCase().includes('ellipsis')))
  );
}

const setsFont = (context) =>
  context.nodes.some(
    (node) => node.type === 'decl' && FONT_PROPERTIES.has(node.prop.toLowerCase())
  );

/** The fixed height declaration that clips the context's text, or `null`. */
function clippingHeight(context) {
  if (inPrintOnlyMedia(context) || isVisuallyHidden(context) || truncates(context)) return null;
  if (!setsFont(context) || !clipsVertically(context)) return null;

  const height = effectiveDeclaration(
    context,
    (name) => name === 'height' || name === 'block-size'
  );
  const maxHeight = effectiveDeclaration(
    context,
    (name) => name === 'max-height' || name === 'max-block-size'
  );

  return [height, maxHeight].find((node) => node && isFixedHeight(node.value)) ?? null;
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

      for (const context of declarationContexts(rule)) {
        const height = clippingHeight(context);

        if (height) {
          utils.report({
            message: messages.expected(rule.selector),
            node: height,
            ruleName,
            result,
          });
        }
      }
    });
  };
}
