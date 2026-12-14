import {
  blend,
  contrastRatio,
  formatRatio,
  opaqueBackground,
  parseColor,
  relativeLuminance,
} from '../colors.js';

const WHITE = { r: 255, g: 255, b: 255, a: 1 };
const BLACK = { r: 0, g: 0, b: 0, a: 1 };

/** A declaration context from `[prop, value]` pairs, as PostCSS would hold it. */
const context = (...pairs) => ({
  nodes: pairs.map(([prop, value]) => ({ type: 'decl', prop, value })),
});

describe('opaqueBackground', () => {
  it.each([
    [[['background-color', '#fff']]],
    [[['BACKGROUND', 'white']]],
    [
      [
        ['background', '#000'],
        ['background-color', '#fff'],
      ],
    ],
    // a later shorthand resets the image; `none` paints nothing
    [
      [
        ['background-image', 'url(x.png)'],
        ['background', '#fff'],
      ],
    ],
    [
      [
        ['background-image', 'none'],
        ['background-color', '#fff'],
      ],
    ],
  ])('reads %j as white', (pairs) => expect(opaqueBackground(context(...pairs))).toEqual(WHITE));

  it.each([
    [[]],
    [[['background', '#fff url(x.png)']]],
    [[['background-color', 'rgb(255 255 255 / 50%)']]],
    [[['background-color', 'var(--bg)']]],
    [
      [
        ['background-color', '#fff'],
        ['background', 'linear-gradient(#fff, #000)'],
      ],
    ],
    // an image painted over the colour, from the longhand or an earlier shorthand
    [
      [
        ['background-image', 'url(x.jpg)'],
        ['background-color', '#fff'],
      ],
    ],
    [
      [
        ['background-color', '#fff'],
        ['-webkit-background-image', 'linear-gradient(#000, #000)'],
      ],
    ],
    [
      [
        ['background', 'url(x.jpg)'],
        ['background-color', '#333'],
      ],
    ],
  ])('is null for %j', (pairs) => expect(opaqueBackground(context(...pairs))).toBeNull());
});

describe('parseColor', () => {
  it.each([
    ['#777', { r: 119, g: 119, b: 119, a: 1 }],
    [' Red ', { r: 255, g: 0, b: 0, a: 1 }],
    ['rgb(10 20 30 / 50%)', { r: 10, g: 20, b: 30, a: 0.5 }],
    ['RGB(10,20,30)', { r: 10, g: 20, b: 30, a: 1 }],
    ['transparent', { r: 0, g: 0, b: 0, a: 0 }],
  ])('reads %s', (value, rgba) => expect(parseColor(value)).toEqual(rgba));

  it.each([
    'hsl(120deg 50% 50%)',
    'hwb(10 10% 20%)',
    'lab(50% 20 30)',
    'lch(50% 30 40)',
    'oklab(0.5 0.1 0.1)',
    'oklch(0.6 0.1 200)',
  ])('reads %s', (value) => expect(parseColor(value)).not.toBeNull());

  it.each([
    'currentColor',
    'var(--x)',
    'var(--x, #fff)',
    'color(srgb 1 0 0)',
    'color-mix(in srgb, red, blue)',
    'linear-gradient(red, blue)',
    'inherit',
    '',
  ])('returns null for %p', (value) => expect(parseColor(value)).toBeNull());
});

describe('contrast', () => {
  it('is 21 for black on white', () => expect(contrastRatio(BLACK, WHITE)).toBe(21));
  it('is symmetric', () => expect(contrastRatio(WHITE, BLACK)).toBe(21));
  it('is not rounded: #777 on white is just under 4.5', () => {
    const ratio = contrastRatio(parseColor('#777'), WHITE);
    expect(ratio).toBeCloseTo(4.4781, 4);
    expect(ratio).toBeLessThan(4.5);
  });
  it('uses the WCAG luminance', () =>
    expect(relativeLuminance(parseColor('#777'))).toBeCloseTo(0.18447, 5));
  it('blends translucent text over the background', () =>
    expect(blend({ r: 0, g: 0, b: 0, a: 0.2 }, WHITE)).toEqual({ r: 204, g: 204, b: 204, a: 1 }));
  it.each([
    [4.478089, '4.47'],
    [1.605928, '1.6'],
    [21, '21'],
    [4.4999, '4.49'],
  ])('formats %p as %s', (ratio, text) => expect(formatRatio(ratio)).toBe(text));
});
