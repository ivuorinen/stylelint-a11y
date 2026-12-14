import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import { declarationContexts, effectiveDeclaration } from '../../utils/declarations.js';
import { VIEWPORT_UNITS, toPx } from '../../utils/lengths.js';
import { appliesAtWidth } from '../../utils/media-queries.js';
import { selectorSubjects } from '../../utils/selectors.js';

export const ruleName = 'a11y/no-wide-fixed-width';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector, prop, value) =>
    `Unexpected "${prop}: ${value}" wider than a 320px viewport in ${selector}`,
});

/** WCAG 1.4.10 measures reflow at a 320 CSS px wide viewport. */
const REFLOW_WIDTH_PX = 320;

/**
 * Elements WCAG exempts from reflow: tables and their parts, and two-dimensional content
 * such as images, video, canvas and SVG.
 */
const EXEMPT_TYPES = new Set([
  'table',
  'caption',
  'colgroup',
  'col',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'img',
  'video',
  'canvas',
  'svg',
]);

const family =
  (...names) =>
  (name) =>
    names.includes(name);

/**
 * A length over 320px. `rem` is not read: an author's `html { font-size: 62.5% }` makes 1rem
 * 10px, usually in a stylesheet the rule cannot see, and a 16px guess would report widths
 * that fit.
 */
const isTooWide = (value) => (toPx(value, { rem: false }) ?? 0) > REFLOW_WIDTH_PX;

/** True for `%`, `rem` and viewport units, which the rule cannot hold to 320px. */
function isRelative(word) {
  const dimension = valueParser.unit(word);

  if (!dimension) return false;

  const unit = dimension.unit.toLowerCase();

  return unit === '%' || unit === 'rem' || VIEWPORT_UNITS.has(unit);
}

/**
 * True when a `max-width` keeps a width within the viewport: a relative length, a function
 * using one (`min(100%, 500px)`), or 320px or less.
 */
function capsWidth(value) {
  let relative = false;

  valueParser(value).walk((node) => {
    if (node.type === 'word' && isRelative(node.value)) relative = true;
  });

  return relative || (toPx(value, { rem: false }) ?? Infinity) <= REFLOW_WIDTH_PX;
}

/** The width declarations of `context` that do not fit a 320px viewport. */
function wideDeclarations(context) {
  const found = [];
  const minWidth = effectiveDeclaration(context, family('min-width', 'min-inline-size'));
  const width = effectiveDeclaration(context, family('width', 'inline-size'));
  const maxWidth = effectiveDeclaration(context, family('max-width', 'max-inline-size'));

  // `min-width` beats `max-width`, so nothing caps it.
  if (minWidth && isTooWide(minWidth.value)) found.push(minWidth);
  if (width && isTooWide(width.value) && !(maxWidth && capsWidth(maxWidth.value))) {
    found.push(width);
  }

  return found;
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

      if (!selectorSubjects(rule.selector).some((subject) => !EXEMPT_TYPES.has(subject.type))) {
        return;
      }

      for (const context of declarationContexts(rule)) {
        // A context in a query that cannot apply at 320px, or that the rule cannot read, is
        // not shown at the width WCAG measures.
        if (appliesAtWidth(context, REFLOW_WIDTH_PX) !== true) continue;

        for (const declaration of wideDeclarations(context)) {
          utils.report({
            message: messages.expected(
              rule.selector,
              declaration.prop.toLowerCase(),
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
