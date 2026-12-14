# no-viewport-font-size

Disallows font sizes written only in viewport units.

```css
.hero {
  font-size: 4vw;
}
```

Browser zoom enlarges lengths in `px`, `rem` and `em`, but not lengths in
viewport units: the viewport does not change size when the page is zoomed. Text
sized only in viewport units therefore cannot be resized to 200% (W3C failure
F94).

The rule reads `font-size` and the size in the `font` shorthand, including
inside `calc()`, `min()`, `max()` and `clamp()`. The viewport units are `vw`,
`vh`, `vi`, `vb`, `vmin`, `vmax` and their `s`, `l` and `d` forms (`svh`,
`dvw`, …).

## Options

### true

The following patterns are considered violations:

```css
.a {
  font-size: 4vw;
}
```

```css
.a {
  font-size: clamp(2vw, 3vw, 4vh);
}
```

```css
.a {
  font: bold 3vw/1.2 serif;
}
```

The following patterns are _not_ considered violations:

```css
.a {
  font-size: clamp(1rem, 2vw, 3rem);
}
```

```css
.a {
  font-size: calc(1rem + 1vw);
}
```

## What the rule skips

- Sizes that mix in any other length, a percentage or a keyword, such as
  `clamp(1rem, 2vw, 3rem)` or `max(2vw, 16px)`. The other length grows with
  zoom, so such text fails only at some viewport widths, which the rule cannot
  judge.
- Container query units (`cqw`, `cqi`, …). A container may be sized in `rem`
  or `px`, so its text can still grow with zoom.
- Values containing `var()`, `env()` or `attr()`.
- Print-only styles.

## WCAG Reference

[1.4.4 Resize Text (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/resize-text)

Every finding is a failure of this criterion (W3C failure F94), so the WCAG
configs report it as an error.

---

See all rules in the [main README](../../../README.md#rules).
