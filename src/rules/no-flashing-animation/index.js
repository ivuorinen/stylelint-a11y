import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import { parseColor, relativeLuminance } from '../../utils/colors.js';
import { declarationContexts, effectiveDeclaration, unprefixed } from '../../utils/declarations.js';
import { toSeconds } from '../../utils/durations.js';
import { splitTopLevelCommas } from '../../utils/lists.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';

export const ruleName = 'a11y/no-flashing-animation';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector, name) =>
    `Unexpected animation "${name}" flashing more than three times a second in ${selector}`,
});

/**
 * WCAG's flash: opposing changes of at least 10% of the maximum relative luminance, with the
 * darker state below 0.8. Opacity and brightness changes use the same 0.1.
 */
const MIN_CHANGE = 0.1;
const MAX_DARKER_LUMINANCE = 0.8;

/**
 * A flash is a change and its reversal. A normal cycle jumps back at its end, so each cycle is
 * one flash and more than three a second means a cycle under 1/3 s; with `alternate` the
 * reversal is the next cycle, so the limit is 1/6 s.
 */
const MAX_FLASHES_PER_SECOND = 3;

/** Shorthand words that are not the animation name. */
const KEYWORDS = new Set([
  'linear',
  'ease',
  'ease-in',
  'ease-out',
  'ease-in-out',
  'step-start',
  'step-end',
  'none',
  'forwards',
  'backwards',
  'both',
  'running',
  'paused',
  'infinite',
  'normal',
  'reverse',
  'alternate',
  'alternate-reverse',
]);

const ALTERNATE = new Set(['alternate', 'alternate-reverse']);

const isAnimation = (prop) => (name) => unprefixed(name) === prop;

/** A number or a percentage as a fraction, or `NaN`. */
function fraction(text) {
  const dimension = valueParser.unit(text);

  if (!dimension) return NaN;
  if (dimension.unit === '%') return Number(dimension.number) / 100;

  return dimension.unit === '' ? Number(dimension.number) : NaN;
}

function spans(values, amount) {
  const known = values.filter(Number.isFinite);

  return known.length > 1 && Math.max(...known) - Math.min(...known) >= amount;
}

const isColorProperty = (prop) =>
  ['color', 'background', 'fill', 'stroke'].includes(prop) || prop.endsWith('-color');

/**
 * True when the keyframes change opacity, brightness, visibility or a colour by enough to
 * count as a flash.
 */
function flashes(keyframes) {
  const opacity = [];
  const brightness = [];
  const visibility = new Set();
  const luminances = new Map();

  keyframes.walkDecls((decl) => {
    const prop = unprefixed(decl.prop.toLowerCase());

    if (prop === 'opacity') opacity.push(fraction(decl.value));
    else if (prop === 'visibility') visibility.add(decl.value.trim().toLowerCase());
    else if (prop === 'filter') {
      valueParser(decl.value).walk((node) => {
        if (node.type === 'function' && node.value.toLowerCase() === 'brightness') {
          brightness.push(fraction(valueParser.stringify(node.nodes)));
        }
      });
    } else if (isColorProperty(prop)) {
      const color = parseColor(decl.value);

      if (color && color.a === 1) {
        luminances.set(prop, [...(luminances.get(prop) ?? []), relativeLuminance(color)]);
      }
    }
  });

  return (
    spans(opacity, MIN_CHANGE) ||
    spans(brightness, MIN_CHANGE) ||
    visibility.size > 1 ||
    [...luminances.values()].some(
      (values) => spans(values, MIN_CHANGE) && Math.min(...values) < MAX_DARKER_LUMINANCE
    )
  );
}

/** One animation of a shorthand comma part. */
function fromShorthand(part, node) {
  const animation = {
    node,
    name: null,
    duration: NaN,
    infinite: false,
    alternate: false,
    paused: false,
  };

  for (const token of valueParser(part).nodes) {
    if (token.type !== 'word') continue;

    const word = token.value;
    const lower = word.toLowerCase();
    const seconds = toSeconds(word);

    if (Number.isFinite(seconds)) {
      if (Number.isNaN(animation.duration)) animation.duration = seconds;
      continue;
    }

    if (lower === 'infinite') animation.infinite = true;
    if (ALTERNATE.has(lower)) animation.alternate = true;
    if (lower === 'paused') animation.paused = true;
    if (animation.name === null && !KEYWORDS.has(lower) && !Number.isFinite(Number(word))) {
      animation.name = word;
    }
  }

  return animation;
}

/** The animations from the longhands; index `i` of a shorter list repeats it. */
function fromLonghands(context, node) {
  const list = (prop) => {
    const declaration = effectiveDeclaration(context, isAnimation(prop));

    return declaration ? splitTopLevelCommas(declaration.value).map((item) => item.trim()) : [];
  };
  const at = (items, index, fallback) =>
    items.length > 0 ? items.at(index % items.length).toLowerCase() : fallback;
  const durations = list('animation-duration');
  const counts = list('animation-iteration-count');
  const directions = list('animation-direction');
  const states = list('animation-play-state');

  return list('animation-name').map((name, index) => ({
    node,
    name,
    duration: toSeconds(at(durations, index, '0s')),
    infinite: at(counts, index, '1') === 'infinite',
    alternate: ALTERNATE.has(at(directions, index, 'normal')),
    paused: at(states, index, 'running') === 'paused',
  }));
}

/**
 * The animations a context declares. A context mixing the shorthand with longhands is
 * skipped: which one wins for each property depends on their order and on `!important`,
 * and the rule does not resolve that.
 */
function animations(context) {
  const shorthand = effectiveDeclaration(context, isAnimation('animation'));
  const longhand = effectiveDeclaration(context, (name) =>
    unprefixed(name).startsWith('animation-')
  );

  if (shorthand && longhand) return [];
  if (shorthand) {
    return splitTopLevelCommas(shorthand.value).map((part) => fromShorthand(part, shorthand));
  }

  const name = effectiveDeclaration(context, isAnimation('animation-name'));

  return name ? fromLonghands(context, name) : [];
}

function isFlashing(animation, flashing) {
  const limit = (animation.alternate ? 0.5 : 1) / MAX_FLASHES_PER_SECOND;

  return (
    animation.infinite &&
    !animation.paused &&
    animation.duration > 0 &&
    animation.duration < limit &&
    flashing.get(animation.name) === true
  );
}

export default function (actual) {
  return (root, result) => {
    const validOptions = utils.validateOptions(result, ruleName, { actual });

    if (!validOptions || !actual) {
      return;
    }

    // Keyframes may follow the rules that use them, so they are read first. Of two with the
    // same name the later one applies, as in the browser.
    const flashing = new Map();

    root.walkAtRules((atRule) => {
      if (unprefixed(atRule.name.toLowerCase()) === 'keyframes') {
        flashing.set(atRule.params.trim(), flashes(atRule));
      }
    });

    root.walkRules((rule) => {
      if (!isStandardSyntaxRule(rule) || !rule.selector) {
        return;
      }

      for (const context of declarationContexts(rule)) {
        if (inPrintOnlyMedia(context)) continue;

        for (const animation of animations(context)) {
          if (isFlashing(animation, flashing)) {
            utils.report({
              message: messages.expected(rule.selector, animation.name),
              node: animation.node,
              ruleName,
              result,
            });
          }
        }
      }
    });
  };
}
