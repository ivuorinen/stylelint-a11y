import { messages, ruleName } from '../index.js';

testRule({
  ruleName,
  config: [true],

  accept: [
    {
      code: '.foo { outline: 0; }',
    },
    {
      code: '$primary-color: #333; .bar:focus { outline: 1px solid $primary-color; }',
    },
    {
      code: '.baz:focus { outline: none; border-color: #333; }',
    },
    {
      code: '.quux:focus { outline: 0; border: 1px solid #000; }',
    },
    {
      code: '.quuux:focus { outline: none; box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25); }',
    },
    {
      code: '.a:focus { outline: 0px; box-shadow: 0 0 0 2px blue; }',
      description: 'zero-length outline with a visible replacement',
    },
    {
      code: '.a:focus { outline-style: none; border: 2px solid blue; }',
      description: 'outline-style longhand with a visible replacement',
    },
    {
      code: '.a:focus { outline-width: 0; box-shadow: 0 0 0 2px blue; }',
      description: 'outline-width longhand with a visible replacement',
    },
    {
      code: '.a:focus { outline: 2px solid red; }',
      description: 'a visible outline is never reported',
    },
    {
      code: '.a:focus { outline-width: 2px; }',
      description: 'a non-zero outline-width is never reported',
    },
    {
      code: '.a:focus { outline-style: solid; }',
      description: 'a non-none outline-style is never reported',
    },
    {
      code: '.a:focus { outline: thin solid red; }',
      description: 'keyword outline widths are not zero',
    },
    {
      code: '.baz:focus { outline: none; border: transparent; }',
      description: 'any other declaration may differ from the unfocused state',
    },
  ],

  reject: [
    {
      code: '.bar:focus { outline: none; }',
      message: messages.expected('.bar:focus'),
      line: 1,
    },
    {
      code: '.a:focus { outline: 0px; }',
      message: messages.expected('.a:focus'),
      line: 1,
      description: 'a zero length with a unit still removes the focus ring',
    },
    {
      code: '.a:focus { outline-style: none; }',
      message: messages.expected('.a:focus'),
      line: 1,
      description: 'the outline-style longhand removes the focus ring',
    },
    {
      code: '.a:focus { outline-width: 0; }',
      message: messages.expected('.a:focus'),
      line: 1,
      description: 'the outline-width longhand removes the focus ring',
    },
    {
      code: '.a:focus { outline: 0 none; }',
      message: messages.expected('.a:focus'),
      line: 1,
      description: 'a multi-part shorthand that zeroes the outline',
    },
    {
      code: '.a:focus { OUTLINE: NONE; }',
      message: messages.expected('.a:focus'),
      line: 1,
      description: 'property and value are matched case-insensitively',
    },
  ],
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: '.foo:focus { outline: none; }',
      message:
        'Invalid option value "false" for rule "a11y/no-outline-none".' +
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
      code: '%placeholder { outline: none; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});

// At-rules are not walked by this rule
testRule({
  ruleName,
  config: [true],

  accept: [
    {
      code: '@page :first { margin: 1cm; }',
      description: 'an at-rule is not walked by this rule',
    },
  ],
});

// Rules nested in a media query are reached like any other rule
testRule({
  ruleName,
  config: [true],

  accept: [
    {
      code: '@media screen { .foo:focus { outline: 1px solid red; } }',
      description: 'a rule nested in a media query is still checked',
    },
  ],
});

// CSS Color 4 puts bare numbers in the value; a zero colour channel is not a
// zero outline width. See finding audit-d94132ba.
testRule({
  ruleName,
  config: [true],

  accept: [
    {
      code: 'a:focus { outline: 2px solid rgb(0 0 0); }',
      description: 'a space-separated rgb() channel is not an outline width',
    },
    {
      code: 'a:focus { outline: 2px solid hsl(0 0% 0%); }',
      description: 'a space-separated hsl() channel is not an outline width',
    },
    {
      code: 'a:focus { outline: 2px solid rgb(0 0 0 / calc(1 * 50%)); }',
      description: 'nested function notation is stripped from the inside out',
    },
  ],

  reject: [
    {
      code: 'a:focus { outline: 0 solid rgb(0 0 0); }',
      message: messages.expected('a:focus'),
      description: 'a genuine zero width is still caught alongside a function value',
    },
  ],
});

// In CSS the last declaration of a property wins, so an overridden
// `outline: none` never removes anything. See finding audit-82a06e54.
testRule({
  ruleName,
  config: [true],

  accept: [
    {
      code: '.a:focus { outline: none; outline: 1px solid red; }',
      description: 'an overridden outline: none is not a removed outline',
    },
    {
      code: '.a:focus { outline: 0; outline: auto 5px Highlight; }',
      description: 'the classic focus-ring fallback pair is accepted',
    },
  ],

  reject: [
    {
      code: '.a:focus { outline: 1px solid red; outline: none; }',
      message: messages.expected('.a:focus'),
      description: 'the last declaration is the one judged',
    },
  ],
});

// A nested at-rule is its own declaration context, so the nested spelling of a
// violation is checked like the flat one. See finding audit-4037f66d.
testRule({
  ruleName,
  config: [true],

  reject: [
    {
      code: '.a:focus { cursor: pointer; @media screen { outline: none; } }',
      message: messages.expected('.a:focus'),
      description: 'a declaration inside a nested at-rule is checked',
    },
  ],
});

// Only a removal that certainly leaves keyboard focus invisible is reported:
// focus on the styled element itself, in no other state, nothing else drawn,
// and no other rule in the file styling focus at all.
testRule({
  ruleName,
  config: [true],

  accept: [
    {
      code: 'a:focus:not(:focus-visible) { outline: none; }',
      description: 'mouse focus only: keyboard focus keeps its ring',
    },
    {
      code: '.wrapper:focus-within { outline: none; }',
      description: 'focus-within styles a container, not the focused element',
    },
    {
      code: 'button:focus-within { outline: none; }',
      description: 'focus-within is not judged even on a focusable element',
    },
    {
      code: '.menu:focus .icon { outline: none; }',
      description: 'focus on an ancestor compound',
    },
    {
      code: '.card:has(:focus) { outline: none; }',
      description: 'has() styles an ancestor of the focused element',
    },
    {
      code: 'a:is(:focus, :hover) { outline: none; }',
      description: 'is() arguments are not judged',
    },
    {
      code: 'a:focus { &:where(:not(:focus-visible)) { outline: none; } }',
      description: 'a functional pseudo-class can confine the removal to mouse focus',
    },
    {
      code: '.btn:focus { .icon { outline: none; } }',
      description: 'a nested child rule styles a descendant, not the focused element',
    },
    {
      code: 'a:focus { outline: none; background: yellow; }',
      description: 'a background change is the indicator',
    },
    {
      code: 'a:focus { outline: none; text-decoration: underline; }',
      description: 'an underline is the indicator',
    },
    {
      code: 'a:focus { outline: none; --ring: 2px solid; }',
      description: 'a custom property can draw through var() elsewhere',
    },
    {
      code: '.a:focus { box-shadow: 0 0 0 2px blue; @media screen { outline: none; } }',
      description: 'an indicator in the enclosing context covers a nested removal',
    },
    {
      code: 'a:focus::after { outline: none; }',
      description: 'an outline on a pseudo-element is not the focus ring',
    },
    {
      code: 'input:focus::placeholder { outline: none; }',
      description: 'placeholder is a pseudo-element',
    },
    {
      code: 'button:focus::-moz-focus-inner { outline: none; }',
      description: 'a vendor pseudo-element is a pseudo-element',
    },
    {
      code: 'a:focus:hover { outline: none; }',
      description: 'the ring is hidden only while hovered',
    },
    {
      code: 'button:focus:active { outline: none; }',
      description: 'the ring is hidden only while pressed',
    },
    {
      code: 'button:disabled:focus { outline: none; }',
      description: 'a disabled element cannot take focus',
    },
    {
      code: '[tabindex="-1"]:focus { outline: 0 !important; }',
      description: 'focus only scripts can move is not judged',
    },
    {
      code: '@media print { a:focus { outline: none; } }',
      description: 'there is no keyboard focus in print',
    },
    {
      code: '@media only print { a:focus { & { outline: none; } } }',
      description: 'only print is print alone',
    },
    {
      code: '@media PRINT AND (min-width: 0), print and (orientation: portrait) { a:focus { outline: none; } }',
      description: 'every query in the list is a print query with a condition',
    },
    {
      code: '@media print and (min-width: clamp(1px, calc(2px), 3px)) { a:focus { outline: none; } }',
      description: 'commas inside parentheses, nested or not, do not start another query',
    },
    {
      code: '.js-focus-visible :focus:not(.focus-visible) { outline: none; }',
      description: 'the focus-visible polyfill pattern hides mouse focus only',
    },
    {
      code: 'body:not(.user-is-tabbing) button:focus { outline: none; }',
      description: 'an ancestor :not() can carry input-modality state',
    },
    {
      code: "[data-whatintent='mouse'] :focus { outline: none; }",
      description: 'an ancestor attribute can carry input-modality state',
    },
    {
      code: 'body.using-mouse *:focus { outline: none; }',
      description: 'an ancestor class can carry input-modality state',
    },
    {
      code: '.quux { .quuux:focus { outline: 0; } }',
      description: 'an ancestor class from the enclosing rule is not judged',
    },
    {
      code: `${'a, b { '.repeat(13)}&:focus { outline: none; }${' }'.repeat(13)}`,
      description: 'nested selector lists past 100,000 resolved characters are skipped',
    },
    {
      code: `a { ${'& & { '.repeat(18)}&:focus { outline: none; }${' }'.repeat(18)} }`,
      description: 'repeated & past 100,000 resolved characters is skipped',
    },
  ],

  reject: [
    {
      code: 'a:focus-visible { outline: none; }',
      message: messages.expected('a:focus-visible'),
    },
    {
      code: 'A:FOCUS-VISIBLE { outline: none; }',
      message: messages.expected('A:FOCUS-VISIBLE'),
      description: 'pseudo-classes are matched case-insensitively',
    },
    {
      code: '.a { &:focus { outline: none; } }',
      message: messages.expected('&:focus'),
      description: 'a nested &:focus is focus on the styled element',
    },
    {
      code: 'nav > a:focus { outline: none; }',
      message: messages.expected('nav > a:focus'),
      description: 'type-selector ancestors carry no state',
    },
    {
      code: 'a:focus:not(:hover) { outline: none; }',
      message: messages.expected('a:focus:not(:hover)'),
      description: 'keyboard focus without hover still loses its ring',
    },
    {
      code: '@media (min-width: 600px) { a:focus { outline: none; } }',
      message: messages.expected('a:focus'),
      description: 'a removal under a screen media query is still judged',
    },
    {
      code: '@media print, screen { a:focus { outline: none; } }',
      message: messages.expected('a:focus'),
      description: 'a query list that also matches screens is still judged',
    },
    {
      code: '@media not print { a:focus { outline: none; } }',
      message: messages.expected('a:focus'),
      description: 'not print matches every medium but print',
    },
    {
      code: '@media printer { a:focus { outline: none; } }',
      message: messages.expected('a:focus'),
      description: 'an unknown media type is not print',
    },
    {
      code: 'a:focus { outline: none; cursor: pointer; -webkit-transition: none; will-change: auto; }',
      message: messages.expected('a:focus'),
      description: 'properties that draw nothing are not an indicator, prefixed or not',
    },
    {
      code: '.a:focus { outline: none; @media print { background: yellow; } }',
      message: messages.expected('.a:focus'),
      description: 'an indicator under a narrower condition does not cover the removal',
    },
    {
      code: '.btn:focus { outline: none; } .btn:hover { background: blue; }',
      message: messages.expected('.btn:focus'),
      description: 'a rule that does not style focus restores nothing',
    },
    {
      code: 'a:focus, .b { outline: none; }',
      message: messages.expected('a:focus, .b'),
      description: 'a mixed list is judged by its focus selectors',
    },
    {
      code: 'a:focus { outline: none; } b:focus { outline: none; }',
      description: 'two removals are both reported',
      warnings: [
        { message: messages.expected('a:focus') },
        { message: messages.expected('b:focus') },
      ],
    },
    {
      code: 'a:focus { outline: none; } a:focus-visible { outline-style: none; outline-width: 2px; }',
      description: 'a later rule that also removes the outline restores nothing',
      warnings: [
        { message: messages.expected('a:focus') },
        { message: messages.expected('a:focus-visible') },
      ],
    },
  ],
});

// Any other rule in the file that styles focus and draws something may be the
// indicator: for the same element through another selector, class, layer or
// nesting, or on a container or sibling. The rule cannot tell which, so it
// reports nothing. A missed failure is acceptable; a false error is not.
testRule({
  ruleName,
  config: [true],

  accept: [
    {
      code: 'a:focus { outline: none; } a:focus-visible { outline: 2px solid; }',
      description: 'a later focus-visible outline',
    },
    {
      code: 'a:focus { outline: none; } a:focus-visible { box-shadow: 0 0 0 2px blue; }',
      description: 'a later focus-visible box-shadow',
    },
    {
      code: '.btn:focus-visible { box-shadow: 0 0 0 3px blue; } .btn:focus { outline: none; }',
      description: 'an earlier box-shadow still shows',
    },
    {
      code: 'a:focus-visible { outline: 2px solid !important; } a:focus { outline: none; }',
      description: 'an earlier important outline still wins',
    },
    {
      code: 'a:focus { outline: none; &:focus-visible { outline: 2px solid; } }',
      description: 'a nested &:focus-visible rule',
    },
    {
      code: 'a:focus { outline: none; .icon { outline: 2px solid; } }',
      description: 'an indicator on a descendant while focused',
    },
    {
      code: '.a { &:focus { outline: none; } } .a:focus-visible { outline: 2px solid; }',
      description: 'removal and restore nested differently',
    },
    {
      code: 'a:focus, button:focus { outline: none; } a:focus-visible { outline: 2px solid; } button:focus-visible { outline: 2px solid; }',
      description: 'a restore split across rules',
    },
    {
      code: '*:focus { outline: none; } :focus-visible { outline: 2px solid; }',
      description: 'an implicit universal selector',
    },
    {
      code: 'a[href=\'x\']:focus { outline: none; } a[href="x"]:focus-visible { outline: 2px solid; }',
      description: 'different quoting',
    },
    {
      code: '@layer reset, theme; @layer theme { :focus-visible { outline: 2px solid; } } @layer reset { :focus { outline: none; } }',
      description: 'a later cascade layer wins whatever the source order',
    },
    {
      code: '.field:focus-within { box-shadow: 0 0 0 2px blue; } input:focus { outline: none; }',
      description: 'an indicator on the container',
    },
    {
      code: 'input:focus { outline: none; } label:has(input:focus-visible) { outline: 2px solid; }',
      description: 'an indicator on an ancestor through has()',
    },
    {
      code: '.focus\\:outline-hidden:focus { outline-style: none; } .focus\\:ring-2:focus { box-shadow: 0 0 0 2px blue; }',
      description: 'utility classes on the same element',
    },
    {
      code: 'a:focus { outline: none; } b:focus-visible { outline: 2px solid; }',
      description: 'deliberately missed: the rule cannot tell b from a',
    },
    {
      code: 'a:focus-visible { outline: 2px solid; } a:focus { outline: none; }',
      description: 'deliberately missed: a later removal that overrides the restore',
    },
    {
      code: '.foo1:focus { outline: none; } .foo2:focus { outline: 1px solid red; }',
      description: 'deliberately missed: another element styles focus',
    },
  ],
});

// A transparent ring is as invisible as a zero-width one.
// See finding audit-a2381323.
testRule({
  ruleName,
  config: [true],

  accept: [
    {
      code: '.a:focus { outline: 2px solid; outline-color: red; }',
      description: 'a real outline colour is a visible ring',
    },
  ],

  reject: [
    {
      code: '.a:focus { outline: 2px solid; outline-color: transparent; }',
      message: messages.expected('.a:focus'),
      description: 'a transparent outline colour hides the ring',
    },
  ],
});

// --fix reverts the suppressing declaration, restoring the UA focus ring.
testRule({
  ruleName,
  config: [true],
  fix: true,

  reject: [
    {
      code: '.a:focus { outline: none; }',
      fixed: '.a:focus { outline: revert; }',
      message: messages.expected('.a:focus'),
      description: 'outline: none becomes outline: revert',
    },
    {
      code: '.a:focus { outline-width: 0; }',
      fixed: '.a:focus { outline-width: revert; }',
      message: messages.expected('.a:focus'),
      description: 'only the longhand that suppressed the ring is reverted',
    },
    {
      code: '.a:focus { outline: 2px solid; outline-color: transparent; }',
      fixed: '.a:focus { outline: 2px solid; outline-color: revert; }',
      message: messages.expected('.a:focus'),
      description: 'the visible part of the outline is untouched',
    },
  ],
});

// Distinct longhands do not override one another, so more than one can
// suppress the ring at once. Reverting only the last left the ring gone while
// the next pass read the effective declaration as `revert` and reported clean.
testRule({
  ruleName,
  config: [true],
  fix: true,

  reject: [
    {
      code: '.a:focus { outline-style: none; outline-width: 0; }',
      fixed: '.a:focus { outline-style: revert; outline-width: revert; }',
      message: messages.expected('.a:focus'),
      description: 'every suppressing longhand is reverted, not just the last',
    },
    {
      code: '.a:focus { outline-style: none; outline-width: 0; outline-color: transparent; }',
      fixed: '.a:focus { outline-style: revert; outline-width: revert; outline-color: revert; }',
      message: messages.expected('.a:focus'),
      description: 'all three longhands are reverted together',
    },
  ],
});
