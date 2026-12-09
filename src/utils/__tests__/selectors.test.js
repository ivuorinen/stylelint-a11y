import { isCertainFocusSelector } from '../selectors.js';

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
