import stylelint from 'stylelint';
const { createPlugin } = stylelint;
import rules from './rules/index.js';

const DOCS_BASE = 'https://github.com/ivuorinen/stylelint-a11y/blob/master/src/rules';

/** Registers all a11y rules as stylelint plugins. */
const rulesPlugins = Object.entries(rules).map(([ruleName, { rule, fixable }]) => {
  rule.meta = {
    url: `${DOCS_BASE}/${ruleName}/README.md`,
    fixable,
  };

  return createPlugin(`a11y/${ruleName}`, rule);
});

export default rulesPlugins;
