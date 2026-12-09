# no-obsolete-attribute

**Best practice.** Not a WCAG 2.2 requirement, so this rule is not part of the `wcag-aa` or `wcag-aaa` configs: obsolete HTML is a matter of HTML conformance, not WCAG (4.1.1 Parsing is removed in WCAG 2.2).

Disallow obsolete attribute using.

**Sources:**

- [W3G Obsolete features](https://www.w3.org/TR/html5/obsolete.html#obsolete)
- [W3C Non-conforming features](https://w3c.github.io/html/obsolete.html#non-conforming-features)
- [W3G Features removed](https://www.w3.org/TR/html52/changes.html#features-removed)

## Options

### true

The following pattern are considered violations:

```css
body[link] {
  background-color: pink;
}
```

```css
a, img[datasrc] {
  color: pink;
}
```

```css
img[align], a[name] {
  color: pink;
}
```

## Not automatically fixable

Replacing an obsolete attribute means changing the markup, not the stylesheet.
Rewriting the selector alone would leave it matching nothing.

---

See all rules in the [main README](../../../README.md#rules).
