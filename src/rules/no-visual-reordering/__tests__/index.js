import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    '.a { order: 0; }',
    '.a { flex-direction: row; }',
    '.a { flex-flow: row wrap; }',
    '.a { display: flex; flex-direction: row-reverse; reading-flow: flex-visual; }',
    '.b { reading-flow: flex-visual; } .a { order: 2; }',
    '.a { order: var(--o); }',
    '@media print { .a { order: 1; } }',
    '.a { order: 1.5; }',
    '.a { flex-direction: row-reverse; flex-flow: row wrap; }',
  ].map((code) => ({ code })),

  reject: [
    ['.a { order: 2; }', ['.a', 'order', '2']],
    ['.a { order: -1; }', ['.a', 'order', '-1']],
    ['.a { flex-direction: column-reverse; }', ['.a', 'flex-direction', 'column-reverse']],
    ['.a { flex-flow: row-reverse wrap; }', ['.a', 'flex-flow', 'row-reverse wrap']],
    ['.a { flex-wrap: wrap-reverse; }', ['.a', 'flex-wrap', 'wrap-reverse']],
    [
      '.a { flex-direction: row-reverse; reading-flow: normal; }',
      ['.a', 'flex-direction', 'row-reverse'],
    ],
    ['.a { -webkit-flex-direction: row-reverse; }', ['.a', 'flex-direction', 'row-reverse']], // Review Focus 2
    // reversing both direction and wrap is one report
    [
      '.a { flex-flow: row-reverse wrap-reverse; }',
      ['.a', 'flex-flow', 'row-reverse wrap-reverse'],
    ],
  ].map(([code, args]) => ({ code, message: messages.expected(...args) })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: '.a { order: 2; }',
      message:
        'Invalid option value "false" for rule "a11y/no-visual-reordering".' +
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
      code: '%placeholder { order: 2; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
