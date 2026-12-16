import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    '.a { font-size: 16px; }',
    '.a { font-size: clamp(1rem, 2vw, 3rem); }',
    '.a { font-size: calc(1rem + 1vw); }',
    '.a { font-size: max(2vw, 16px); }',
    '.a { font-size: 2cqw; }',
    '.a { font-size: var(--size); }',
    '.a { font-size: larger; }',
    '.a { font: 16px/1.5 sans-serif; }',
    '.a { font: caption; }',
    '@media print { .a { font-size: 4vw; } }',
  ].map((code) => ({ code })),

  reject: [
    '.a { font-size: 4vw; }',
    '.a { font-size: 5vmin; }',
    '.a { font-size: 3dvh; }',
    '.a { FONT-SIZE: 4VW; }',
    '.a { font-size: calc(2vw * 1.5); }',
    '.a { font-size: clamp(2vw, 3vw, 4vh); }',
    '.a { font: bold 3vw/1.2 serif; }',
  ].map((code) => ({ code, message: messages.expected('.a') })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: '.a { font-size: 4vw; }',
      message:
        'Invalid option value "false" for rule "a11y/no-viewport-font-size".' +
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
      code: '%placeholder { font-size: 4vw; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
