import { isVisuallyHidden } from '../declarations.js';

/** A declaration context from `[prop, value]` pairs, as PostCSS would hold it. */
const context = (...pairs) => ({
  nodes: pairs.map(([prop, value]) => ({ type: 'decl', prop, value })),
});

describe('isVisuallyHidden', () => {
  it.each([
    [[['clip', 'rect(0 0 0 0)']]],
    [[['clip', 'rect(0, 0, 0, 0)']]],
    [[['CLIP', 'RECT(1px 1px 1px 1px)']]],
    [[['clip-path', 'inset(50%)']]],
    [[['clip-path', 'inset(100%)']]],
    [
      [
        ['width', '1px'],
        ['height', '1px'],
      ],
    ],
    [
      [
        ['inline-size', '0'],
        ['block-size', '0'],
      ],
    ],
  ])('is true for %j', (pairs) => expect(isVisuallyHidden(context(...pairs))).toBe(true));

  it.each([
    [[]],
    [[['clip', 'auto']]],
    [[['clip', 'rect(0 0 2px 0)']]],
    [[['clip', 'rect(0 0 0)']]],
    [[['clip-path', 'inset(10%)']]],
    [[['clip-path', 'inset(50% 0)']]],
    [[['clip-path', 'inset(5px)']]],
    [[['clip-path', 'circle(50%)']]],
    [[['width', '1px']]],
    [
      [
        ['width', '1px'],
        ['height', '2px'],
      ],
    ],
    [
      [
        ['width', '1em'],
        ['height', '1px'],
      ],
    ],
  ])('is false for %j', (pairs) => expect(isVisuallyHidden(context(...pairs))).toBe(false));
});
