# generated-content-has-alt-text

Requires alternative text for icon glyphs and images in generated `content`.

```css
.icon-user::before {
  content: '\f007';
}
```

Icon fonts place their glyphs in the Unicode Private Use Area. A screen reader
announces such a glyph as nothing, or as a meaningless code point. An image in
`content` has no text at all. WCAG 1.1.1 asks that non-text content that
carries meaning has a text alternative.

CSS gives generated content alternative text after a `/`:

```css
.icon-user::before {
  content: '\f007' / 'User';
}
```

An empty alternative, `/ ''`, marks the content as decorative, so screen
readers skip it.

The rule reports a `content` value without a `/` that holds:

- a string with a Private Use Area character (U+E000 to U+F8FF, U+F0000 to
  U+FFFFD, or U+100000 to U+10FFFD), written as the character or as a CSS
  escape such as `\f007`;
- an image: `url()`, `image()` or `image-set()`, prefixed or not.

## Options

### true

The following patterns are considered violations:

```css
.icon::before {
  content: '\e900';
}
```

```css
.logo::before {
  content: url(logo.svg);
}
```

The following patterns are _not_ considered violations:

```css
/* decorative */
.icon::before {
  content: '\f007' / '';
}
```

```css
/* plain text is read aloud */
.next::after {
  content: '→';
}
```

```css
/* a fallback for browsers without alternative text: the last value wins */
.icon::before {
  content: '\f007';
  content: '\f007' / 'User';
}
```

## What the rule skips

- Gradients, which are decoration.
- `none`, `attr()`, counters and plain text.
- Print-only styles.

## Related rules

`a11y/content-property-no-static-value` is a best-practice rule that reports
any text in `content`. It reports icon glyphs too, with or without alternative
text, and is not part of the WCAG configs. This rule reports only what WCAG
1.1.1 asks for.

## WCAG Reference

[1.1.1 Non-text Content (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content)

A glyph from an icon font is not always an icon, and an image may be
decorative, so the WCAG configs report this rule as a warning.

---

See all rules in the [main README](../../../README.md#rules).
