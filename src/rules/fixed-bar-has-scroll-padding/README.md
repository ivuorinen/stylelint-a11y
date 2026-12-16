# fixed-bar-has-scroll-padding

Requires `scroll-padding` in a stylesheet that pins a bar across the top or
bottom of the page.

```css
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
}
```

When keyboard focus moves to an element, the browser scrolls it into view. A
fixed or sticky header or cookie banner can then cover the focused element.
WCAG 2.4.11 asks that a focused element is not hidden entirely by content the
author placed over it. `scroll-padding` on the scroll container, usually
`html`, makes the browser scroll focused elements clear of the bar (W3C
technique C43).

The rule reports a `position: fixed` or `position: sticky` rule pinned to the
top or the bottom edge, but not both, that spans the page: pinned to the left
and right edges as well, or given a width of `100%` or `100vw`. An edge is
pinned when its offset is 0, through `top`, `bottom`, `left`, `right`, `inset`
or the logical `inset-*` properties. Any `scroll-padding` property in the same
file silences the rule.

## Options

### true

The following patterns are considered violations:

```css
.cookie {
  position: fixed;
  bottom: 0;
  width: 100%;
}
```

The following patterns are _not_ considered violations:

```css
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
}

html {
  scroll-padding-top: 4rem;
}
```

```css
/* pinned to both edges: an overlay, not a bar */
.overlay {
  position: fixed;
  inset: 0;
}
```

```css
/* as tall as the viewport: also an overlay */
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
}
```

## What the rule skips

- Rules that set `display: none` or `visibility: hidden`.
- Table parts, such as `thead th`: a sticky table header scrolls with its
  table.
- Boxes offset from the edge, such as `top: 1rem`, and boxes that do not span
  the page, such as a floating button.
- Print-only styles.

## Known misses

- A sticky header that keeps its default full width: `position: sticky` with
  `top: 0` and no width or side offsets is not reported, because the rule
  cannot tell it from a sticky sidebar.

## Known false positives

- `scroll-padding` set in another file: the rule sees one file at a time.

## WCAG Reference

[2.4.11 Focus Not Obscured (Minimum) (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum)

Whether the bar covers a focused element depends on its height and on the page
under it, so the WCAG configs report this rule as a warning.

---

See all rules in the [main README](../../../README.md#rules).
