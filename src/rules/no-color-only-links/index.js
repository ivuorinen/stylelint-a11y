import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import {
  declarationContexts,
  effectiveDeclaration,
  enclosingRules,
} from '../../utils/declarations.js';
import { toPx } from '../../utils/lengths.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';
import { selectorSubjects } from '../../utils/selectors.js';

export const ruleName = 'a11y/no-color-only-links';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector) =>
    `Expected a cue other than colour for links in text, such as an underline, in ${selector}`,
});

/** States in which a link can show its cue instead of at rest (W3C technique G183). */
const CUE_STATES = [':hover', ':focus', ':focus-visible'];

const words = (value) =>
  valueParser(value)
    .nodes.filter((node) => node.type === 'word')
    .map((node) => node.value.toLowerCase());

const property =
  (...names) =>
  (name) =>
    names.includes(name);

const isTextDecoration = property('text-decoration', 'text-decoration-line');

const drawsBorder = (value) => !words(value).includes('none') && toPx(value) !== 0;

/** Semibold (600) and heavier read as bold; an unknown weight such as `var()` does not. */
const isBold = (value) => value === 'bold' || value === 'bolder' || Number(value) >= 600;

const isItalic = (value) => words(value).some((word) => word === 'italic' || word === 'oblique');

/**
 * Each property that can mark a link apart from colour, with the values that do. WCAG failure
 * F73 names underline, bold and italic: "the boldness is not color dependent".
 */
const CUES = [
  [isTextDecoration, (value) => words(value).includes('underline')],
  [property('font-weight'), isBold],
  [property('font-style'), isItalic],
  [property('border-bottom'), drawsBorder],
  [property('border-block-end'), drawsBorder],
  [property('box-shadow'), (value) => value !== 'none'],
  [property('background-image'), (value) => value !== 'none'],
  [property('background'), (value) => value.includes('url(') || value.includes('gradient(')],
];

/** True when `context` marks a link with something other than colour. */
const setsCue = (context) =>
  CUES.some(([isTarget, isCue]) => {
    const declaration = effectiveDeclaration(context, isTarget);

    return declaration !== null && isCue(declaration.value.trim().toLowerCase());
  });

const isLink = (subject) => subject.type === 'a' && !subject.pseudoElement;

/** True for a link inside a paragraph, at rest: hover, focus and active styles are not judged. */
const isLinkInText = (subject) =>
  isLink(subject) &&
  subject.ancestorTypes.includes('p') &&
  !subject.pseudoClasses.some((pseudo) => [...CUE_STATES, ':active'].includes(pseudo));

/**
 * True when a subject of `rule` names a link: an `a`, or `&` standing for an enclosing rule
 * whose subject is one, as in `a { &:hover { … } }`.
 */
function namesLink(subject, rule) {
  if (!subject.nesting) return isLink(subject);
  if (subject.pseudoElement) return false;

  const [parent] = enclosingRules(rule);

  return (
    parent !== undefined &&
    selectorSubjects(parent.selector).some((outer) => namesLink(outer, parent))
  );
}

/** True when some rule in the file gives links a cue on hover or focus. */
function cuesOnState(root) {
  let found = false;

  root.walkRules((rule) => {
    if (found || !isStandardSyntaxRule(rule) || !rule.selector) return;

    const onState = selectorSubjects(rule.selector).some(
      (subject) =>
        namesLink(subject, rule) && subject.pseudoClasses.some((p) => CUE_STATES.includes(p))
    );

    found = onState && [...declarationContexts(rule)].some(setsCue);
  });

  return found;
}

export default function (actual) {
  return (root, result) => {
    const validOptions = utils.validateOptions(result, ruleName, { actual });

    if (!validOptions || !actual) {
      return;
    }

    // A cue shown on hover or focus anywhere in the file is taken to cover these links.
    if (cuesOnState(root)) return;

    root.walkRules((rule) => {
      if (!isStandardSyntaxRule(rule) || !rule.selector) {
        return;
      }

      if (!selectorSubjects(rule.selector).some(isLinkInText)) {
        return;
      }

      for (const context of declarationContexts(rule)) {
        if (inPrintOnlyMedia(context)) continue;

        const decoration = effectiveDeclaration(context, isTextDecoration);

        if (!decoration || !words(decoration.value).includes('none')) continue;
        if (setsCue(context)) continue;

        utils.report({
          message: messages.expected(rule.selector),
          node: decoration,
          ruleName,
          result,
        });
      }
    });
  };
}
