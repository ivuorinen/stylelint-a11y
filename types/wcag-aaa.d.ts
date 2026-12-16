import type { Config } from 'stylelint';

/**
 * WCAG 2.2 Level A, AA and AAA: everything in `wcag-aa`, plus every rule that
 * checks a AAA success criterion. Rules whose findings need a person to
 * confirm them report warnings and are not fixed automatically.
 *
 * @example
 * // .stylelintrc.json
 * { "extends": "@ivuorinen/stylelint-a11y/wcag-aaa" }
 */
declare const wcagAaa: Config;

export default wcagAaa;
