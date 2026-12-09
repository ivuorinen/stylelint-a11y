/**
 * The parts of a comma-separated list, split only at commas outside
 * parentheses, strings and comments: `a 1s cubic-bezier(0.1, 0.7, 1, 0.1), b 2s`
 * is two animations, `"(" 10s, b 1s` is two as well, and
 * `print and (min-width: min(400px, 500px))` is one media query. A backslash
 * escapes the next character. Comments reach this function because PostCSS
 * keeps one in a value when no whitespace surrounds it. Each part keeps its
 * surrounding whitespace, so joining the parts with commas gives the input
 * back.
 *
 * PostCSS's `list.comma` splits the same way, but it trims each part, the
 * plugin never imports `postcss`, and only rules hold its instance.
 */
export function splitTopLevelCommas(value) {
  const parts = [''];
  let depth = 0;
  let quote = null;

  for (let i = 0; i < value.length; i++) {
    let text = value.charAt(i);

    if (text === '\\') {
      text = value.slice(i, i + 2);
      i++;
    } else if (quote) {
      if (text === quote) quote = null;
    } else if (value.startsWith('/*', i)) {
      const close = value.indexOf('*/', i + 2);
      const end = close === -1 ? value.length : close + 2;
      text = value.slice(i, end);
      i = end - 1;
    } else if (text === '"' || text === "'") quote = text;
    else if (text === '(') depth++;
    else if (text === ')') depth--;
    else if (text === ',' && depth === 0) {
      parts.push('');
      continue;
    }

    parts[parts.length - 1] += text;
  }

  return parts;
}
