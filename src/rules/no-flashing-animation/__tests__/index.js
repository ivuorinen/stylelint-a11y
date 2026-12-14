import { messages, ruleName } from '../index.js';

const K = '@keyframes blink { from, to { opacity: 1 } 50% { opacity: 0 } }';

testRule({
  ruleName,
  config: [true],

  accept: [
    K + '.a { animation: blink 1s infinite; }',
    K + '.a { animation: blink 200ms infinite alternate; }',
    K + '.a { animation: blink 100ms 3; }',
    '.a { animation: elsewhere 100ms infinite; }',
    '@keyframes spin { to { transform: rotate(360deg); } } .a { animation: spin 100ms infinite; }',
    '@keyframes fade { from { opacity: 1; } to { opacity: 0.95; } } .a { animation: fade 100ms infinite; }',
    '@keyframes shade { from { color: #fff; } to { color: #eee; } } .a { animation: shade 100ms infinite; }',
    K + '.a { animation: blink 100ms infinite paused; }',
    K + '.a { animation: blink 100ms infinite; animation-delay: 1s; }',
    K + '@media print { .a { animation: blink 100ms infinite; } }',
    // values the rule cannot read are not changes
    '@keyframes o { from { opacity: 1px; } to { opacity: var(--o); } } .a { animation: o 100ms infinite; }',
    '@keyframes t { from { color: rgb(0 0 0 / 50%); } to { color: #fff; } } .a { animation: t 100ms infinite; }',
  ].map((code) => ({ code })),

  reject: [
    [K + '.a { animation: blink 300ms infinite; }', 'blink'],
    ['.a { animation: blink 300ms infinite; } ' + K, 'blink'], // keyframes after the rule
    [
      K +
        '.a { animation-name: blink; animation-duration: .1s; animation-iteration-count: infinite; animation-direction: alternate; }',
      'blink',
    ],
    [
      '@keyframes strobe { from { background-color: #000; } to { background-color: #fff; } } .a { animation: 0.2s linear infinite strobe; }',
      'strobe',
    ],
    [
      '@keyframes v { from { visibility: visible; } to { visibility: hidden; } } .a { animation: v 250ms steps(1) infinite; }',
      'v',
    ],
    [
      '@keyframes b { from { filter: brightness(1); } to { filter: brightness(3); } } .a { animation: b 100ms infinite; }',
      'b',
    ],
    [
      '@-webkit-keyframes blink { from { opacity: 1; } to { opacity: 0; } } .a { -webkit-animation: blink 100ms infinite; }',
      'blink',
    ], // Review Focus 2
    [
      '@keyframes p { from { opacity: 100%; } to { opacity: 0%; } } .a { animation: p 100ms infinite; }',
      'p',
    ],
    // the second time is the delay, not the duration
    [K + '@media screen { .a { animation: blink 100ms 1s infinite; } }', 'blink'],
  ].map(([code, name]) => ({ code, message: messages.expected('.a', name) })),
});

// config: [false] triggers the !actual guard
testRule({
  ruleName,
  config: [false],

  reject: [
    {
      code: K + '.a { animation: blink 100ms infinite; }',
      message:
        'Invalid option value "false" for rule "a11y/no-flashing-animation".' +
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
      code: K + '%placeholder { animation: blink 100ms infinite; }',
      description: 'skips SCSS placeholder selectors',
    },
  ],
});
