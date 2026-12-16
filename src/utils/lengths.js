import valueParser from 'postcss-value-parser';

/**
 * Assumed root font size, used to compare and convert absolute lengths.
 *
 * Every rule that reasons about text size shares this assumption, so it lives
 * in one place rather than being restated per rule.
 */
export const ROOT_FONT_SIZE_PX = 16;

/**
 * A number formatted for CSS output: binary floating point makes
 * `0.16 * 3` print as `0.48000000000000004`, and a fix must not write that
 * into a stylesheet. Four decimals is finer than any length a browser
 * resolves, and trailing zeros are dropped.
 */
export const formatNumber = (value) => String(Number(value.toFixed(4)));

/** `vw`, `vh`, `vi`, `vb`, `vmin`, `vmax` and their small, large and dynamic forms. */
export const VIEWPORT_UNITS = new Set(
  ['vw', 'vh', 'vi', 'vb', 'vmin', 'vmax'].flatMap((unit) => [
    unit,
    `s${unit}`,
    `l${unit}`,
    `d${unit}`,
  ])
);

// CSS px per unit as a fraction, applied multiply-first: `14pt` is `14 * 4 / 3`, exactly the
// `56 / 3` px that WCAG's 14pt bold threshold is, where `14 * (4 / 3)` falls just short of it.
const PX_PER_UNIT = new Map([
  ['px', [1, 1]],
  ['pt', [4, 3]],
  ['pc', [16, 1]],
  ['in', [96, 1]],
  ['cm', [96, 2.54]],
  ['mm', [96, 25.4]],
  ['q', [96, 101.6]],
]);

/**
 * One absolute length in CSS px, or `null` when it is not one.
 *
 * `em`, `%` and viewport units depend on context the rule cannot see, and functions and
 * keywords are not lengths, so all of them give `null`. `rem` assumes the root font size;
 * pass `{ rem: false }` where overestimating it would create reports.
 * @param {string} text
 * @param {{ rem?: boolean }} [options]
 * @returns {number | null}
 */
export function toPx(text, { rem = true } = {}) {
  const dimension = valueParser.unit(text);

  if (!dimension) return null;

  const number = Number(dimension.number);
  const unit = dimension.unit.toLowerCase();

  if (unit === '') return number === 0 ? 0 : null;
  if (unit === 'rem') return rem ? number * ROOT_FONT_SIZE_PX : null;

  const fraction = PX_PER_UNIT.get(unit);

  return fraction ? (number * fraction[0]) / fraction[1] : null;
}
