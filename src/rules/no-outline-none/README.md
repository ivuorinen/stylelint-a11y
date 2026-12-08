# no-outline-none

Disallow outline clearing.

Why? [Because](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible)

**Sources:**

- [DON'T DO IT!](http://www.outlinenone.com/)
- [a11yproject](https://a11yproject.com/posts/never-remove-css-outlines/)
- [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/outline)

## Options

### true

The following pattern are considered violations:

```css
.foo:focus {
  outline: 0;
}
```

```css
.bar:focus {
  outline: none;
}
```

```css
.baz:focus-visible {
  outline: none;
  cursor: pointer;
}
```

```scss
.quux {
  .quuux:focus {
    outline: 0;
  }
}
```

```css
.qux:focus {
  outline: 0px;
}
```

```css
.corge:focus {
  outline-style: none;
}
```

```css
.grault:focus {
  outline-width: 0;
}
```

```css
.garply:focus-visible {
  outline: 2px solid;
}
.garply:focus {
  outline: none;
}
```

The following patterns are _not_ considered violations:

```css
.foo {
  outline: 0;
}
```

```scss
$primary-color: #333;
.bar:focus {
  outline: 1px solid $primary-color;
}
```

```css
.baz:focus {
  outline: 1px solid #333;
}
```

```css
.quux:focus {
  outline: 0;
  border: 1px solid #000;
}
```

```css
.qux:focus {
  outline: 0px;
  box-shadow: 0 0 0 2px blue;
}
```

```css
.quuz:focus {
  outline: none;
  background: yellow;
}
```

```css
.corge:focus {
  outline: none;
}
.corge:focus-visible {
  outline: 2px solid;
}
```

```css
.grault:focus:not(:focus-visible) {
  outline: none;
}
```

## What the rule reports

The WCAG configs report this rule as an error, so it reports a rule only when
the stylesheet shows that keyboard focus is left with no visible indicator. All
three of these must hold:

1. **Focus is on the styled element.** A selector in the rule has `:focus` or
   `:focus-visible` in its last compound (`a:focus`, `.nav a:focus-visible`,
   `&:focus`), and that compound has no `:not()` that excludes focus again.
2. **The outline is removed and nothing else changes.** The rule removes the
   outline through one of the properties below, and declares nothing else
   except properties that draw nothing: `cursor`, `transition` and its
   longhands, `will-change`, `pointer-events`, `user-select` and
   `outline-offset`, prefixed or not. Any other declaration counts as the focus
   indicator, whatever its value, because 2.4.7 asks only that focus be visible
   and the rule cannot see how the element looks unfocused. Custom properties
   count too, since a `var()` elsewhere can draw with them. A declaration under
   a nested `@media` covers only that condition, so it does not count for a
   removal outside it.
3. **Nothing in the same file brings an indicator back.** No later rule at the
   same level, or at the root, whose selectors cover the focus selectors with
   `:focus` read as `:focus-visible`, sets a visible outline or anything else
   that draws. A rule nested directly inside the removing rule as
   `&:focus-visible` counts too. When the removal is `!important`, a restored
   outline must be `!important` as well.

| Property        | Removing values                                 |
| --------------- | ----------------------------------------------- |
| `outline`       | `none`, or any zero-length part (`0`, `0px`, …) |
| `outline-style` | `none`                                          |
| `outline-width` | any zero length                                 |
| `outline-color` | `transparent`                                   |

Function notation is stripped before the value is inspected, so the bare
numbers in modern colour syntax are not mistaken for a zero outline width:
`outline: 2px solid rgb(0 0 0)` and `outline: 2px solid hsl(0 0% 0%)` are
visible focus rings and are accepted.

## What it does not judge

These can fail 2.4.7, but the stylesheet alone cannot prove it, so the rule
leaves them alone:

- `:focus-within` and `:has(:focus)`, which style a container. On a focusable
  element, `button:focus-within { outline: none }` also hides the element's own
  ring, but a class name cannot tell a button from a wrapper.
- `:focus` inside `:is()`, `:where()` or other functional pseudo-classes.
- Focus on an ancestor, as in `.menu:focus .icon`.
- A restore in another stylesheet. stylelint checks one file at a time.

Check these in the browser with the keyboard.

## Note

[Similar rule](https://github.com/stylelint/stylelint/blob/master/lib/rules/declaration-property-value-blacklist/README.md) is in [Stylelint](https://github.com/stylelint/stylelint), but it triggers another error message and does not check for `:focus` selector and `border` property.

```json
{
  "declaration-property-value-blacklist": {
    "outline": ["none", "0"]
  }
}
```

## Nesting

An at-rule nested inside a rule is its own declaration context and is checked
separately, so `.a:focus { @media screen { outline: none } }` is reported just
like the flat spelling. A nested `&:focus` rule is focus on the styled element;
a nested child rule such as `.btn:focus { .icon { outline: none } }` styles a
descendant and is not judged.

## Fixing

The `--fix` option sets the suppressing declaration to `revert`, restoring the
user-agent focus ring for exactly the property that hid it — `outline: none`
becomes `outline: revert`, `outline-color: transparent` becomes
`outline-color: revert`.

Reverting rather than deleting keeps the intent visible in the source, and the
rule has no basis to invent a replacement ring of its own design.

## WCAG Reference

[2.4.7 Focus Visible (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible)

---

See all rules in the [main README](../../../README.md#rules).
