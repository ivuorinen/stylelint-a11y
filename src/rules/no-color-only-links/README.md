# no-color-only-links

Disallows removing the underline from links in text without another cue.

```css
p a {
  text-decoration: none;
}
```

A link in a paragraph that differs from the text around it only by colour is
invisible to people who cannot tell the colours apart. WCAG 1.4.1 asks that
colour is not the only visual means of conveying information. Links keep their
underline by default; removing it leaves colour as the only cue.

The rule reports a rule for a link inside a paragraph (`p a`, `p > a:link`)
that sets `text-decoration` or `text-decoration-line` to `none` and draws no
other cue in the same rule:

- an underline (`text-decoration` with `underline`);
- bold text (`font-weight` of `bold`, `bolder`, or 600 and heavier) or italic
  text (`font-style` of `italic` or `oblique`), which WCAG failure F73 names as
  cues that do not depend on colour;
- a bottom border (`border-bottom` or `border-block-end`, not `none` or `0`);
- a `box-shadow`;
- a `background-image`, or a `background` with `url()` or a gradient.

A link in a hover, focus or active rule is not judged.

## Options

### true

The following patterns are considered violations:

```css
p a {
  text-decoration: none;
}
```

```css
/* a colour change on hover is still colour */
p a {
  text-decoration: none;
}

p a:hover {
  color: red;
}
```

The following patterns are _not_ considered violations:

```css
p a {
  text-decoration: none;
  border-bottom: 1px solid;
}
```

```css
/* the underline comes back on hover and focus (W3C technique G183) */
p a {
  text-decoration: none;
}

p a:hover,
p a:focus {
  text-decoration: underline;
}
```

## What the rule skips

- **A cue on hover or focus.** When any rule in the file gives `a:hover`,
  `a:focus` or `a:focus-visible` one of the cues above, nothing in the file is
  reported. A nested `&:hover` inside a link's rule counts the same way:
  `p a { &:hover { text-decoration: underline } }`. W3C technique G183 passes a
  colour-only link whose colour contrasts 3:1 with the text around it and that
  shows a cue on hover and focus. The rule cannot check the contrast, so it
  takes the cue as the sign.
- Links outside a paragraph, such as `nav a` or a bare `a`: navigation and
  buttons are not links in running text.
- Pseudo-elements and print-only styles.

## Known false positives

- A hover or focus cue set in another file: the rule sees one file at a time.

## WCAG Reference

[1.4.1 Use of Color (Level A)](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color)

A link may differ from its text by more than colour in ways a stylesheet does
not show, such as its weight in the HTML, so the WCAG configs report this rule
as a warning.

---

See all rules in the [main README](../../../README.md#rules).
