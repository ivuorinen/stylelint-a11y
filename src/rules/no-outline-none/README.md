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
nav > a:focus {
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

```css
.garply:focus {
  outline: none;
}
.waldo:focus-visible {
  box-shadow: 0 0 0 2px blue;
}
```

```css
body.using-mouse :focus {
  outline: none;
}
```

## What the rule reports

The WCAG configs report this rule as an error, so it reports a rule only when
the stylesheet shows that keyboard focus is left with no visible indicator. All
three of these must hold:

1. **The rule styles the keyboard-focused element itself.** A selector, with
   CSS nesting resolved, has `:focus` or `:focus-visible` in its last compound
   (`a:focus`, `nav > a:focus-visible`, `.btn { &:focus {} }`), and nothing
   confines it to some other state (see below).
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
3. **No other rule in the file styles focus.** Any other rule whose selector,
   or an enclosing rule's, names `:focus`, `:focus-visible` or `:focus-within`
   and that sets a visible outline or anything else that draws may be the
   indicator: for the same element through another selector, class, layer or
   nesting, or on a container or a sibling. Matching selectors cannot prove
   which, so the rule reports nothing. This misses some real failures, such as
   a removal that comes after its own `:focus-visible` restore, and never
   reports correct CSS.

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
- `:focus` inside `:is()`, `:where()` or other functional pseudo-classes, and
  focus on an ancestor, as in `.menu:focus .icon`.
- A pseudo-element (`a:focus::after`, `::placeholder`), whose outline is not the
  element's focus ring.
- `:hover`, `:active` and `:disabled` with the focus: the ring is hidden only
  while a pointer acts, or the element cannot take focus. Also
  `[tabindex="-1"]`, which only scripts can focus, and removals inside a media
  query that matches print alone (`print`, `only print`, `print and (…)`). A
  list such as `print, screen` still applies on screens, so it is judged.
- Input-modality patterns: a `:not()` naming focus, a class, an attribute or an
  id (`:focus:not(:focus-visible)`, `:focus:not(.focus-visible)`), any other
  functional pseudo-class whose argument names more than element names
  (`:focus:where(:not(:focus-visible))`), and any ancestor beyond type and
  universal selectors (`body.using-mouse :focus`, `.nav a:focus`). Scripts set
  mouse-or-keyboard state that way, and a class name cannot tell such state
  from layout.
- A rule nested so deeply, in selector lists or repeated `&`, that its
  resolved selectors would exceed 100,000 characters, which would take too long
  to expand.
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
descendant and is not judged, and an enclosing rule's selector counts as an
ancestor: `.nav { a:focus { outline: none } }` is judged like `.nav a:focus`.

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
