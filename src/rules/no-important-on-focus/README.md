# no-important-on-focus

**Best practice.** Not a WCAG 2.2 requirement, so this rule is not part of the `wcag-aa` or `wcag-aaa` configs: `!important` on focus styles is not a WCAG failure condition.

Disallow `!important` on focus indicator properties
in `:focus` or `:focus-visible` rules.

Using `!important` on outline, border, or box-shadow
in focus rules can override user-agent or user
stylesheets that provide custom focus indicators
for assistive technology.

## Options

### true

The following patterns are considered violations:

```css
a:focus {
  outline: 3px solid blue !important;
}
```

```css
a:focus-visible {
  box-shadow: 0 0 3px blue !important;
}
```

The following patterns are _not_ considered violations:

```css
a:focus {
  outline: 3px solid blue;
}
```

```css
a:focus {
  color: red !important;
}
```

## Fixing

The `--fix` option removes the `!important` flag. The declaration itself stays
exactly as written — only its ability to out-rank a user stylesheet is
dropped. `!important` on any other property in the same rule is left alone.

## Related WCAG criteria

[2.4.7 Focus Visible (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible) requires a visible focus
indicator. Declaring that indicator with `!important` does not fail it.

---

See all rules in the [main README](../../../README.md#rules).
