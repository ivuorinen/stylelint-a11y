import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    // a disabled state named on an enclosing rule
    'fieldset[disabled] { & label { color: #aaa; background: #fff; } }',
    '.is-disabled { .btn { color: #aaa; background: #fff; } }',
    '.form:disabled { @media screen { & .hint { color: #aaa; background: #fff; } } }',
    // text over an image or gradient: the stylesheet cannot show its contrast
    '.hero { background-image: url(x.jpg); background-color: #fff; color: #eee; }',
    '.hero { background: url(x.jpg); background-color: #333; color: #444; }',
    '.a { background-color: #fff; background-image: linear-gradient(#000, #000); color: #eee; }',
    '.a { color: #767676; background-color: #fff; }',
    '.a { color: #777; background: #fff; }', // 4.47, no size: only 3:1 applies
    '.a { color: #777; background: #fff; font-size: 24px; }',
    '.a { color: #777; background: #fff; font-size: 14pt; font-weight: bold; }',
    '.a { color: #777; background: #fff; font-size: 19px; font-weight: bolder; }',
    '.a { color: #777; background: #fff; font-size: 1em; }',
    '.a { color: var(--x); background: #fff; }',
    '.a { color: currentColor; background: #fff; }',
    '.a { color: #ccc; background: #fff url(x.png); }',
    '.a { color: #ccc; background-color: rgb(255 255 255 / 50%); }',
    '.a { color: #ccc; }',
    '.a:disabled { color: #ccc; background: #fff; }',
    '.btn.is-Disabled { color: #ccc; background: #fff; }',
    '[aria-disabled="true"] { color: #ccc; background: #fff; }',
    '.inactive-tab { color: #ccc; background: #fff; }',
    '.a { color: transparent; background: #fff; }',
    '.a { color: #ccc; background: #fff; opacity: 0.5; }',
    '.a { color: #ccc; background: #fff; text-shadow: 0 0 2px #000; }',
    '.a { color: #ccc; background: #fff; -webkit-background-clip: text; }',
    '.a { color: #ccc; background: #fff; -webkit-text-fill-color: #000; }',
    '.sr { color: #ccc; background: #fff; clip: rect(0 0 0 0); }',
    '.sr { color: #ccc; background: #fff; width: 1px; height: 1px; }',
    '@media print { .a { color: #ccc; background: #fff; } }',
    '.a { color: #000 !important; color: #ccc; background: #fff; }', // Review Focus 3
  ].map((code) => ({ code })),

  reject: [
    ['.a { color: #ccc; background-color: #fff; }', ['.a', '1.6', '3']],
    ['.card { & p { color: #ccc; background: #fff; } }', ['& p', '1.6', '3']],
    ['.a { COLOR: #CCC; BACKGROUND: #FFF; }', ['.a', '1.6', '3']], // Review Focus 1
    ['.a { color: hsl(0 0% 80%); background: #fff; }', ['.a', '1.6', '3']],
    ['.a { color: rgb(0 0 0 / 20%); background: #fff; }', ['.a', '1.6', '3']],
    ['.a { color: #777; background: #fff; font-size: 16px; }', ['.a', '4.47', '4.5']],
    ['.a { color: #777; background: #fff; font-size: 1rem; }', ['.a', '4.47', '4.5']],
    [
      '.a { color: #777; background: #fff; font-size: 20px; font-weight: 400; }',
      ['.a', '4.47', '4.5'],
    ],
    ['.a { color: #777; background: #fff; font: 700 18px/1.4 sans-serif; }', ['.a', '4.47', '4.5']],
    [
      '.a { color: #ccc; background: #fff; @media (min-width: 1px) { color: #000; } }',
      ['.a', '1.6', '3'],
    ],
  ].map(([code, args]) => ({ code, message: messages.expected(...args) })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: '.a { color: #ccc; background: #fff; }',
      message:
        'Invalid option value "false" for rule "a11y/text-contrast-is-sufficient".' +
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
      code: '%placeholder { color: #ccc; background: #fff; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
