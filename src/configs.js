import plugins from './index.js';
import rules from './rules/index.js';
import { CRITERIA_BY_ID, LEVELS } from './wcag.js';

/**
 * Builds the WCAG conformance configs from the rule registry.
 *
 * The plugin array is imported rather than named by path. stylelint resolves
 * a string entry in `plugins` from the *consumer's* base directory, not from
 * this file, so a path such as `'.'` fails with `Could not find "."` in every
 * project that extends the config.
 */

const CONFIG_LEVELS = ['AA', 'AAA'];

/** Whether a rule checks a criterion at `level` or below (A < AA < AAA). */
export function inConfig(entry, level) {
  const levels = LEVELS.slice(0, LEVELS.indexOf(level) + 1);
  return entry.criteria.some((id) => levels.includes(CRITERIA_BY_ID.get(id).level));
}

/**
 * The config setting for a rule. Heuristic findings need a person to confirm
 * them, so they are reported as warnings and never fixed automatically.
 */
export function ruleSetting(entry) {
  if (entry.check === 'heuristic') {
    return [true, { ...entry.options, severity: 'warning', disableFix: true }];
  }
  return entry.options ? [true, entry.options] : true;
}

/** The stylelint config for WCAG 2.2 conformance at `level` ('AA' or 'AAA'). */
export function buildConfig(level) {
  if (!CONFIG_LEVELS.includes(level)) {
    throw new RangeError(`No WCAG config for level "${level}": use one of ${CONFIG_LEVELS}`);
  }
  // Named, not returned directly: Codacy's PMD reads a returned object literal
  // in an exported function as a block and reports UnnecessaryBlock.
  const config = {
    plugins: [plugins],
    rules: Object.fromEntries(
      Object.entries(rules)
        .filter(([, entry]) => inConfig(entry, level))
        .map(([name, entry]) => [`a11y/${name}`, ruleSetting(entry)])
    ),
  };
  return config;
}
