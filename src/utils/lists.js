/**
 * The parts of a comma-separated list, split only at commas outside
 * parentheses: `a 1s cubic-bezier(0.1, 0.7, 1, 0.1), b 2s` is two animations,
 * and `print and (min-width: min(400px, 500px))` is one media query. Each part
 * keeps its surrounding whitespace, so joining the parts with commas gives the
 * input back.
 *
 * PostCSS's `list.comma` splits the same way, but trims each part, the plugin
 * never imports `postcss`, and only rules hold its instance. A depth count is
 * enough for the lists read here, which hold no strings.
 */
export function splitTopLevelCommas(value) {
  const parts = [''];
  let depth = 0;

  for (const char of value) {
    if (char === '(') depth++;
    if (char === ')') depth--;

    if (char === ',' && depth === 0) parts.push('');
    else parts[parts.length - 1] += char;
  }

  return parts;
}
