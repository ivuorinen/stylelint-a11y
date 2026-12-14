import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    'p a { text-decoration: none; border-bottom: 1px solid; }',
    'p a { text-decoration: none; } p a:hover { text-decoration: underline; }',
    'p a { text-decoration: none; } a:focus-visible { box-shadow: 0 2px currentColor; }',
    'nav a { text-decoration: none; }',
    'a { text-decoration: none; }',
    'p a { text-decoration: underline dotted; }',
    'p a:hover { text-decoration: none; }',
    'p a::after { text-decoration: none; }',
    '@media print { p a { text-decoration: none; } }',
    // cues drawn in the link's own rule
    'p a { text-decoration: none; box-shadow: inset 0 -1px; }',
    'p a { text-decoration: none; background-image: linear-gradient(currentColor, currentColor); }',
    'p a { text-decoration: none; background: url(dot.svg) bottom repeat-x; }',
    'p a { text-decoration: none; border-block-end: 2px dotted; }',
    // bold and italic are cues other than colour (WCAG failure F73)
    'p a { text-decoration: none; font-weight: 700; }',
    'p a { text-decoration: none; font-weight: BOLD; }',
    'p a { text-decoration: none; font-weight: bolder; }',
    'p a { text-decoration: none; font-style: italic; }',
    'p a { text-decoration: none; font-style: oblique 10deg; }',
    // hover and focus cues written with nesting
    'p a { text-decoration: none; &:hover { text-decoration: underline; } }',
    'p a { text-decoration: none; @media (hover: hover) { &:hover { text-decoration: underline; } } }',
    'a { &:focus-visible { box-shadow: 0 2px currentColor; } } p a { text-decoration: none; }',
    'nav { & a { &:hover { text-decoration: underline; } } } p a { text-decoration: none; }',
    // a later rule after the hover cue is found
    'a:hover { text-decoration: underline; } p a { text-decoration: none; } .x { color: red; }',
  ].map((code) => ({ code })),

  reject: [
    ['p a { text-decoration: none; }', 'p a'],
    ['.content p > a:link { text-decoration-line: none; }', '.content p > a:link'],
    ['p a { text-decoration: none; } p a:hover { color: red; }', 'p a'],
    ['p a { text-decoration: none; border-bottom: none; }', 'p a'],
    ['p a { text-decoration: none; border-bottom: 0; background: red; }', 'p a'],
    ['p a { text-decoration: none; box-shadow: none; background-image: none; }', 'p a'],
    ['p a { text-decoration: none; } p a:active { text-decoration: underline; }', 'p a'],
    ['p a { text-decoration: none; font-weight: 500; }', 'p a'],
    ['p a { text-decoration: none; font-weight: normal; font-style: normal; }', 'p a'],
    ['p a { text-decoration: none; font-weight: var(--link-weight); }', 'p a'],
    // `&:hover` on something other than a link is not a link cue
    ['p a { text-decoration: none; } .x { &:hover { text-decoration: underline; } }', 'p a'],
    ['p a { text-decoration: none; } :hover { text-decoration: underline; }', 'p a'],
    ['p a { text-decoration: none; } &:hover { text-decoration: underline; }', 'p a'],
    ['p a { text-decoration: none; &:hover::after { text-decoration: underline; } }', 'p a'],
  ].map(([code, selector]) => ({ code, message: messages.expected(selector) })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: 'p a { text-decoration: none; }',
      message:
        'Invalid option value "false" for rule "a11y/no-color-only-links".' +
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
      code: '%placeholder { text-decoration: none; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
