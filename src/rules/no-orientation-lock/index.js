import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import { declarationContexts, effectiveDeclaration } from '../../utils/declarations.js';
import { inPrintOnlyMedia, isFeatureQuery } from '../../utils/media-queries.js';
import { selectorSubjects } from '../../utils/selectors.js';

export const ruleName = 'a11y/no-orientation-lock';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector) =>
    `Unexpected page hidden or turned a quarter turn in an orientation query in ${selector}`,
});

/** Degrees per unit of each CSS angle unit. */
const DEGREES_PER_UNIT = new Map([
  ['deg', 1],
  ['grad', 0.9],
  ['rad', 180 / Math.PI],
  ['turn', 360],
]);

/** How far from 90 or 270 degrees an angle may be and still count as a quarter turn. */
const TOLERANCE_DEGREES = 0.5;

/** The angle `text` in degrees, or `null` when it is not an angle in a known unit. */
function toDegrees(text) {
  const dimension = valueParser.unit(text);
  const factor = dimension ? DEGREES_PER_UNIT.get(dimension.unit.toLowerCase()) : undefined;

  return factor === undefined ? null : Number(dimension.number) * factor;
}

/** True when `text` turns by 90 or 270 degrees, in any direction or number of full turns. */
function isQuarterTurn(text) {
  const degrees = toDegrees(text);

  if (degrees === null) return false;

  const turned = ((degrees % 360) + 360) % 360;

  return Math.abs(turned - 90) <= TOLERANCE_DEGREES || Math.abs(turned - 270) <= TOLERANCE_DEGREES;
}

const words = (value) =>
  valueParser(value)
    .nodes.filter((node) => node.type === 'word')
    .map((node) => node.value.toLowerCase());

/** True when a `transform` holds a `rotate()` or `rotateZ()` by a quarter turn. */
const transformTurns = (value) =>
  valueParser(value).nodes.some(
    (node) =>
      node.type === 'function' &&
      ['rotate', 'rotatez'].includes(node.value.toLowerCase()) &&
      isQuarterTurn(valueParser.stringify(node.nodes).trim())
  );

/** The angle a `rotate` property turns about the z axis: `<angle>`, `z <angle>` or `0 0 1 <angle>`. */
function rotateAngle(value) {
  const parts = words(value);

  if (parts.length === 1) return parts.at(0);
  if (parts.length === 2 && parts.at(0) === 'z') return parts.at(1);
  if (parts.length === 4 && parts.slice(0, 3).join(' ') === '0 0 1') return parts.at(3);

  return null;
}

/** True when `node` sits in a media query that tests `orientation`. */
function inOrientationQuery(node) {
  for (let ancestor = node; ancestor; ancestor = ancestor.parent) {
    if (isFeatureQuery(ancestor, 'orientation')) return true;
  }

  return false;
}

/** True when a subject is the whole page: `html`, `body` or `:root`. */
const isPage = (subject) =>
  !subject.pseudoElement &&
  (subject.type === 'html' || subject.type === 'body' || subject.pseudoClasses.includes(':root'));

const property = (name) => (prop) => prop === name;

/** The declarations of `context` that hide the page or turn it a quarter turn. */
function locks(context) {
  const found = [];
  const display = effectiveDeclaration(context, property('display'));
  const visibility = effectiveDeclaration(context, property('visibility'));
  const transform = effectiveDeclaration(context, property('transform'));
  const rotate = effectiveDeclaration(context, property('rotate'));

  if (display?.value.trim().toLowerCase() === 'none') found.push(display);
  if (visibility?.value.trim().toLowerCase() === 'hidden') found.push(visibility);
  if (transform && transformTurns(transform.value)) found.push(transform);

  const angle = rotate ? rotateAngle(rotate.value) : null;

  if (angle !== null && isQuarterTurn(angle)) found.push(rotate);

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

      if (!selectorSubjects(rule.selector).some(isPage)) {
        return;
      }

      for (const context of declarationContexts(rule)) {
        if (!inOrientationQuery(context) || inPrintOnlyMedia(context)) continue;

        for (const declaration of locks(context)) {
          utils.report({
            message: messages.expected(rule.selector),
            node: declaration,
            ruleName,
            result,
          });
        }
      }
    });
  };
}
