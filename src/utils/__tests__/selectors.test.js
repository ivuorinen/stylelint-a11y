import { isCertainFocusSelector, selectorSubjects } from '../selectors.js';

describe('isCertainFocusSelector', () => {
  it.each([
    ['a:focus', true],
    ['a:focus-visible', true],
    ['A:FOCUS-VISIBLE', true],
    ['&:focus', true],
    ['.btn:focus', true],
    ['input[type="text"]:focus', true],
    ['nav a:focus', true],
    ['nav > a:focus', true],
    ['a:focus:not(:hover)', true],
    ['a:focus, .b', true],
    ['a:focus:not(:focus-visible), b:focus', true],
    ['li:nth-child(2n+1):focus', true],
    ['a:lang(en):focus', true],
    ['a:focus:is(a, button)', true],
    // focus not on the styled element
    ['.menu:focus .icon', false],
    ['a:focus:not(:focus-visible)', false],
    ['.wrapper:focus-within', false],
    ['.card:has(:focus)', false],
    ['a:is(:focus, :hover)', false],
    ['a:hover', false],
    // a pseudo-element is not the element's focus ring
    ['a:focus::after', false],
    ['a:focus:before', false],
    ['input:focus::placeholder', false],
    ['button:focus::-moz-focus-inner', false],
    // the removal applies only in some other state
    ['a:focus:hover', false],
    ['button:focus:active', false],
    ['button:disabled:focus', false],
    ['[tabindex="-1"]:focus', false],
    // an ancestor or a :not() can carry script-set input-modality state
    ['.nav a:focus', false],
    ['#main a:focus', false],
    ['[data-whatintent="mouse"] :focus', false],
    ['body.using-mouse *:focus', false],
    ['body:not(.user-is-tabbing) button:focus', false],
    ['ul:hover a:focus', false],
    ['.js-focus-visible :focus:not(.focus-visible)', false],
    [':focus:not([data-focus-visible-added])', false],
    ['a:focus:not(#skip)', false],
    // so can any other functional pseudo-class whose argument names state
    ['a:focus:where(:not(:focus-visible))', false],
    ['a:focus:is(:hover)', false],
    ['a:focus:is(.keyboard)', false],
    [':focus:host(.mouse)', false],
    ['a:focus:', false], // unparseable
  ])('%s -> %s', (selector, expected) => {
    expect(isCertainFocusSelector(selector)).toBe(expected);
  });
});

describe('selectorSubjects', () => {
  it('reads the subject and its ancestors', () =>
    expect(selectorSubjects('div > p a:hover')).toEqual([
      {
        type: 'a',
        classes: [],
        ids: [],
        attributes: [],
        pseudoClasses: [':hover'],
        pseudoElement: false,
        nesting: false,
        ancestorTypes: ['div', 'p'],
      },
    ]));
  it('flags a subject that is the nesting selector', () =>
    expect(selectorSubjects('&:hover')[0]).toMatchObject({
      type: null,
      nesting: true,
      pseudoClasses: [':hover'],
    }));
  it('does not flag & on an ancestor', () =>
    expect(selectorSubjects('& a')[0]).toMatchObject({ type: 'a', nesting: false }));
  it('returns one subject per selector', () =>
    expect(selectorSubjects('button, [role="button"]').map((s) => [s.type, s.attributes])).toEqual([
      ['button', []],
      [null, [{ name: 'role', value: 'button' }]],
    ]));
  it('flags pseudo-elements', () =>
    expect(selectorSubjects('a::before')[0].pseudoElement).toBe(true));
  it('flags legacy single-colon pseudo-elements', () =>
    expect(selectorSubjects('a:before')[0]).toMatchObject({
      pseudoElement: true,
      pseudoClasses: [],
    }));
  it('reads :root as a pseudo-class', () =>
    expect(selectorSubjects(':root')[0]).toMatchObject({ type: null, pseudoClasses: [':root'] }));
  it('lowercases types and keeps classes', () =>
    expect(selectorSubjects('H1.Logo')[0]).toMatchObject({ type: 'h1', classes: ['logo'] }));
  it('reads ids and valueless attributes', () =>
    expect(selectorSubjects('#Main[disabled]')[0]).toMatchObject({
      ids: ['main'],
      attributes: [{ name: 'disabled', value: null }],
    }));
  it('does not read functional pseudo-class arguments', () =>
    expect(selectorSubjects('a:not(.x)')[0]).toMatchObject({
      classes: [],
      pseudoClasses: [':not'],
    }));
  it('keeps only type selectors as ancestors and reads * as no type', () =>
    expect(selectorSubjects('.nav li *')[0]).toMatchObject({ type: null, ancestorTypes: ['li'] }));
  it('returns [] for an unparseable selector', () => expect(selectorSubjects('a[')).toEqual([]));
});
