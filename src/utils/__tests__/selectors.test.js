import { hasSubjectFocus, toFocusVisibleSelector } from '../selectors.js';

describe('hasSubjectFocus', () => {
  it.each([
    ['a:focus', true],
    ['a:focus-visible', true],
    ['A:FOCUS-VISIBLE', true],
    ['&:focus', true],
    ['.nav a:focus', true],
    ['a:focus, .b', true],
    ['a:focus:not(:focus-visible), b:focus', true],
    ['a:focus:not(:hover)', true],
    ['.menu:focus .icon', false],
    ['a:focus:not(:focus-visible)', false],
    ['.wrapper:focus-within', false],
    ['button:focus-within', false],
    ['.card:has(:focus)', false],
    ['a:is(:focus, :hover)', false],
    ['a:hover', false],
    ['a:focus:', false], // unparseable
  ])('%s -> %s', (selector, expected) => {
    expect(hasSubjectFocus(selector)).toBe(expected);
  });
});

describe('toFocusVisibleSelector', () => {
  it.each([
    ['a:focus', 'a:focus-visible'],
    ['a:focus-visible', 'a:focus-visible'],
    ['A:FOCUS-VISIBLE', 'A:focus-visible'],
    ['.menu:focus .icon:focus', '.menu:focus .icon:focus-visible'],
    ['a:focus:', null],
  ])('%s -> %s', (selector, expected) => {
    expect(toFocusVisibleSelector(selector)).toBe(expected);
  });
});
