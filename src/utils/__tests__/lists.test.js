import { splitTopLevelCommas } from '../lists.js';

describe('splitTopLevelCommas', () => {
  it.each([
    ['a 1s, b 2s', ['a 1s', ' b 2s']],
    ['a 1s cubic-bezier(0.1, 0.7, 1, 0.1), b 2s', ['a 1s cubic-bezier(0.1, 0.7, 1, 0.1)', ' b 2s']],
    [
      'print and (min-width: clamp(1px, calc(2px), 3px))',
      ['print and (min-width: clamp(1px, calc(2px), 3px))'],
    ],
    // parentheses and commas inside strings, and escaped ones, are text
    ['"(" 10s, b 1s', ['"(" 10s', ' b 1s']],
    ["'a, b' 1s, c 2s", ["'a, b' 1s", ' c 2s']],
    ['"a \\" (" 1s, b 2s', ['"a \\" (" 1s', ' b 2s']],
    ['a\\( 1s, b 2s', ['a\\( 1s', ' b 2s']],
    ['a\\, b', ['a\\, b']],
  ])('%s', (value, parts) => {
    expect(splitTopLevelCommas(value)).toEqual(parts);
    expect(parts.join(',')).toBe(value);
  });
});
