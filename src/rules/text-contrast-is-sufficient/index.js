import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import {
  blend,
  contrastRatio,
  formatRatio,
  opaqueBackground,
  parseColor,
} from '../../utils/colors.js';
import {
  declarationContexts,
  effectiveDeclaration,
  enclosingRules,
  isVisuallyHidden,
  unprefixed,
} from '../../utils/declarations.js';
import { toPx } from '../../utils/lengths.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';
import { someSelectorNode } from '../../utils/selectors.js';

export const ruleName = 'a11y/text-contrast-is-sufficient';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector, ratio, required) =>
    `Expected text contrast of at least ${required}:1 in ${selector}, found ${ratio}:1`,
});

/** Large text in px: 18pt, or 14pt when bold. WCAG states both in points. */
const LARGE_PX = 24;
const LARGE_BOLD_PX = 56 / 3;

/**
 * Properties that change what the text colour renders as, so the pair the rule reads is not
 * the pair on screen. Compared without vendor prefixes.
 */
const CHANGES_RENDERING = new Set([
  'opacity',
  'filter',
  'mix-blend-mode',
  'text-shadow',
  'text-fill-color',
  'text-stroke',
  'text-stroke-color',
  'text-stroke-width',
]);

/**
 * True when the selector shows a disabled state anywhere. WCAG 1.4.3 exempts inactive
 * controls, and a selector list that names one usually styles the disabled look.
 */
const showsDisabledState = (selector) =>
  someSelectorNode(selector, (node) => {
    const value = node.value?.toLowerCase();

    if (node.type === 'pseudo') return value === ':disabled';
    if (node.type === 'attribute') {
      const name = node.attribute.toLowerCase();

      return name === 'disabled' || name === 'aria-disabled';
    }

    return node.type === 'class' && (value.includes('disabled') || value.includes('inactive'));
  });

function changesRendering(context) {
  for (const child of context.nodes) {
    if (child.type !== 'decl') continue;

    const name = unprefixed(child.prop.toLowerCase());

    if (CHANGES_RENDERING.has(name)) return true;
    if (name === 'background-clip' && /\btext\b/i.test(child.value)) return true;
  }

  return false;
}

const words = (value) =>
  valueParser(value)
    .nodes.filter((node) => node.type === 'word')
    .map((node) => node.value.toLowerCase());

const isBoldWord = (word) => word === 'bold' || word === 'bolder' || Number(word) >= 700;

/** The context's font size in px, or `null` when it sets none the rule can resolve. */
function fontSizePx(context) {
  const font = effectiveDeclaration(context, (name) => name === 'font-size' || name === 'font');

  if (!font) return null;

  for (const word of words(font.value)) {
    const px = toPx(word);

    if (px !== null) return px;
  }

  return null;
}

function isBold(context) {
  const weight = effectiveDeclaration(context, (name) => name === 'font-weight' || name === 'font');

  return weight !== null && words(weight.value).some(isBoldWord);
}

/**
 * The contrast WCAG requires of the context's text: 4.5:1 when the context sets a font size
 * below large, otherwise 3:1. Without a resolvable size the text may be large, and below 3:1
 * it fails at any size.
 */
function requiredRatio(context) {
  const px = fontSizePx(context);

  if (px === null || px >= LARGE_PX || (px >= LARGE_BOLD_PX && isBold(context))) return 3;

  return 4.5;
}

/** The failing colour declaration and its ratio, or `null` when the context passes or is skipped. */
function judge(context) {
  if (inPrintOnlyMedia(context) || changesRendering(context) || isVisuallyHidden(context)) {
    return null;
  }

  const color = effectiveDeclaration(context, (name) => name === 'color');
  const text = color && parseColor(color.value);
  const behind = opaqueBackground(context);

  // Invisible text has no contrast to judge.
  if (!text || !behind || text.a === 0) return null;

  const ratio = contrastRatio(text.a < 1 ? blend(text, behind) : text, behind);
  const required = requiredRatio(context);

  return ratio < required ? { node: color, ratio, required } : null;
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

      // `fieldset[disabled] { & label { … } }` styles the disabled look as much as
      // `fieldset[disabled] label` does.
      if ([rule, ...enclosingRules(rule)].some((r) => showsDisabledState(r.selector))) {
        return;
      }

      for (const context of declarationContexts(rule)) {
        const finding = judge(context);

        if (finding) {
          utils.report({
            message: messages.expected(
              rule.selector,
              formatRatio(finding.ratio),
              String(finding.required)
            ),
            node: finding.node,
            ruleName,
            result,
          });
        }
      }
    });
  };
}
