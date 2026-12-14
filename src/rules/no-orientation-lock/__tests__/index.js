import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    '@media (orientation: portrait) { .warning { display: block; } }',
    '@media (orientation: landscape) { body { transform: rotate(180deg); } }',
    '@media (orientation: portrait) { html { display: block; } }',
    'body { display: none; }',
    '@media (orientation: portrait) { .wrapper { transform: rotate(90deg); } }',
    '@media (min-width: 1px) { body { transform: rotate(90deg); } }',
    '@media (orientation: portrait) { body::before { display: none; } }',
    // turns about another axis, or by an angle the rule cannot read
    '@media (orientation: portrait) { body { rotate: x 90deg; } }',
    '@media (orientation: portrait) { body { rotate: 1 0 0 90deg; } }',
    '@media (orientation: portrait) { body { rotate: 1 2 3; } }',
    '@media (orientation: portrait) { body { transform: rotate(var(--a)) scale(2); } }',
    '@media (orientation: portrait) { body { transform: rotate(0); visibility: visible; } }',
    '@media print and (orientation: portrait) { body { display: none; } }',
  ].map((code) => ({ code })),

  reject: [
    ['@media (orientation: portrait) { body { display: none; } }', 'body'],
    ['@media screen and (orientation: landscape) { html { transform: rotate(-90deg); } }', 'html'],
    ['@media (orientation: portrait) { :root { rotate: 0.25turn; } }', ':root'],
    [
      '@media (orientation: portrait) { body { transform: translate(-50%) rotate(1.5708rad); } }',
      'body',
    ],
    ['@media (orientation: portrait) { body { visibility: hidden; } }', 'body'],
    ['body { @media (orientation: portrait) { transform: rotate(270deg); } }', 'body'],
    ['@media (orientation: portrait) { html { transform: rotate(100grad); } }', 'html'],
    ['@media (orientation: portrait) { :root { rotate: z 90deg; } }', ':root'],
    ['@media (orientation: portrait) { html { rotate: 0 0 1 -90deg; } }', 'html'],
    ['@media (ORIENTATION: portrait) { BODY { TRANSFORM: ROTATEZ(450DEG); } }', 'BODY'],
  ].map(([code, selector]) => ({ code, message: messages.expected(selector) })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: '@media (orientation: portrait) { body { display: none; } }',
      message:
        'Invalid option value "false" for rule "a11y/no-orientation-lock".' +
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
      code: '@media (orientation: portrait) { %placeholder { display: none; } }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
