# no-image-replaced-heading

Disallows replacing heading text with a background image.

```css
h1 {
  text-indent: -9999px;
  background: url(title.png) no-repeat;
}
```

CSS image replacement moves a heading's text off screen and shows a picture of
the text instead. People who enlarge text, change its colours or its font
cannot do so to a picture. WCAG 1.4.5 asks for real text where the technology
can show it, with an exception for logos.

The rule reports a rule for a heading (`h1` to `h6`) that sets a background
image with `url()` and moves the text off screen with `text-indent`:

- an indent of -100px or more to the left, such as `-9999px` or `-999em` (`em`
  read at 16px);
- or `text-indent: 100%` with `white-space: nowrap` and `overflow: hidden` (or
  `overflow-x: hidden`).

## Options

### true

The following patterns are considered violations:

```css
h1 {
  text-indent: -9999px;
  background: url(title.png) no-repeat;
}
```

```css
.page h2 {
  text-indent: 100%;
  white-space: nowrap;
  overflow: hidden;
  background-image: url(title.svg);
}
```

The following patterns are _not_ considered violations:

```css
/* a logo is exempt from 1.4.5 */
h1.logo {
  text-indent: -9999px;
  background: url(logo.png);
}
```

```css
/* a gradient is not text */
h2 {
  text-indent: -9999px;
  background: linear-gradient(red, blue);
}
```

## What the rule skips

- Selectors that contain `logo` or `brand`, such as `.site-brand h1`.
- Elements other than headings, such as icon buttons, and pseudo-elements.
- Small indents, such as `-2em`, and backgrounds without `url()`.
- Print-only styles.

## WCAG Reference

[1.4.5 Images of Text (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/images-of-text)

A logo whose selector names neither `logo` nor `brand` is exempt but reported,
and a picture may not show text at all, so the WCAG configs report this rule
as a warning.

---

See all rules in the [main README](../../../README.md#rules).
