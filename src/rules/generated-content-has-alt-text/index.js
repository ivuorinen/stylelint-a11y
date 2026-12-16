import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import valueParser from 'postcss-value-parser';
import { declarationContexts, effectiveDeclaration, unprefixed } from '../../utils/declarations.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';

export const ruleName = 'a11y/generated-content-has-alt-text';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector) =>
    `Expected alternative text after "/" for the generated icon or image in ${selector}`,
});

/** Functions that put an image into `content`. Gradients are decoration and are left out. */
const IMAGE_FUNCTIONS = new Set(['url', 'image', 'image-set']);

/** The Private Use Areas, where icon fonts place their glyphs. */
const PRIVATE_USE_AREAS = [
  [0xe000, 0xf8ff],
  [0xf0000, 0xffffd],
  [0x100000, 0x10fffd],
];

const MAX_HEX_DIGITS = 6;
const REPLACEMENT_CHARACTER = 0xfffd;

const isHexDigit = (char) => /^[0-9a-f]$/i.test(char);
const isWhitespace = (char) => [' ', '\t', '\n', '\r', '\f'].includes(char);

/** The code point an escape names, or U+FFFD where CSS replaces it: 0, surrogates, too large. */
function escapedCodePoint(hex) {
  const code = Number.parseInt(hex, 16);
  const invalid = code === 0 || (code >= 0xd800 && code <= 0xdfff) || code > 0x10ffff;

  return String.fromCodePoint(invalid ? REPLACEMENT_CHARACTER : code);
}

/**
 * The text of a CSS string with its escapes resolved: a backslash and one to six hex digits,
 * with one optional whitespace after them, is that code point; a backslash and any other
 * character is that character.
 */
function unescapeCss(text) {
  let resolved = '';
  let index = 0;

  while (index < text.length) {
    const char = text.charAt(index);

    if (char !== '\\') {
      resolved += char;
      index += 1;
      continue;
    }

    let hex = '';

    while (hex.length < MAX_HEX_DIGITS && isHexDigit(text.charAt(index + 1 + hex.length))) {
      hex += text.charAt(index + 1 + hex.length);
    }

    if (hex) {
      resolved += escapedCodePoint(hex);
      index += 1 + hex.length;
      if (isWhitespace(text.charAt(index))) index += 1;
    } else {
      resolved += text.charAt(index + 1);
      index += 2;
    }
  }

  return resolved;
}

const isPrivateUse = (char) => {
  const code = char.codePointAt(0);

  return PRIVATE_USE_AREAS.some(([first, last]) => code >= first && code <= last);
};

/** True when a `content` value part is an icon glyph or an image, which needs alt text. */
function needsAltText(node) {
  if (node.type === 'string') return [...unescapeCss(node.value)].some(isPrivateUse);

  return node.type === 'function' && IMAGE_FUNCTIONS.has(unprefixed(node.value.toLowerCase()));
}

/**
 * True when `content` shows an icon glyph or an image with no alternative text: nothing after
 * a `/`, as in `content: "\f007" / "User"`. An empty alternative, `/ ""`, marks the content
 * decorative, which is a choice the author made.
 */
function lacksAltText(value) {
  const { nodes } = valueParser(value);

  if (nodes.some((node) => node.type === 'div' && node.value === '/')) return false;

  return nodes.some(needsAltText);
}

export default function (actual) {
  return (root, result) => {
    const validOptions = utils.validateOptions(result, ruleName, { actual });

    if (!validOptions || !actual) {
      return;
    }

    root.walkRules((rule) => {
      if (!isStandardSyntaxRule(rule) || !rule.selector) {
        return;
      }

      for (const context of declarationContexts(rule)) {
        if (inPrintOnlyMedia(context)) continue;

        // The last `content` wins, so `content: "\f007"; content: "\f007" / ""` passes in
        // browsers that read alt text and falls back in those that do not.
        const content = effectiveDeclaration(context, (name) => name === 'content');

        if (content && lacksAltText(content.value)) {
          utils.report({
            message: messages.expected(rule.selector),
            node: content,
            ruleName,
            result,
          });
        }
      }
    });
  };
}
