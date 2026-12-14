import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import { declarationContexts, effectiveDeclaration } from '../../utils/declarations.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';

export const ruleName = 'a11y/no-viewport-font-size';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector) => `Unexpected font size in viewport units only in ${selector}`,
});

/** `vw`, `vh`, `vi`, `vb`, `vmin`, `vmax` and their small, large and dynamic forms. */
const VIEWPORT_UNITS = new Set(
  ['vw', 'vh', 'vi', 'vb', 'vmin', 'vmax'].flatMap((unit) => [
    unit,
    `s${unit}`,
    `l${unit}`,
    `d${unit}`,
  ])
);

/** Functions whose value the rule cannot know. */
const UNRESOLVABLE = new Set(['var', 'env', 'attr']);

/** Math operators, which `calc()` and its relatives hold as words. */
const OPERATORS = new Set(['+', '-', '*']);

/**
 * The nodes that hold the font size: the whole `font-size` value, or the first function or
 * length in the `font` shorthand.
 */
function sizeNodes(declaration) {
  const { nodes } = valueParser(declaration.value);

  if (declaration.prop.toLowerCase() === 'font-size') return nodes;

  const size = nodes.find(
    (node) =>
      node.type === 'function' || (node.type === 'word' && valueParser.unit(node.value)?.unit)
  );

  return size ? [size] : [];
}

/**
 * True when every unit in the size is a viewport unit. Zoom does not enlarge such text
 * (W3C failure F94). A size that mixes in any other length or a keyword can still grow with
 * zoom at some widths, so it is not reported.
 */
function isViewportOnly(declaration) {
  let viewport = false;
  let other = false;

  valueParser.walk(sizeNodes(declaration), (node) => {
    if (node.type === 'function') {
      if (UNRESOLVABLE.has(node.value.toLowerCase())) other = true;

      return;
    }

    if (node.type !== 'word' || OPERATORS.has(node.value)) return;

    const dimension = valueParser.unit(node.value);

    if (dimension && dimension.unit === '') return;
    if (dimension && VIEWPORT_UNITS.has(dimension.unit.toLowerCase())) viewport = true;
    else other = true;
  });

  return viewport && !other;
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
        if (inPrintOnlyMedia(context)) continue;

        const font = effectiveDeclaration(
          context,
          (name) => name === 'font-size' || name === 'font'
        );

        if (font && isViewportOnly(font)) {
          utils.report({ message: messages.expected(rule.selector), node: font, ruleName, result });
        }
      }
    });
  };
}
