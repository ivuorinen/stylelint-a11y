import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    'h1 { text-indent: -9999px; }',
    'h1.logo { text-indent: -9999px; background: url(logo.png); }',
    '.site-brand h1 { text-indent: -9999px; background: url(b.png); }',
    '.icon { text-indent: -9999px; background-image: url(i.svg); }',
    'h2 { text-indent: -2em; background: url(x.png); }',
    'h2 { text-indent: 100%; overflow: hidden; background: url(x.png); }',
    'h2 { text-indent: -9999px; background: linear-gradient(red, blue); }',
    'h2::before { text-indent: -9999px; background: url(x.png); }',
    'h1 { background: url(x.png); }',
    '@media print { h1 { text-indent: -9999px; background: url(title.png); } }',
  ].map((code) => ({ code })),

  reject: [
    ['h1 { text-indent: -9999px; background: url(title.png) no-repeat; }', 'h1'],
    [
      '.page h2 { text-indent: 100%; white-space: nowrap; overflow: hidden; background-image: url(t.svg); }',
      '.page h2',
    ],
    ['h3 { text-indent: -999em; background-image: url(t.png); }', 'h3'],
    // one heading in the list names no logo
    ['h1, .logo h2 { text-indent: -9999px; background: url(t.png); }', 'h1, .logo h2'],
    [
      'h4 { text-indent: 100%; overflow-x: hidden; white-space: nowrap; background: url(t.png); }',
      'h4',
    ],
  ].map(([code, selector]) => ({ code, message: messages.expected(selector) })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: 'h1 { text-indent: -9999px; background: url(title.png); }',
      message:
        'Invalid option value "false" for rule "a11y/no-image-replaced-heading".' +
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
      code: '%placeholder { text-indent: -9999px; background: url(title.png); }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
