import { appliesAtWidth, queryListAppliesAtWidth } from '../media-queries.js';

describe('queryListAppliesAtWidth at 320px', () => {
  it.each([
    ['(min-width: 600px)', 'media', false],
    ['(min-width: 320px)', 'media', true],
    ['(min-width: 20em)', 'media', true],
    ['(min-width: 21em)', 'media', false],
    ['(max-width: 768px)', 'media', true],
    ['(max-width: 300px)', 'media', false],
    ['print', 'media', false],
    ['only print and (min-width: 1px)', 'media', false],
    ['speech', 'media', false],
    ['screen and (min-width: 1024px)', 'media', false],
    ['print, (max-width: 600px)', 'media', true],
    ['(width >= 600px)', 'media', false],
    ['(600px <= width)', 'media', false],
    ['(width < 320px)', 'media', false],
    ['(width <= 320px)', 'media', true],
    ['(400px <= width <= 700px)', 'media', false],
    ['(hover: hover)', 'media', true],
    ['not all and (max-width: 600px)', 'media', null],
    ['(min-width: 30vw)', 'media', null],
    ['all', 'media', true],
    ['(min-width: 400px)', 'container', false],
    ['sidebar (min-width: 400px)', 'container', false],
    ['(max-width: 200px)', 'container', true],
    ['(inline-size > 400px)', 'container', false],
    ['(width = 400px)', 'media', false],
    ['((min-width: 600px))', 'media', null],
    ['(height > 600px)', 'media', true],
    ['(width > 30vw)', 'media', null],
    ['(min-width:\t600px)\n', 'media', false],
    ['(width < 200px)', 'container', true],
    ['not (min-width: 400px)', 'container', true],
    ['card (min-width: 400px) or (max-width: 100px)', 'container', true],
  ])('%s (%s) is %p', (params, kind, expected) =>
    expect(queryListAppliesAtWidth(params, 320, kind)).toBe(expected)
  );
});

describe('appliesAtWidth', () => {
  /** A rule nested in at-rules given outermost first as `[name, params]`, like PostCSS nodes. */
  const ruleIn = (...atRules) =>
    atRules.reduce((parent, [name, params]) => ({ type: 'atrule', name, params, parent }), {
      type: 'root',
    });
  const rule = (...atRules) => ({ type: 'rule', parent: ruleIn(...atRules) });

  it.each([
    [[], true],
    [[['media', '(min-width: 600px)']], false],
    [
      [
        ['supports', '(display: grid)'],
        ['layer', 'base'],
      ],
      true,
    ],
    [
      [
        ['media', '(max-width: 600px)'],
        ['container', '(min-width: 400px)'],
      ],
      false,
    ],
    [
      [
        ['media', 'not all'],
        ['MEDIA', '(min-width: 600px)'],
      ],
      false,
    ],
    [[['media', 'not all']], null],
  ])('a rule in %j is %p', (atRules, expected) =>
    expect(appliesAtWidth(rule(...atRules), 320)).toBe(expected)
  );

  it('checks the node itself', () =>
    expect(appliesAtWidth(ruleIn(['media', '(min-width: 600px)']), 320)).toBe(false));
});
