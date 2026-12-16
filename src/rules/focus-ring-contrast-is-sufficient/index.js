import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import { contrastRatio, formatRatio, opaqueBackground, parseColor } from '../../utils/colors.js';
import { declarationContexts, effectiveDeclaration, unprefixed } from '../../utils/declarations.js';
import { toPx } from '../../utils/lengths.js';
import { splitTopLevelCommas } from '../../utils/lists.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';
import { isCertainFocusSelector } from '../../utils/selectors.js';

export const ruleName = 'a11y/focus-ring-contrast-is-sufficient';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector, ratio) =>
    `Expected focus ring contrast of at least 3:1 in ${selector}, found ${ratio}:1`,
});

const REQUIRED = 3;

/** The top-level words and functions of a value, as written. */
const tokens = (value) =>
  valueParser(value)
    .nodes.filter((node) => node.type === 'word' || node.type === 'function')
    .map((node) => valueParser.stringify(node));

/** The first token that is a literal colour. */
function colorOf(parts) {
  for (const part of parts) {
    const color = parseColor(part);

    if (color) return color;
  }

  return null;
}

/**
 * The outline as a ring, or `null`. An outline without a colour is drawn in `currentColor`,
 * which the rule cannot read. A positive or unknown `outline-offset` moves the ring off the
 * element, so it no longer touches the background this rule compares it with.
 */
function outlineRing(context) {
  const family = (longhand) => (name) => name === 'outline' || name === longhand;
  const colour = effectiveDeclaration(context, family('outline-color'));
  const style = effectiveDeclaration(context, family('outline-style'));
  const width = effectiveDeclaration(context, family('outline-width'));
  const offset = effectiveDeclaration(context, (name) => name === 'outline-offset');

  if (!colour) return null;
  if (style && tokens(style.value).some((token) => token.toLowerCase() === 'none')) return null;
  if (width && tokens(width.value).some((token) => toPx(token) === 0)) return null;

  if (offset) {
    const px = toPx(offset.value);

    if (px === null || px > 0) return null;
  }

  const color = colorOf(tokens(colour.value));

  return color && { node: colour, color };
}

/**
 * The box-shadow rings: shadows with no offset, no blur and a positive spread, which draw a
 * solid band around the element (or inside it, with `inset`).
 */
function shadowRings(context) {
  const shadow = effectiveDeclaration(context, (name) => unprefixed(name) === 'box-shadow');

  if (!shadow) return [];

  return splitTopLevelCommas(shadow.value).flatMap((part) => {
    const parts = tokens(part);
    const color = colorOf(parts);
    const lengths = parts
      .filter((token) => token.toLowerCase() !== 'inset' && !parseColor(token))
      .map((token) => toPx(token));
    const [x, y, blur, spread] = lengths;
    const isRing = lengths.length === 4 && x === 0 && y === 0 && blur === 0 && spread > 0;

    return color && isRing ? [{ node: shadow, color }] : [];
  });
}

/**
 * The rings of `context` under 3:1 against its background. Translucent rings are skipped:
 * a transparent outline is the forced-colours technique, and what shows through a
 * translucent one is unknown. When one ring of a multi-ring indicator contrasts, the
 * indicator is visible (W3C technique C40), so none of its rings is reported.
 */
function failingRings(context) {
  const background = opaqueBackground(context);

  if (!background || inPrintOnlyMedia(context)) return [];

  const rings = [outlineRing(context), ...shadowRings(context)]
    .filter((ring) => ring && ring.color.a === 1)
    .map((ring) => ({ ...ring, ratio: contrastRatio(ring.color, background) }));

  return rings.every((ring) => ring.ratio < REQUIRED) ? rings : [];
}

export default function (actual) {
  return (root, result) => {
    const validOptions = utils.validateOptions(result, ruleName, { actual });

    if (!validOptions || !actual) {
      return;
    }

    root.walkRules((rule) => {
      if (!isStandardSyntaxRule(rule) || !rule.selector || !isCertainFocusSelector(rule.selector)) {
        return;
      }

      for (const context of declarationContexts(rule)) {
        for (const ring of failingRings(context)) {
          utils.report({
            message: messages.expected(rule.selector, formatRatio(ring.ratio)),
            node: ring.node,
            ruleName,
            result,
          });
        }
      }
    });
  };
}
