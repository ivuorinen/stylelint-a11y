# no-wide-fixed-width

Disallows fixed widths wider than a 320px viewport.

```css
.sidebar {
  width: 400px;
}
```

WCAG 1.4.10 asks that content reflows into one column at a viewport 320 CSS px
wide (1280px zoomed to 400%) without scrolling in two directions. A box with a
fixed width over 320px forces horizontal scrolling there.

The rule reports:

- `min-width` (or `min-inline-size`) over 320px. `min-width` beats
  `max-width`, so nothing caps it.
- `width` (or `inline-size`) over 320px, unless the same rule caps it with a
  `max-width` that keeps it within the viewport: a percentage, a viewport unit,
  `rem`, a function using one of those (`min(100%, 500px)`), or 320px or less.

Widths in `px`, `pt`, `pc`, `in`, `cm`, `mm` and `Q` are read.

## Options

### true

The following patterns are considered violations:

```css
.a {
  width: 400px;
}
```

```css
.a {
  min-width: 400px;
  max-width: 100%;
}
```

The following patterns are _not_ considered violations:

```css
.a {
  width: 400px;
  max-width: 100%;
}
```

```css
@media (min-width: 600px) {
  .a {
    width: 800px;
  }
}
```

## Desktop-first overrides

A wide box that a media query narrows on small screens fits at 320px, so it is
not reported:

```css
/* not a violation */
.sidebar {
  width: 400px;
}

@media (max-width: 768px) {
  .sidebar {
    width: auto;
  }
}
```

A width is overridden when another rule in the same file, inside a media query
that can apply at 320px, targets at least every selector of the reported rule
and does one of these:

- sets the same property to a value that is not over 320px: a keyword, a
  percentage, a viewport unit, a function, `rem`, or 320px or less;
- caps a `width` with a `max-width`, as above;
- hides the element with `display: none`.

Source order and specificity are not compared: an override silences the report
wherever it sits in the file.

**Known miss:** an override in another file is not seen, and the width is
reported.

## What the rule skips

- Rules inside a `@media` query that cannot apply at a 320px viewport, such as
  `(min-width: 600px)` or `print`, and `@container` queries that need a
  container wider than 320px. Queries the rule cannot read, such as those with
  `not` or `or`, are skipped too. `@supports` and `@layer` do not change
  anything.
- Tables and their parts, and `img`, `video`, `canvas` and `svg`: WCAG exempts
  content that needs two dimensions.
- Widths in `rem`. A stylesheet the rule cannot see may set
  `html { font-size: 62.5% }`, which makes `40rem` 400px rather than 640px. In
  media queries `em` and `rem` are always 16px, so they are read there.
- Widths in `em`, `%`, viewport units and functions, which depend on context.

## WCAG Reference

[1.4.10 Reflow (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/reflow)

A wide box fails this criterion only when nothing else narrows it at 320px,
and the HTML may place it where its width does not matter. The WCAG configs
therefore report this rule as a warning.

---

See all rules in the [main README](../../../README.md#rules).
