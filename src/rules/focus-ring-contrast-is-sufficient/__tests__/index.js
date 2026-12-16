import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    'a:focus { outline: 2px solid #eee; outline-offset: -2px; background-color: #fff; background-image: linear-gradient(#000, #000); }',
    'a:focus-visible { outline: 2px solid #000; background: #fff; }',
    'a:focus { outline: 2px solid transparent; background: #fff; }',
    'a:focus { outline: 2px solid; background: #fff; }',
    'a:focus { outline: 2px solid #ccc; outline-offset: 2px; background: #fff; }',
    'a:focus { outline: 2px solid rgb(0 0 0 / 10%); background: #fff; }',
    'a:focus { outline: none; background: #fff; }',
    'a:focus { outline-color: #ccc; }',
    'a:hover { outline: 2px solid #eee; background: #fff; }',
    'a:focus { box-shadow: 0 2px 4px #eee; background: #fff; }',
    // W3C technique C40: a two-colour indicator passes when one of its colours contrasts
    'a:focus { outline: 3px solid #f9f9f9; box-shadow: 0 0 0 6px #193146; background: #fff; }',
    'a:focus { box-shadow: 0 0 0 2px #eee, 0 0 0 4px #000; background: #fff; }',
    'a:focus { outline: 2px solid #ccc; outline-offset: var(--gap); background: #fff; }',
    'a:focus { outline: 0 solid #ccc; background: #fff; }',
    'a:focus { outline-style: none; outline-color: #ccc; background: #fff; }',
    'a:focus { box-shadow: 0 0 0 0.2em #ccc; background: #fff; }',
    'a:focus { box-shadow: none; background: #fff; }',
    '@media print { a:focus { outline: 2px solid #ccc; background: #fff; } }',
  ].map((code) => ({ code })),

  reject: [
    [
      'a:focus-visible { outline: 2px solid #ccc; background-color: #fff; }',
      ['a:focus-visible', '1.6'],
    ],
    [
      'a:focus { outline-color: #ccc; outline-style: solid; background: #fff; }',
      ['a:focus', '1.6'],
    ],
    ['button:focus { box-shadow: 0 0 0 3px #ddd; background: #fff; }', ['button:focus', '1.35']],
    [
      '.a:focus-visible { box-shadow: inset 0 0 0 2px #ccc; background: #fff; }',
      ['.a:focus-visible', '1.6'],
    ],
    [
      'a:focus { outline: 2px solid #ccc; outline-offset: -2px; background: #fff; }',
      ['a:focus', '1.6'],
    ],
    ['a:focus { -webkit-box-shadow: 0 0 0 3px #ddd; background: #fff; }', ['a:focus', '1.35']],
  ].map(([code, args]) => ({ code, message: messages.expected(...args) })),
});

// Every ring of a multi-ring indicator fails: each is reported
testRule({
  ruleName,
  config: [true],

  reject: [
    {
      code: 'a:focus { outline: 2px solid #ccc; box-shadow: 0 0 0 4px #ddd; background: #fff; }',
      warnings: [
        { message: messages.expected('a:focus', '1.6') },
        { message: messages.expected('a:focus', '1.35') },
      ],
    },
  ],
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: 'a:focus { outline: 2px solid #ccc; background: #fff; }',
      message:
        'Invalid option value "false" for rule "a11y/focus-ring-contrast-is-sufficient".' +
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
      code: '%placeholder:focus { outline: 2px solid #ccc; background: #fff; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
