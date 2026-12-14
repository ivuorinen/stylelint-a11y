# no-orientation-lock

Disallows hiding or rotating the page in an orientation media query.

```css
@media (orientation: portrait) {
  body {
    display: none;
  }
}
```

WCAG 1.3.4 asks that content works in both portrait and landscape. People
with a device mounted in one position cannot turn it. Hiding the page in one
orientation (W3C failure F97), or turning it a quarter turn to force the other
(F100), locks them out.

The rule reports, in a media query that tests `orientation`, a rule for
`html`, `body` or `:root` that:

- hides the page with `display: none` or `visibility: hidden`;
- turns it 90 or 270 degrees with `transform: rotate()` or `rotateZ()`, or
  with the `rotate` property (`90deg`, `z 90deg` or `0 0 1 90deg`). The angle
  may be in `deg`, `grad`, `rad` or `turn`, and turns within half a degree of
  a quarter turn count.

## Options

### true

The following patterns are considered violations:

```css
@media (orientation: portrait) {
  body {
    display: none;
  }
}
```

```css
@media (orientation: landscape) {
  html {
    transform: rotate(-90deg);
  }
}
```

The following patterns are _not_ considered violations:

```css
/* a message shown in one orientation */
@media (orientation: portrait) {
  .warning {
    display: block;
  }
}
```

```css
/* a half turn does not change the orientation */
@media (orientation: landscape) {
  body {
    transform: rotate(180deg);
  }
}
```

## Known misses

- The same hiding or rotation applied to a wrapper element, such as
  `.app { display: none }`: the rule cannot tell a page wrapper from any other
  element.
- Print-only styles are skipped.

## WCAG Reference

[1.3.4 Orientation (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/orientation)

A lock is allowed when one orientation is essential, such as a piano app or a
bank cheque, so the WCAG configs report this rule as a warning.

---

See all rules in the [main README](../../../README.md#rules).
