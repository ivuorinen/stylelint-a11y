# no-flashing-animation

Disallows endless animations that flash more than three times a second.

```css
@keyframes blink {
  from,
  to {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}

.alert {
  animation: blink 300ms infinite;
}
```

A flash is a change and its reversal. A normal animation cycle jumps back to
its start at its end, so each cycle is one flash: a cycle shorter than 1/3 of a
second flashes more than three times a second. With `alternate` or
`alternate-reverse` the reversal is the next cycle, so the limit is 1/6 of a
second.

The rule reports an animation when all of these hold:

- its iteration count is `infinite`;
- its duration is under the limit;
- its `@keyframes`, in the same file, change one of these enough to count as a
  flash:
  - `opacity`, or `brightness()` in `filter`, by at least 0.1;
  - `visibility`;
  - a colour property (`color`, `background`, `fill`, `stroke`, or any
    `*-color`) by at least 10% relative luminance, with the darker colour below
    0.8 (the WCAG definition of a flash).

The `animation` shorthand and the `animation-name`, `-duration`,
`-iteration-count`, `-direction` and `-play-state` longhands are read, vendor
prefixes included.

## Options

### true

The following patterns are considered violations:

```css
@keyframes strobe {
  from {
    background-color: #000;
  }
  to {
    background-color: #fff;
  }
}

.a {
  animation: 0.2s linear infinite strobe;
}
```

The following patterns are _not_ considered violations:

```css
/* one flash a second */
.a {
  animation: blink 1s infinite;
}
```

```css
/* three cycles, then it stops */
.a {
  animation: blink 100ms 3;
}
```

## What the rule skips

- Keyframes defined in another file.
- Paused animations.
- Rules that set both the `animation` shorthand and `animation-*` longhands:
  which one wins depends on their order and `!important`.
- Values the rule cannot read, such as `var()`, translucent colours and
  `color-mix()`.
- Print-only styles.

## Known misses

The thresholds never over-report, so some flashing animations pass:

- keyframes that flash twice or more within one cycle;
- symmetric `A–B–A` keyframes with `alternate`, which flash every cycle but are
  held to the 1/6 second limit.

## WCAG Reference

[2.3.1 Three Flashes or Below Threshold (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold)

Whether flashing fails this criterion also depends on the size of the flashing
area, which CSS does not show, so the WCAG configs report this rule as a
warning.

---

See all rules in the [main README](../../../README.md#rules).
