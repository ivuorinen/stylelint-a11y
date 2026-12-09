import type { Config } from 'stylelint';

/**
 * An alias of `@ivuorinen/stylelint-a11y/wcag-aa`, kept for configs that
 * already extend it.
 *
 * @example
 * // .stylelintrc.json
 * { "extends": "@ivuorinen/stylelint-a11y/recommended" }
 *
 * @example
 * import recommended from '@ivuorinen/stylelint-a11y/recommended';
 * export default { ...recommended, rules: { ...recommended.rules } };
 */
declare const recommended: Config;

export default recommended;
