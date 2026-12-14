import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    '.bar { position: fixed; top: 0; left: 0; right: 0; } html { scroll-padding-top: 4rem; }',
    '.bar { position: fixed; top: 0; width: 100%; } .x { scroll-padding-block-start: 5rem; }',
    '.btn { position: fixed; bottom: 0; right: 1rem; }',
    '.overlay { position: fixed; inset: 0; }',
    '.side { position: sticky; top: 0; }',
    'thead th { position: sticky; top: 0; width: 100%; }',
    '.bar { position: fixed; top: 0; width: 100%; display: none; }',
    '.bar { position: absolute; top: 0; width: 100%; }',
    '.bar { position: fixed; top: 1rem; width: 100%; }',
    '@media print { .bar { position: fixed; top: 0; width: 100%; } }',
    '.bar { position: fixed; top: 0; width: 100%; visibility: hidden; }',
    // full-height boxes cover the whole page: overlays, not bars
    '.modal-backdrop { position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; }',
    '.overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; }',
    '.menu { position: fixed; top: 0; left: 0; right: 0; height: 100vh; }',
    '.menu { position: fixed; top: 0; left: 0; right: 0; min-height: 100dvh; }',
    '.menu { position: fixed; top: 0; inset-inline: 0; block-size: 100%; }',
  ].map((code) => ({ code })),

  reject: [
    ['.header { position: fixed; top: 0; left: 0; right: 0; }', '.header'],
    ['.cookie { position: fixed; bottom: 0; width: 100%; }', '.cookie'],
    ['.h { position: sticky; inset-block-start: 0; inset-inline: 0; }', '.h'],
    ['.h { position: fixed; inset: 0 0 auto; }', '.h'],
    ['header { position: sticky; top: 0px; width: 100vw; }', 'header'],
    ['.h { position: -webkit-sticky; top: 0; inline-size: 100%; }', '.h'],
    ['.h { position: fixed; top: 0; left: 0; right: 0; height: 4rem; }', '.h'],
  ].map(([code, selector]) => ({ code, message: messages.expected(selector) })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: '.header { position: fixed; top: 0; left: 0; right: 0; }',
      message:
        'Invalid option value "false" for rule "a11y/fixed-bar-has-scroll-padding".' +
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
      code: '%placeholder { position: fixed; top: 0; left: 0; right: 0; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
