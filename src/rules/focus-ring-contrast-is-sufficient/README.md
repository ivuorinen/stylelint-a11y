# focus-ring-contrast-is-sufficient

Checks that a focus ring contrasts at least 3:1 with the background colour its
own rule sets.

```css
a:focus-visible {
  outline: 2px solid #ccc;
  background-color: #fff;
}
```

The rule judges rules whose selector certainly styles the focused element
(`:focus` or `:focus-visible` on the subject) and that set a solid
`background-color` (or a `background` shorthand holding only a colour). A ring
is:

- the outline, in the colour of `outline-color` or the colour in the `outline`
  shorthand;
- a `box-shadow` with no offset, no blur and a positive spread, such as
  `0 0 0 3px #ddd`, inset or not.

Contrast is computed with the WCAG formula, without rounding.

## Options

### true

The following patterns are considered violations:

```css
a:focus-visible {
  outline: 2px solid #ccc; /* 1.6:1 */
  background-color: #fff;
}
```

```css
button:focus {
  box-shadow: 0 0 0 3px #ddd; /* 1.35:1 */
  background: #fff;
}
```

The following patterns are _not_ considered violations:

```css
a:focus-visible {
  outline: 2px solid #000;
  background: #fff;
}
```

```css
/* a two-colour indicator (W3C technique C40): the dark ring contrasts */
a:focus {
  outline: 3px solid #f9f9f9;
  box-shadow: 0 0 0 6px #193146;
  background: #fff;
}
```

## What the rule skips

- Transparent and translucent rings. `outline: 2px solid transparent` is the
  technique that keeps a ring in forced-colours mode; removing the ring is
  [`no-outline-none`](../no-outline-none/README.md)'s job.
- Outlines without a colour, which are drawn in `currentColor`, and colours the
  rule cannot read literally (`var()`, `color-mix()`, …).
- Outlines with a positive or unknown `outline-offset`: the ring then no longer
  touches the background the rule compares it with.
- Shadows with an offset or blur, which are not rings.
- Multi-ring indicators where one ring reaches 3:1. The two colours together
  keep the indicator visible on any background (W3C technique C40).
- Rules without a solid background colour of their own, and print-only styles.

Form field borders are out of scope: the rule judges focus rings only.

## WCAG Reference

[1.4.11 Non-text Contrast (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast)

The inner edge of the ring touches the background the rule reads. Its outer
edge touches the parent's background, which CSS cannot see, and a ring that
contrasts with the parent may still pass. The WCAG configs therefore report
this rule as a warning.

---

See all rules in the [main README](../../../README.md#rules).
