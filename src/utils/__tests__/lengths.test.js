import { toPx } from '../lengths.js';

it.each([
  ['24px', 24],
  ['10PX', 10],
  ['18pt', 24],
  ['14pt', 56 / 3],
  ['1.5rem', 24],
  ['1in', 96],
  ['0', 0],
  ['-9999px', -9999],
  ['2.54cm', 96],
])('toPx(%p) is %p', (text, px) => expect(toPx(text)).toBe(px));

it.each(['2em', '50%', '4vw', 'auto', 'calc(1px)', '', '5', '1.5rem'])(
  'toPx(%p) without rem is null',
  (text) => expect(toPx(text, { rem: false })).toBeNull()
);
