import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    'button { width: 24px; height: 20px; }',
    'button { width: 16px; height: 16px; min-width: 24px; }',
    'button { width: 16px; height: 16px; padding: 4px; }',
    'a { width: 16px; height: 16px; }',
    'a { display: inline; width: 16px; height: 16px; }',
    '.icon { width: 16px; height: 16px; }',
    'a::before { display: block; width: 8px; height: 8px; }',
    'button { width: 1em; height: 1em; }',
    'a { display: block; width: 16px; height: 16px; border: 4px solid; }',
    'button { width: 16px; }',
    'button { display: none; width: 16px; height: 16px; }',
    'button { height: 16px; }',
    // hidden controls: the visible label is the target
    '.switch input { opacity: 0; width: 0; height: 0; }',
    'input[type="checkbox"] { position: absolute; opacity: 0; width: 1px; height: 1px; }',
    'input[type="file"] { width: .1px; height: .1px; opacity: 0; }',
    'input[type="radio"] { position: absolute; clip: rect(0 0 0 0); width: 16px; height: 16px; }',
    'input[type="hidden"] { width: 16px; height: 16px; }',
    'input { opacity: 0%; width: 16px; height: 16px; }',
    'button { visibility: hidden; width: 16px; height: 16px; }',
    // padding the rule cannot resolve
    'button { width: 16px; height: 16px; padding: 1em; }',
    'button { width: 16px; height: 16px; padding-inline: 2px 1em; }',
    'button { width: 16px; height: 16px; padding-block: 1em; }',
    '@media print { button { width: 16px; height: 16px; } }',
  ].map((code) => ({ code })),

  reject: [
    ['button { width: 16px; height: 16px; }', ['button', '16', '16']],
    [
      '.x [role="button"] { width: 20px; height: 20px; padding: 1px; }',
      ['.x [role="button"]', '22', '22'],
    ],
    ['a { display: inline-block; width: 1rem; height: 1rem; }', ['a', '16', '16']],
    [
      'input[type="checkbox"] { width: 12px; height: 12px; box-sizing: border-box; padding: 4px; }',
      ['input[type="checkbox"]', '12', '12'],
    ],
    [
      'a.icon { display: flex; width: 16px; height: 16px; padding-inline: 2px; padding-block: 1px; }',
      ['a.icon', '20', '18'],
    ],
    ['nav { & button { width: 16px; height: 16px; } }', ['& button', '16', '16']], // Review Focus 4
    [
      'button { width: 16px; height: 16px; min-width: 20px; padding-left: 2px; }',
      ['button', '18', '16'],
    ],
    ['button { width: 16px; height: 16px; min-height: 2em; }', ['button', '16', '16']],
    ['button { width: 16px; height: 16px; border: 0; }', ['button', '16', '16']],
    [
      'button { width: 16px; height: 16px; opacity: 0.5; visibility: visible; }',
      ['button', '16', '16'],
    ],
    ['input[type="text"] { width: 16px; height: 16px; }', ['input[type="text"]', '16', '16']],
    ['button { width: 16px; height: 16px; border-color: red; }', ['button', '16', '16']],
    [
      'a { display: block; width: 16px; height: 16px; border: 4px solid; box-sizing: border-box; }',
      ['a', '16', '16'],
    ],
  ].map(([code, args]) => ({ code, message: messages.expected(...args) })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: 'button { width: 16px; height: 16px; }',
      message:
        'Invalid option value "false" for rule "a11y/target-size-is-sufficient".' +
        ' Are you trying to disable this rule? If so use "null" instead',
    },
  ],
});

// Non-standard syntax rule skipped
testRule({
  ruleName,
  config: [true],

  accept: [
    {
      code: '%placeholder { width: 16px; height: 16px; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
