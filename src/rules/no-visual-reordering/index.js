import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import { declarationContexts, effectiveDeclaration, unprefixed } from '../../utils/declarations.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';

export const ruleName = 'a11y/no-visual-reordering';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector, prop, value) =>
    `Unexpected "${prop}: ${value}" that shows content out of source order in ${selector}`,
});

/** True for a property that, unprefixed, is one of `names`. */
const named =
  (...names) =>
  (name) =>
    names.includes(unprefixed(name));

const words = (value) =>
  valueParser(value)
    .nodes.filter((node) => node.type === 'word')
    .map((node) => node.value.toLowerCase());

/** True for an `order` that moves the item: an integer other than 0. */
function movesItem(value) {
  const dimension = valueParser.unit(value.trim());

  if (!dimension || dimension.unit !== '') return false;

  const number = Number(dimension.number);

  return Number.isInteger(number) && number !== 0;
}

/**
 * True when a `reading-flow` other than `normal` makes focus and reading follow the visual
 * order, which removes the mismatch this rule reports.
 */
const followsVisualOrder = (value) => value.trim().toLowerCase() !== 'normal';

/** The declarations of `context` that reorder content, without repeats. */
function reorderings(context, fileFollowsVisualOrder) {
  const found = new Set();
  const order = effectiveDeclaration(context, named('order'));

  // `order` sits on the items and `reading-flow` on their container, so any `reading-flow`
  // in the file is taken to cover it.
  if (order && !fileFollowsVisualOrder && movesItem(order.value)) found.add(order);

  const readingFlow = effectiveDeclaration(context, named('reading-flow'));

  if (readingFlow && followsVisualOrder(readingFlow.value)) return [...found];

  const direction = effectiveDeclaration(context, named('flex-direction', 'flex-flow'));
  const wrap = effectiveDeclaration(context, named('flex-wrap', 'flex-flow'));

  if (direction && words(direction.value).some((word) => word.endsWith('-reverse'))) {
    found.add(direction);
  }

  if (wrap && words(wrap.value).includes('wrap-reverse')) found.add(wrap);

  return [...found];
}

export default function (actual) {
  return (root, result) => {
    const validOptions = utils.validateOptions(result, ruleName, { actual });

    if (!validOptions || !actual) {
      return;
    }

    let fileFollowsVisualOrder = false;

    root.walkDecls((declaration) => {
      if (named('reading-flow')(declaration.prop.toLowerCase())) {
        fileFollowsVisualOrder ||= followsVisualOrder(declaration.value);
      }
    });

    root.walkRules((rule) => {
      if (!isStandardSyntaxRule(rule) || !rule.selector) {
        return;
      }

      for (const context of declarationContexts(rule)) {
        if (inPrintOnlyMedia(context)) continue;

        for (const declaration of reorderings(context, fileFollowsVisualOrder)) {
          utils.report({
            message: messages.expected(
              rule.selector,
              unprefixed(declaration.prop.toLowerCase()),
              declaration.value
            ),
            node: declaration,
            ruleName,
            result,
          });
        }
      }
    });
  };
}
