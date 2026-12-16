import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import { declarationContexts, effectiveDeclaration } from '../../utils/declarations.js';
import { ROOT_FONT_SIZE_PX, toPx } from '../../utils/lengths.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';
import { selectorSubjects } from '../../utils/selectors.js';

export const ruleName = 'a11y/no-image-replaced-heading';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector) => `Unexpected heading text replaced by a background image in ${selector}`,
});

const HEADINGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

/** Words in a selector that mark a logo, which 1.4.5 exempts. */
const LOGO_WORDS = ['logo', 'brand'];

/** How far a `text-indent` must push the text to put it off screen. */
const OFF_SCREEN_PX = -100;

const property =
  (...names) =>
  (name) =>
    names.includes(name);

const effectiveWords = (context, isTarget) => {
  const declaration = effectiveDeclaration(context, isTarget);

  return declaration
    ? valueParser(declaration.value)
        .nodes.filter((node) => node.type === 'word')
        .map((node) => node.value.toLowerCase())
    : [];
};

/** True for a heading selector that does not name a logo. */
const isHeadingSelector = (selector) =>
  !LOGO_WORDS.some((word) => selector.toLowerCase().includes(word)) &&
  selectorSubjects(selector).some(
    (subject) => HEADINGS.has(subject.type) && !subject.pseudoElement
  );

/** The `text-indent` length in px; `em` is read at the 16px default font size. */
function indentPx(value) {
  const dimension = valueParser.unit(value.trim());

  if (dimension && dimension.unit.toLowerCase() === 'em') {
    return Number(dimension.number) * ROOT_FONT_SIZE_PX;
  }

  return toPx(value);
}

/**
 * The `text-indent` that moves the heading text off screen: a large negative indent, or the
 * `100%` indent kept on one line and clipped.
 */
function offScreenIndent(context) {
  const indent = effectiveDeclaration(context, property('text-indent'));

  if (!indent) return null;
  if ((indentPx(indent.value) ?? 0) <= OFF_SCREEN_PX) return indent;

  const clipped =
    indent.value.trim() === '100%' &&
    effectiveWords(context, property('overflow', 'overflow-x')).at(0) === 'hidden' &&
    effectiveWords(context, property('white-space')).includes('nowrap');

  return clipped ? indent : null;
}

/** True when the effective `background-image` or `background` holds a `url()`. */
function showsImage(context) {
  return [property('background-image'), property('background')].some((isTarget) => {
    const declaration = effectiveDeclaration(context, isTarget);
    let found = false;

    if (declaration) {
      valueParser(declaration.value).walk((node) => {
        if (node.type === 'function' && node.value.toLowerCase() === 'url') found = true;
      });
    }

    return found;
  });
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

      if (!rule.selectors.some(isHeadingSelector)) {
        return;
      }

      for (const context of declarationContexts(rule)) {
        if (inPrintOnlyMedia(context)) continue;

        const indent = offScreenIndent(context);

        if (indent && showsImage(context)) {
          utils.report({
            message: messages.expected(rule.selector),
            node: indent,
            ruleName,
            result,
          });
        }
      }
    });
  };
}
