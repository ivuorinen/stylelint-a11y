import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    '.a { height: 40px; overflow: hidden; }',
    '.a { height: 40px; overflow: hidden; font-size: 16px; -webkit-line-clamp: 2; }',
    '.a { height: 40px; overflow: hidden; font-size: 16px; text-overflow: ellipsis; }',
    '.sr { height: 1px; overflow: hidden; font-size: 1rem; }',
    '.a { height: 50%; overflow: hidden; font-size: 16px; }',
    '.a { height: auto; overflow: hidden; font-size: 16px; }',
    '.a { height: 40px; overflow: auto; font-size: 16px; }',
    '.a { max-height: calc(3 * 1.5em); overflow: hidden; line-height: 1.5; }',
    '.a { height: 40px; overflow-x: hidden; font-size: 16px; }',
    '.a { height: 40px; overflow: hidden auto; font-size: 16px; }',
    '@media print { .a { height: 40px; overflow: hidden; font-size: 16px; } }',
  ].map((code) => ({ code })),

  reject: [
    '.a { height: 40px; overflow: hidden; font-size: 16px; }',
    '.a { max-height: 3em; overflow: clip; line-height: 1.2; }',
    '.a { block-size: 2rem; overflow-y: hidden; letter-spacing: .1em; }',
    '.a { height: 40px; overflow: auto hidden; font: 16px/1 serif; }',
  ].map((code) => ({ code, message: messages.expected('.a') })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: '.a { height: 40px; overflow: hidden; font-size: 16px; }',
      message:
        'Invalid option value "false" for rule "a11y/no-clipped-text".' +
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
      code: '%placeholder { height: 40px; overflow: hidden; font-size: 16px; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
