# no-clipped-text

Disallows fixed heights that clip text when users increase text spacing.

```css
.card-title {
  height: 40px;
  overflow: hidden;
  font-size: 16px;
}
```

WCAG 1.4.12 asks that no content is lost when users raise line height to 1.5,
paragraph spacing to 2 times the font size, letter spacing to 0.12 and word
spacing to 0.16 times the font size. Text in a box with a fixed height and
hidden overflow grows past the box and is cut off.

The rule reports a rule that sets all three of:

- a fixed `height` or `max-height` (or `block-size`, `max-block-size`): one
  length in a unit, such as `40px`, `3em` or `2rem`;
- vertical overflow `hidden` or `clip`, through `overflow`, `overflow-y` or
  `overflow-block`;
- a font property (`font`, `font-family`, `font-size`, `font-style`,
  `font-weight`, `line-height`, `letter-spacing` or `word-spacing`), the sign
  that the box holds text.

## Options

### true

The following patterns are considered violations:

```css
.a {
  height: 40px;
  overflow: hidden;
  font-size: 16px;
}
```

```css
.a {
  max-height: 3em;
  overflow: clip;
  line-height: 1.2;
}
```

The following patterns are _not_ considered violations:

```css
/* the height grows with the text */
.a {
  min-height: 40px;
  overflow: hidden;
  font-size: 16px;
}
```

```css
/* truncation is the design */
.a {
  height: 40px;
  overflow: hidden;
  font-size: 16px;
  text-overflow: ellipsis;
}
```

## What the rule skips

- Heights in `%`, keywords and functions such as `calc()`.
- Heights of 1px or less, and other visually hidden patterns: such text is not
  meant to be seen.
- Rules that truncate on purpose with `line-clamp`, `-webkit-line-clamp` or
  `text-overflow: ellipsis`: extra spacing hides no more than the design
  already does.
- Horizontal overflow only (`overflow-x: hidden`, `overflow: hidden auto`).
- Print-only styles.

## WCAG Reference

[1.4.12 Text Spacing (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing)

Whether text is cut off depends on how much text the HTML puts in the box, and a
box with room to spare passes. The WCAG configs therefore report this rule as a
warning.

---

See all rules in the [main README](../../../README.md#rules).
