import type { Config } from 'stylelint';

/**
 * WCAG 2.2 Level A and AA: registers this plugin and turns on every rule that
 * checks an A or AA success criterion. Rules whose findings need a person to
 * confirm them report warnings and are not fixed automatically.
 *
 * @example
 * // .stylelintrc.json
 * { "extends": "@ivuorinen/stylelint-a11y/wcag-aa" }
 */
declare const wcagAa: Config;

export default wcagAa;
