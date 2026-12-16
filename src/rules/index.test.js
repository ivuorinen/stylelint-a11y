import { CRITERIA_BY_ID } from '../wcag.js';
import rules from './index.js';

describe('rules registry', () => {
  it('exports all expected rules', () => {
    expect(Object.keys(rules).sort()).toEqual(
      [
        'animation-duration-reasonable',
        'content-property-no-static-value',
        'fixed-bar-has-scroll-padding',
        'focus-ring-contrast-is-sufficient',
        'font-size-is-readable',
        'generated-content-has-alt-text',
        'line-height-is-vertical-rhythmed',
        'media-prefers-color-scheme',
        'media-prefers-contrast',
        'media-prefers-reduced-motion',
        'no-clipped-text',
        'no-color-only-links',
        'no-display-none',
        'no-flashing-animation',
        'no-image-replaced-heading',
        'no-important-on-focus',
        'no-obsolete-attribute',
        'no-obsolete-element',
        'no-orientation-lock',
        'no-outline-none',
        'no-spread-text',
        'no-text-align-justify',
        'no-viewport-font-size',
        'no-visual-reordering',
        'no-wide-fixed-width',
        'selector-pseudo-class-focus',
        'target-size-is-sufficient',
        'text-contrast-is-sufficient',
        'text-spacing-is-readable',
      ].sort()
    );
  });

  it('gives every entry a rule function and a boolean fixable', () => {
    for (const entry of Object.values(rules)) {
      expect(typeof entry.rule).toBe('function');
      expect(typeof entry.fixable).toBe('boolean');
    }
  });

  it('maps rules only to criteria that exist and are not removed', () => {
    for (const { criteria } of Object.values(rules)) {
      for (const id of criteria) expect(CRITERIA_BY_ID.get(id)?.level).toMatch(/^A{1,3}$/);
    }
  });

  it('declares check exactly when a rule has criteria', () => {
    const entries = Object.values(rules);
    const mapped = entries.filter((entry) => entry.criteria.length > 0);
    const unmapped = entries.filter((entry) => entry.criteria.length === 0);
    for (const { check } of mapped) expect(['certain', 'heuristic']).toContain(check);
    for (const { check } of unmapped) expect(check).toBeUndefined();
  });
});
