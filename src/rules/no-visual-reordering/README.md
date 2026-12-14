# no-visual-reordering

Disallows `order` and reversed flex directions that show content out of source
order.

```css
.sidebar {
  order: -1;
}
```

Screen readers read, and the keyboard moves focus, in source order. `order`,
`row-reverse`, `column-reverse` and `wrap-reverse` change only the visual
order, so what people see and what they hear or tab through no longer match.
WCAG 1.3.2 asks that a meaningful reading order survives, and 2.4.3 that focus
moves in an order that keeps meaning.

## Options

### true

The following patterns are considered violations:

```css
.a {
  order: 2;
}
```

```css
.a {
  flex-direction: column-reverse;
}
```

```css
.a {
  flex-flow: row wrap-reverse;
}
```

The following patterns are _not_ considered violations:

```css
.a {
  order: 0;
}
```

```css
/* reading and focus follow the visual order */
.a {
  display: flex;
  flex-direction: row-reverse;
  reading-flow: flex-visual;
}
```

## What the rule reads

- `order` set to an integer other than 0. Values the rule cannot read, such
  as `var(--o)`, are skipped.
- A word ending in `-reverse` in `flex-direction` or `flex-flow`, and
  `wrap-reverse` in `flex-wrap` or `flex-flow`. A `flex-flow` that reverses
  both is reported once.
- Vendor-prefixed spellings, such as `-webkit-flex-direction`, as the standard
  property.

## What the rule skips

- **`reading-flow`.** A `reading-flow` other than `normal` makes reading and
  focus follow the visual order. It skips the reversed directions in the same
  rule. `order` sits on the items and `reading-flow` on their container, so
  any such `reading-flow` in the file skips every `order`.
- Print-only styles.
- Grid placement: placing grid items is how grid layouts are written, and CSS
  cannot compare it with the source order.

## WCAG Reference

- [1.3.2 Meaningful Sequence (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/meaningful-sequence)
- [2.4.3 Focus Order (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/focus-order)

A reordering harms only when the order carries meaning, such as steps or a
form, so the WCAG configs report this rule as a warning.

---

See all rules in the [main README](../../../README.md#rules).
