import { boxSides, enclosingRules, isVisuallyHidden } from '../declarations.js';

describe('enclosingRules', () => {
  const root = { type: 'root' };
  const outer = { type: 'rule', selector: '.outer', parent: root };
  const media = { type: 'atrule', name: 'media', parent: outer };
  const middle = { type: 'rule', selector: '& .middle', parent: media };
  const inner = { type: 'rule', selector: '& a', parent: middle };

  it('yields the rules a rule sits in, nearest first, through at-rules', () =>
    expect([...enclosingRules(inner)]).toEqual([middle, outer]));
  it('yields nothing for a top-level rule', () => expect([...enclosingRules(outer)]).toEqual([]));
});

/** A declaration context from `[prop, value]` pairs, as PostCSS would hold it. */
const context = (...pairs) => ({
  nodes: pairs.map(([prop, value]) => ({ type: 'decl', prop, value })),
});

describe('boxSides', () => {
  it('expands the shorthand', () =>
    expect(boxSides(context(['padding', '1px 2px 3px']), 'padding')).toEqual({
      top: '1px',
      right: '2px',
      bottom: '3px',
      left: '2px',
    }));
  it('applies later longhands', () =>
    expect(boxSides(context(['padding', '4px'], ['padding-inline', '1px 2px']), 'padding')).toEqual(
      { top: '4px', right: '2px', bottom: '4px', left: '1px' }
    ));
  it('maps inset sides', () =>
    expect(boxSides(context(['inset', '0 0 auto'], ['inset-block-end', '1px']), 'inset')).toEqual({
      top: '0',
      right: '0',
      bottom: '1px',
      left: '0',
    }));
  it('returns nulls when nothing is set', () =>
    expect(boxSides(context(['color', 'red']), 'padding')).toEqual({
      top: null,
      right: null,
      bottom: null,
      left: null,
    }));
  it('reads one and two words of the shorthand, and calc() as one word', () =>
    expect(
      boxSides(context(['PADDING', '1px calc(2px + 1px)'], ['padding-block', '5px']), 'padding')
    ).toEqual({ top: '5px', right: 'calc(2px + 1px)', bottom: '5px', left: 'calc(2px + 1px)' }));
  it('reads physical and logical side longhands', () =>
    expect(
      boxSides(
        context(['padding-top', '1px'], ['padding-inline-start', '2px'], ['right', '3px']),
        'padding'
      )
    ).toEqual({ top: '1px', right: null, bottom: null, left: '2px' }));
  it('reads inset side longhands', () =>
    expect(
      boxSides(context(['top', '0'], ['inset-inline', '1px'], ['padding-left', '9px']), 'inset')
    ).toEqual({ top: '0', right: '1px', bottom: null, left: '1px' }));
  it('skips nodes that are not declarations', () =>
    expect(
      boxSides(
        {
          nodes: [{ type: 'comment', text: 'padding: 1px' }, ...context(['padding', '2px']).nodes],
        },
        'padding'
      )
    ).toEqual({ top: '2px', right: '2px', bottom: '2px', left: '2px' }));
  it('ignores shorthands with too many words', () =>
    expect(boxSides(context(['padding', '1px 2px 3px 4px 5px']), 'padding')).toEqual({
      top: null,
      right: null,
      bottom: null,
      left: null,
    }));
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
