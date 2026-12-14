/**
 * Parses a CSS duration string (e.g. '500ms', '2s') to seconds, or `NaN` when it is not a
 * time.
 *
 * Unit identifiers are case-insensitive in CSS, and the fix path reads the
 * declaration as written — so this lowercases rather than assuming a
 * lowercased value. Without it `animation-duration: 10S` was reported by
 * detection (which lowercases) and then left untouched by `--fix`.
 */
export function toSeconds(value) {
  const lower = value.toLowerCase();

  if (lower.endsWith('ms')) {
    return parseFloat(lower) / 1000;
  }
  if (lower.endsWith('s')) {
    return parseFloat(lower);
  }
  return NaN;
}
