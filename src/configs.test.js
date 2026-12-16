import stylelint from 'stylelint';
import aa from '../wcag-aa.js';
import aaa from '../wcag-aaa.js';
import recommended from '../recommended.js';
import plugins from './index.js';
import { buildConfig, ruleSetting } from './configs.js';

const AA = [
  'animation-duration-reasonable',
  'fixed-bar-has-scroll-padding',
  'focus-ring-contrast-is-sufficient',
  'generated-content-has-alt-text',
  'no-clipped-text',
  'no-color-only-links',
  'no-flashing-animation',
  'no-image-replaced-heading',
  'no-orientation-lock',
  'no-outline-none',
  'no-viewport-font-size',
  'no-visual-reordering',
  'no-wide-fixed-width',
  'selector-pseudo-class-focus',
  'target-size-is-sufficient',
  'text-contrast-is-sufficient',
].map((name) => `a11y/${name}`);
const AAA_EXTRA = ['media-prefers-reduced-motion', 'no-spread-text', 'no-text-align-justify'].map(
  (name) => `a11y/${name}`
);
const GUESS = { severity: 'warning', disableFix: true };

const severities = (result) => result.results[0].warnings.map((warning) => warning.severity);

describe('WCAG configs', () => {
  it('wcag-aa enables exactly the A/AA-mapped rules', () => {
    expect(Object.keys(aa.rules).sort()).toEqual([...AA].sort());
  });

  it('wcag-aaa adds the AAA-mapped rules', () => {
    expect(Object.keys(aaa.rules).sort()).toEqual([...AA, ...AAA_EXTRA].sort());
  });

  it('guesses are warnings without autofix', () => {
    expect(aa.rules['a11y/selector-pseudo-class-focus']).toEqual([true, GUESS]);
    expect(aaa.rules['a11y/no-spread-text']).toEqual([true, { minWidth: 1, ...GUESS }]);
    expect(aaa.rules['a11y/no-text-align-justify']).toEqual([true, GUESS]);
  });

  it('certain rules stay errors', () => {
    expect(aa.rules['a11y/no-outline-none']).toBe(true);
    expect(aaa.rules['a11y/no-outline-none']).toBe(true);
  });

  it('certain rules pass their options', () => {
    expect(ruleSetting({ check: 'certain', options: { x: 1 } })).toEqual([true, { x: 1 }]);
  });

  it('registers the plugin', () => {
    expect(aa.plugins).toEqual([plugins]);
  });

  it('recommended is wcag-aa', () => {
    expect(recommended).toBe(aa);
  });

  it('rejects other levels', () => {
    expect(() => buildConfig('A')).toThrow(RangeError);
  });

  it.each([
    ['wcag-aa', aa],
    ['wcag-aaa', aaa],
  ])('%s lints without invalid options', async (_, config) => {
    const result = await stylelint.lint({
      code: '.a { max-width: 100ch; text-align: justify; } a:hover { color: red; }',
      config,
    });
    expect(result.results[0].invalidOptionWarnings).toHaveLength(0);
  });

  it('--fix repairs certain findings only', async () => {
    const result = await stylelint.lint({
      code: 'a:hover { color: red; }\nb:focus { outline: none; }',
      config: aa,
      fix: true,
    });
    expect(result.code.startsWith('a:hover { color: red; }')).toBe(true);
    expect(result.code).toContain('b:focus { outline: revert; }');
    expect(severities(result)).toEqual(['warning']);
  });

  it('extending wcag-aa while listing the plugin still works', async () => {
    const result = await stylelint.lint({
      code: 'a:hover { color: red; }',
      config: { extends: [aa], plugins: [plugins] },
    });
    expect(severities(result)).toEqual(['warning']);
  });

  it('an override replaces the whole setting', async () => {
    const result = await stylelint.lint({
      code: 'a:hover { color: red; }',
      config: { extends: [aa], rules: { 'a11y/selector-pseudo-class-focus': true } },
    });
    expect(severities(result)).toEqual(['error']);
  });
});
