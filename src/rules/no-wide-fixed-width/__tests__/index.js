import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    '.a { width: 300px; }',
    '.a { width: 400px; max-width: 100%; }',
    '.a { width: 400px; max-width: 90vw; }',
    '.a { width: 400px; max-width: min(100%, 500px); }',
    '.a { width: 400px; max-width: 300px; }',
    '.a { width: 400px; max-width: 30rem; }',
    '.a { width: 30rem; }',
    '.a { width: 50%; }',
    '.a { width: calc(100% - 2rem); }',
    '@media (min-width: 600px) { .a { width: 800px; } }',
    '@media (width >= 600px) { .a { width: 800px; } }',
    '@media print { .a { width: 800px; } }',
    '@media not all and (max-width: 600px) { .a { width: 800px; } }',
    '@container (min-width: 400px) { .a { width: 500px; } }',
    '.a { @media (min-width: 600px) { width: 800px; } }',
    'table { width: 800px; }',
    '.x img { width: 800px; }',
    'svg { min-width: 400px; }',
  ].map((code) => ({ code })),

  reject: [
    ['.a { width: 400px; }', ['.a', 'width', '400px']],
    ['.a { min-width: 400px; max-width: 100%; }', ['.a', 'min-width', '400px']],
    ['.a { min-inline-size: 500px; }', ['.a', 'min-inline-size', '500px']],
    ['.a { width: 400px; max-width: 500px; }', ['.a', 'width', '400px']],
    ['.a { width: 400px; max-width: none; }', ['.a', 'width', '400px']],
    ['@media (max-width: 1000px) { .a { width: 400px; } }', ['.a', 'width', '400px']],
    ['@media (min-width: 300px) { .a { width: 400px; } }', ['.a', 'width', '400px']],
    ['@media (hover: hover) { .a { width: 400px; } }', ['.a', 'width', '400px']],
    ['img, .b { width: 400px; }', ['img, .b', 'width', '400px']],
    ['@supports (display: grid) { .a { width: 400px; } }', ['.a', 'width', '400px']], // Review Focus 5
    ['@layer base { .a { width: 400px; } }', ['.a', 'width', '400px']], // Review Focus 5
  ].map(([code, args]) => ({ code, message: messages.expected(...args) })),
});

// Desktop-first overrides: a narrower value in a query that applies at 320px
testRule({
  ruleName,
  config: [true],

  accept: [
    '.sidebar { width: 400px; } @media (max-width: 768px) { .sidebar { width: auto; } }',
    '.sidebar { width: 400px; @media (max-width: 768px) { width: auto; } }',
    '@media (max-width: 768px) { .sidebar { display: none; } } .sidebar { width: 400px; }',
    '.a { width: 400px; } @media (max-width: 600px) { .a, .b { max-width: 100%; } }',
    '.a { min-width: 500px; } @media (max-width: 600px) { .a { min-width: 0; } }',
    '.a { width: 400px; } @media (max-width: 600px) { .a { width: 20rem; } }',
  ].map((code) => ({ code })),

  reject: [
    [
      '.a { width: 400px; } @media (max-width: 300px) { .a { width: auto; } }',
      ['.a', 'width', '400px'],
    ],
    [
      '.a, .b { width: 400px; } @media (max-width: 768px) { .a { width: auto; } }',
      ['.a, .b', 'width', '400px'],
    ],
    [
      '@media (max-width: 768px) { .a { min-width: 0; } } .a { width: 400px; }',
      ['.a', 'width', '400px'],
    ],
    // only media queries hold overrides
    [
      '.a { width: 400px; } @supports (display: grid) { .a { width: auto; } }',
      ['.a', 'width', '400px'],
    ],
    [
      '.a { width: 400px; } @media (max-width: 600px) { .a { color: red; } }',
      ['.a', 'width', '400px'],
    ],
  ].map(([code, args]) => ({ code, message: messages.expected(...args) })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: '.a { width: 400px; }',
      message:
        'Invalid option value "false" for rule "a11y/no-wide-fixed-width".' +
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
      code: '%placeholder { width: 400px; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
