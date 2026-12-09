/**
 * The parts of a comma-separated list, split only at commas outside
 * parentheses and strings: `a 1s cubic-bezier(0.1, 0.7, 1, 0.1), b 2s` is two
 * animations, `"(" 10s, b 1s` is two as well, and
 * `print and (min-width: min(400px, 500px))` is one media query. A backslash
 * escapes the next character. Each part keeps its surrounding whitespace, so
 * joining the parts with commas gives the input back.
 *
 * PostCSS's `list.comma` splits the same way, but it trims each part, the
 * plugin never imports `postcss`, and only rules hold its instance.
 */
export function splitTopLevelCommas(value) {
  const parts = [''];
  let depth = 0;
  let quote = null;
  let escaped = false;

  for (const char of value) {
    if (escaped) escaped = false;
    else if (char === '\\') escaped = true;
    else if (quote) quote = char === quote ? null : quote;
    else if (char === '"' || char === "'") quote = char;
    else if (char === '(') depth++;
    else if (char === ')') depth--;
    else if (char === ',' && depth === 0) {
      parts.push('');
      continue;
    }

    parts[parts.length - 1] += char;
  }

  return parts;
}
