import animationDurationReasonable from './animation-duration-reasonable/index.js';
import contentPropertyNoStaticValue from './content-property-no-static-value/index.js';
import fixedBarHasScrollPadding from './fixed-bar-has-scroll-padding/index.js';
import focusRingContrastIsSufficient from './focus-ring-contrast-is-sufficient/index.js';
import fontSizeIsReadable from './font-size-is-readable/index.js';
import generatedContentHasAltText from './generated-content-has-alt-text/index.js';
import lineHeightIsVerticalRhythmed from './line-height-is-vertical-rhythmed/index.js';
import mediaPrefersColorScheme from './media-prefers-color-scheme/index.js';
import mediaPrefersContrast from './media-prefers-contrast/index.js';
import mediaPrefersReducedMotion from './media-prefers-reduced-motion/index.js';
import noClippedText from './no-clipped-text/index.js';
import noColorOnlyLinks from './no-color-only-links/index.js';
import noDisplayNone from './no-display-none/index.js';
import noFlashingAnimation from './no-flashing-animation/index.js';
import noImageReplacedHeading from './no-image-replaced-heading/index.js';
import noImportantOnFocus from './no-important-on-focus/index.js';
import noObsoleteAttribute from './no-obsolete-attribute/index.js';
import noObsoleteElement from './no-obsolete-element/index.js';
import noOrientationLock from './no-orientation-lock/index.js';
import noOutlineNone from './no-outline-none/index.js';
import noSpreadText from './no-spread-text/index.js';
import noTextAlignJustify from './no-text-align-justify/index.js';
import noViewportFontSize from './no-viewport-font-size/index.js';
import noVisualReordering from './no-visual-reordering/index.js';
import noWideFixedWidth from './no-wide-fixed-width/index.js';
import selectorPseudoClassFocus from './selector-pseudo-class-focus/index.js';
import targetSizeIsSufficient from './target-size-is-sufficient/index.js';
import textContrastIsSufficient from './text-contrast-is-sufficient/index.js';
import textSpacingIsReadable from './text-spacing-is-readable/index.js';

/**
 * Every rule, with what the WCAG configs and the README need to know about it.
 *
 * - `rule`: the rule function.
 * - `criteria`: ids of the WCAG 2.2 success criteria the rule checks (see
 *   `../wcag.js`). Empty for best-practice rules, which no WCAG config
 *   enables.
 * - `check`: for rules with criteria only. `'certain'` when every finding
 *   fails the criterion; `'heuristic'` when a person has to confirm it. The
 *   WCAG configs report heuristic rules as warnings and do not autofix them.
 * - `fixable`: the rule passes a `fix` callback to `utils.report()`.
 *   stylelint throws when a rule does that without `meta.fixable`, which
 *   `../index.js` sets from this field.
 * - `options`: secondary options the WCAG configs pass to the rule.
 */
export default {
  'animation-duration-reasonable': {
    rule: animationDurationReasonable,
    criteria: ['2.2.2'],
    check: 'heuristic',
    fixable: true,
  },
  'content-property-no-static-value': {
    rule: contentPropertyNoStaticValue,
    criteria: [],
    fixable: false,
  },
  'fixed-bar-has-scroll-padding': {
    rule: fixedBarHasScrollPadding,
    criteria: ['2.4.11'],
    check: 'heuristic',
    fixable: false,
  },
  'focus-ring-contrast-is-sufficient': {
    rule: focusRingContrastIsSufficient,
    criteria: ['1.4.11'],
    check: 'heuristic',
    fixable: false,
  },
  'font-size-is-readable': { rule: fontSizeIsReadable, criteria: [], fixable: true },
  'generated-content-has-alt-text': {
    rule: generatedContentHasAltText,
    criteria: ['1.1.1'],
    check: 'heuristic',
    fixable: false,
  },
  'line-height-is-vertical-rhythmed': {
    rule: lineHeightIsVerticalRhythmed,
    criteria: [],
    fixable: true,
  },
  'media-prefers-color-scheme': { rule: mediaPrefersColorScheme, criteria: [], fixable: false },
  'media-prefers-contrast': { rule: mediaPrefersContrast, criteria: [], fixable: false },
  'media-prefers-reduced-motion': {
    rule: mediaPrefersReducedMotion,
    criteria: ['2.3.3'],
    check: 'heuristic',
    fixable: true,
  },
  'no-clipped-text': {
    rule: noClippedText,
    criteria: ['1.4.12'],
    check: 'heuristic',
    fixable: false,
  },
  'no-color-only-links': {
    rule: noColorOnlyLinks,
    criteria: ['1.4.1'],
    check: 'heuristic',
    fixable: false,
  },
  'no-display-none': { rule: noDisplayNone, criteria: [], fixable: false },
  'no-flashing-animation': {
    rule: noFlashingAnimation,
    criteria: ['2.3.1'],
    check: 'heuristic',
    fixable: false,
  },
  'no-image-replaced-heading': {
    rule: noImageReplacedHeading,
    criteria: ['1.4.5'],
    check: 'heuristic',
    fixable: false,
  },
  'no-important-on-focus': { rule: noImportantOnFocus, criteria: [], fixable: true },
  'no-obsolete-attribute': { rule: noObsoleteAttribute, criteria: [], fixable: false },
  'no-obsolete-element': { rule: noObsoleteElement, criteria: [], fixable: false },
  'no-orientation-lock': {
    rule: noOrientationLock,
    criteria: ['1.3.4'],
    check: 'heuristic',
    fixable: false,
  },
  'no-outline-none': {
    rule: noOutlineNone,
    criteria: ['2.4.7'],
    check: 'certain',
    fixable: true,
  },
  'no-spread-text': {
    rule: noSpreadText,
    criteria: ['1.4.8'],
    check: 'heuristic',
    fixable: true,
    options: { minWidth: 1 },
  },
  'no-text-align-justify': {
    rule: noTextAlignJustify,
    criteria: ['1.4.8'],
    check: 'heuristic',
    fixable: true,
  },
  'no-viewport-font-size': {
    rule: noViewportFontSize,
    criteria: ['1.4.4'],
    check: 'certain',
    fixable: false,
  },
  'no-visual-reordering': {
    rule: noVisualReordering,
    criteria: ['1.3.2', '2.4.3'],
    check: 'heuristic',
    fixable: false,
  },
  'no-wide-fixed-width': {
    rule: noWideFixedWidth,
    criteria: ['1.4.10'],
    check: 'heuristic',
    fixable: false,
  },
  'selector-pseudo-class-focus': {
    rule: selectorPseudoClassFocus,
    criteria: ['2.1.1', '2.1.3'],
    check: 'heuristic',
    fixable: true,
  },
  'target-size-is-sufficient': {
    rule: targetSizeIsSufficient,
    criteria: ['2.5.8'],
    check: 'heuristic',
    fixable: false,
  },
  'text-contrast-is-sufficient': {
    rule: textContrastIsSufficient,
    criteria: ['1.4.3'],
    check: 'certain',
    fixable: false,
  },
  'text-spacing-is-readable': { rule: textSpacingIsReadable, criteria: [], fixable: true },
};
