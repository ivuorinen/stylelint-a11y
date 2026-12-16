# text-contrast-is-sufficient

Checks the contrast between a rule's text colour and its solid background colour.

```css
.notice {
  color: #ccc;
  background-color: #fff;
}
```

The rule reads `color` and a background colour set in the same rule
(`background-color`, or a `background` shorthand that holds only a colour) and
computes their contrast with the WCAG formula, without rounding: a pair at
4.49:1 fails 4.5:1.

- Below 3:1 is reported at any text size.
- Below 4.5:1 is reported when the same rule sets a font size below large text:
  under 24px (18pt), or under 18.67px (14pt) when the text is bold (`bold`,
  `bolder`, or a weight of 700 or more).

Translucent text is blended over the background first.

## Options

### true

The following patterns are considered violations:

```css
.a {
  color: #ccc; /* 1.6:1 */
  background-color: #fff;
}
```

```css
.a {
  color: #777; /* 4.47:1 */
  background: #fff;
  font-size: 16px;
}
```

The following patterns are _not_ considered violations:

```css
.a {
  color: #767676; /* 4.54:1 */
  background-color: #fff;
  font-size: 16px;
}
```

```css
/* 4.47:1 is enough for large text */
.a {
  color: #777;
  background: #fff;
  font-size: 24px;
}
```

## What the rule skips

The rule judges only what one rule shows, and skips what it cannot know:

- colours it cannot read literally: `var()`, `currentColor`, `color()`,
  `color-mix()`, relative colour syntax;
- backgrounds with an image or gradient, and translucent backgrounds, where
  what shows through is unknown;
- rules that change what renders: `opacity`, `filter`, `mix-blend-mode`,
  `text-shadow`, `background-clip: text`, `-webkit-text-fill-color` and
  `-webkit-text-stroke`;
- disabled states, which WCAG exempts: `:disabled`, `[disabled]`,
  `[aria-disabled]`, and class names containing `disabled` or `inactive`, in
  the rule's own selector or in a rule it is nested in
  (`fieldset[disabled] { & label { … } }`);
- `color: transparent` and visually hidden text (`clip: rect(0 0 0 0)`,
  `clip-path: inset(50%)`, or a 1px box);
- print-only styles;
- font sizes in `em`, `%` and other relative units: without a size it can
  read, the rule applies 3:1, which any text size must meet.

## Known false positives

- **Logos and decorative text.** WCAG exempts text that is part of a logo or
  purely decorative. CSS cannot tell either apart from other text; disable the
  rule for such selectors.
- **A root font size above 16px.** `rem` sizes are read at 16px. With a larger
  root font size, `1.25rem` may be large text that the rule holds to 4.5:1.

## WCAG Reference

[1.4.3 Contrast (Minimum) (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum)

Every finding is a failure of this criterion for the text the rule styles, so
the WCAG configs report it as an error.

---

See all rules in the [main README](../../../README.md#rules).
