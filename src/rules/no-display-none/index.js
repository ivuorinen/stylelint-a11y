import stylelint from 'stylelint';
const { utils } = stylelint;
import isStandardSyntaxRule from 'stylelint/lib/utils/isStandardSyntaxRule.mjs';
import { effectiveValue, someContext } from '../../utils/declarations.js';
import { inPrintOnlyMedia } from '../../utils/media-queries.js';

export const ruleName = 'a11y/no-display-none';

export const messages = utils.ruleMessages(ruleName, {
  expected: (selector) => `Unexpected using "{ display: none; }" in ${selector}`,
});

/**
 * True if `context` hides its content outside print. Hiding navigation and
 * controls in a print stylesheet is recommended practice and carries none of
 * the cost this rule exists to prevent: print output has no
 * assistive-technology interaction model in which the hidden node could have
 * been announced.
 */
function hidesContent(context) {
  const value = effectiveValue(context, 'display');

  return value !== null && value.toLowerCase() === 'none' && !inPrintOnlyMedia(context);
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

      if (someContext(rule, hidesContent)) {
        utils.report({
          message: messages.expected(rule.selector),
          node: rule,
          ruleName,
          result,
        });
      }
    });
  };
}
