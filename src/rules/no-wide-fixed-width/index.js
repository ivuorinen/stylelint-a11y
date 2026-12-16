import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import { declarationContexts, effectiveDeclaration } from '../../utils/declarations.js';
import { VIEWPORT_UNITS, toPx } from '../../utils/lengths.js';
import { appliesAtWidth } from '../../utils/media-queries.js';
import { coversSelectors, selectorSubjects } from '../../utils/selectors.js';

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

const WIDTH = family('width', 'inline-size');
const MIN_WIDTH = family('min-width', 'min-inline-size');
const MAX_WIDTH = family('max-width', 'max-inline-size');

/**
 * The width declarations of `context` that do not fit a 320px viewport, each with the
 * property family that holds it.
 */
function wideDeclarations(context) {
  const found = [];
  const minWidth = effectiveDeclaration(context, MIN_WIDTH);
  const width = effectiveDeclaration(context, WIDTH);
  const maxWidth = effectiveDeclaration(context, MAX_WIDTH);

  // `min-width` beats `max-width`, so nothing caps it.
  if (minWidth && isTooWide(minWidth.value)) found.push({ declaration: minWidth, of: MIN_WIDTH });
  if (width && isTooWide(width.value) && !(maxWidth && capsWidth(maxWidth.value))) {
    found.push({ declaration: width, of: WIDTH });
  }

  return found;
}

/**
 * True when `context` undoes a finding in property family `of` at 320px: it hides the
 * element, sets the family to a value that fits, or caps a width with `max-width`.
 */
function undoes(context, of) {
  const display = effectiveDeclaration(context, (name) => name === 'display');
  const same = effectiveDeclaration(context, of);
  const maxWidth = effectiveDeclaration(context, MAX_WIDTH);

  return (
    display?.value.trim().toLowerCase() === 'none' ||
    (same !== null && !isTooWide(same.value)) ||
    (of === WIDTH && maxWidth !== null && capsWidth(maxWidth.value))
  );
}

const inMediaQuery = (node) => {
  for (let ancestor = node; ancestor; ancestor = ancestor.parent) {
    if (ancestor.type === 'atrule' && ancestor.name.toLowerCase() === 'media') return true;
  }

  return false;
};

const SETS_OVERRIDE = (name) =>
  WIDTH(name) || MIN_WIDTH(name) || MAX_WIDTH(name) || name === 'display';

/**
 * The file's desktop-first overrides, `.sidebar { width: 400px }` followed by
 * `@media (max-width: 768px) { .sidebar { width: auto } }`: every context inside a media
 * query that can apply at 320px and that sets a width or `display`, indexed by each selector
 * of its rule. A finding then reads only the overrides that share its first selector, which
 * bounds the lookup on large files. Source order and specificity are not compared, so an
 * override silences a finding wherever it sits: the rule errs toward silence.
 */
function overrideIndex(root) {
  const index = new Map();

  root.walkRules((rule) => {
    if (!isStandardSyntaxRule(rule) || !rule.selector) return;

    for (const context of declarationContexts(rule)) {
      if (!inMediaQuery(context) || appliesAtWidth(context, REFLOW_WIDTH_PX) === false) continue;
      if (!effectiveDeclaration(context, SETS_OVERRIDE)) continue;

      for (const selector of rule.selectors) {
        index.set(selector, [...(index.get(selector) ?? []), { rule, context }]);
      }
    }
  });

  return index;
}

/** True when an override covering every selector of `rule` undoes the finding. */
const isOverridden = (index, rule, of) =>
  (index.get(rule.selectors.at(0)) ?? []).some(
    (candidate) => coversSelectors(candidate.rule, rule) && undoes(candidate.context, of)
  );

export default function (actual) {
  return (root, result) => {
    const validOptions = utils.validateOptions(result, ruleName, { actual });

    if (!validOptions || !actual) {
      return;
    }

    const overrides = overrideIndex(root);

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

        for (const { declaration, of } of wideDeclarations(context)) {
          if (isOverridden(overrides, rule, of)) continue;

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
