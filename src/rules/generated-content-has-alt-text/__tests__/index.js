import { messages, ruleName } from '../index.js';

// These are JS strings: `\\f007` in source is the CSS escape `\f007`, and `` is the
// Private Use Area character itself.
testRule({
  ruleName,
  config: [true],

  accept: [
    '.i::before { content: "\\f007" / ""; }',
    '.i::before { content: "\\f007" / "User"; }',
    '.i::before { content: "\\f007"; content: "\\f007" / ""; }',
    '.a::before { content: "→"; }',
    '.a::before { content: url(x.svg) / "Logo"; }',
    '.a::before { content: none; }',
    '.a::before { content: attr(data-x); }',
    '.a::before { content: linear-gradient(red, blue); }',
    '.a::before { content: "\\\\f007"; }', // escaped backslash: plain text
    // escapes CSS replaces with U+FFFD: zero, a surrogate, past U+10FFFF
    '.a::before { content: "\\0 \\d800\\110000"; }',
    '@media print { .i::before { content: "\\f007"; } }',
  ].map((code) => ({ code })),

  reject: [
    ['.i::before { content: "\\f007"; }', '.i::before'],
    ['.i::after { content: ""; }', '.i::after'],
    ['.a::before { content: url(icon.svg); }', '.a::before'],
    ['.a::before { content: image-set("a.png" 1x); }', '.a::before'],
    ['.i::before { content: "\\e900 "; }', '.i::before'],
    ['.i::before { content: "\\F0001"; }', '.i::before'],
    ['.i::before { content: "\\f007" / ""; content: "\\f007"; }', '.i::before'],
    ['.a::before { content: URL(icon.svg); }', '.a::before'],
    ['.a::before { content: -webkit-image-set("a.png" 1x); }', '.a::before'],
    ['.i::before { content: "Menu \\e900"; }', '.i::before'],
  ].map(([code, selector]) => ({ code, message: messages.expected(selector) })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: '.i::before { content: "\\f007"; }',
      message:
        'Invalid option value "false" for rule "a11y/generated-content-has-alt-text".' +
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
      code: '%placeholder { content: "\\f007"; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
