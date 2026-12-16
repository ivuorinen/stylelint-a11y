import { colord, extend } from 'colord';
import hwbPlugin from 'colord/plugins/hwb';
import labPlugin from 'colord/plugins/lab';
import lchPlugin from 'colord/plugins/lch';
import namesPlugin from 'colord/plugins/names';
import oklabPlugin from 'colord/plugins/oklab';
import oklchPlugin from 'colord/plugins/oklch';
import { effectiveDeclaration, unprefixed } from './declarations.js';

// colord reads the colour formats the rules judge: hex, named, rgb(), hsl() and, through these
// plugins, hwb(), lab(), lch(), oklab() and oklch(). It cannot read currentColor, var(),
// color() or color-mix(), which the rules skip anyway.
extend([namesPlugin, hwbPlugin, labPlugin, lchPlugin, oklabPlugin, oklchPlugin]);

/**
 * Reads a literal CSS colour.
 * @param {string} value
 * @returns {{ r: number, g: number, b: number, a: number } | null} unrounded channels on 0–255
 *   and alpha on 0–1, or `null` when colord cannot read the value
 */
export function parseColor(value) {
  const color = colord(value.trim());

  return color.isValid() ? { ...color.rgba } : null;
}

/**
 * True when `context` paints an image or gradient over its background colour: the last of
 * `background-image` and the `background` shorthand is anything but `none` or a plain colour.
 * A later shorthand resets the image, so it is read in the same pass.
 */
function paintsImage(context) {
  const layer = effectiveDeclaration(
    context,
    (name) => name === 'background' || unprefixed(name) === 'background-image'
  );
  const value = layer?.value.trim().toLowerCase();

  return value !== undefined && value !== 'none' && parseColor(value) === null;
}

/**
 * The solid background colour a declaration context sets: its effective `background-color`
 * or `background`, when the whole value is one opaque colour and no image or gradient is
 * painted over it. An image, and a translucent colour, show something the rule cannot see.
 * @returns {{ r: number, g: number, b: number, a: number } | null}
 */
export function opaqueBackground(context) {
  if (paintsImage(context)) return null;

  const background = effectiveDeclaration(
    context,
    (name) => name === 'background-color' || name === 'background'
  );
  const color = background && parseColor(background.value);

  return color && color.a === 1 ? color : null;
}

// colord's own `luminance()` and `contrast()` round to two decimals, which can flip a verdict
// at a threshold (luminance 0.184 on white is 4.49:1, rounded it is 4.57:1). WCAG does not
// round, so the formula is written out here.
const linear = (channel) => {
  const value = channel / 255;

  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

/**
 * The WCAG 2 relative luminance of an opaque colour.
 * @param {{ r: number, g: number, b: number }} color
 * @returns {number}
 */
export const relativeLuminance = ({ r, g, b }) =>
  0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

/**
 * The WCAG contrast ratio of two opaque colours, unrounded.
 * @param {{ r: number, g: number, b: number }} first
 * @param {{ r: number, g: number, b: number }} second
 * @returns {number}
 */
export function contrastRatio(first, second) {
  const one = relativeLuminance(first);
  const two = relativeLuminance(second);

  return (Math.max(one, two) + 0.05) / (Math.min(one, two) + 0.05);
}

/**
 * Composites a translucent colour over an opaque one.
 * @param {{ r: number, g: number, b: number, a: number }} top
 * @param {{ r: number, g: number, b: number }} bottom
 * @returns {{ r: number, g: number, b: number, a: number }}
 */
export const blend = (top, bottom) => ({
  r: top.r * top.a + bottom.r * (1 - top.a),
  g: top.g * top.a + bottom.g * (1 - top.a),
  b: top.b * top.a + bottom.b * (1 - top.a),
  a: 1,
});

/**
 * Formats a ratio for a message: rounded down to two decimals, so a failing ratio never
 * reads as the threshold it misses.
 * @param {number} ratio
 * @returns {string}
 */
export const formatRatio = (ratio) => String(Math.floor(ratio * 100) / 100);
