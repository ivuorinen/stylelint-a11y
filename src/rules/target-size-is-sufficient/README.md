# target-size-is-sufficient

Disallows buttons, form controls and block links smaller than 24 by 24 CSS
pixels.

```css
button.icon {
  width: 16px;
  height: 16px;
}
```

WCAG 2.5.8 asks that pointer targets are at least 24 by 24 CSS pixels, so
people with limited dexterity can hit them. The rule reads the size a rule
gives a target, adds its padding, and reports when both the width and the
height are under 24px.

The rule judges selectors whose subject is:

- a `button`, `input` or `select`, or `[role="button"]`;
- an `a` given a box by a `display` other than `inline`, `contents` or `none`
  in the same rule: width and height do nothing on an inline link, and links
  in running text are exempt from 2.5.8.

## Options

### true

The following patterns are considered violations:

```css
button {
  width: 16px;
  height: 16px;
}
```

```css
/* 16px plus 2px of padding on each side is 20px */
a.icon {
  display: inline-block;
  width: 16px;
  height: 16px;
  padding: 2px;
}
```

The following patterns are _not_ considered violations:

```css
button {
  width: 16px;
  height: 16px;
  padding: 4px;
}
```

```css
button {
  width: 16px;
  height: 16px;
  min-width: 24px;
}
```

## How the size is read

- The width is `width` or `inline-size`, the height `height` or `block-size`.
  Both must be lengths the rule can resolve: `px`, `rem` (at 16px), and the
  absolute units. A size in `em`, `%` or a function is skipped.
- Padding on each side is added, unless `box-sizing: border-box` already
  counts it inside the width and height.
- A `min-width` or `min-height` (or `min-inline-size`, `min-block-size`) of
  24px or more passes the target.

## What the rule skips

- Rules that set `display: none`.
- Hidden controls: visually hidden (1px or less, or clipped), `opacity: 0`,
  `visibility: hidden`, and `input[type="hidden"]`. Custom checkboxes and
  switches hide the native input this way, and their visible label is the
  target.
- Rules that draw a border without `box-sizing: border-box`: the border adds
  to the target, and the rule does not add it up.
- Pseudo-elements such as `a::before`.
- Print-only styles.

## Known false positives

- **Spacing.** 2.5.8 passes a small target when a 24px circle centred on it
  does not overlap another target. The spacing depends on the page around it,
  which a stylesheet does not show.
- **A root font size above 16px.** The rule reads `rem` at 16px, so a larger
  root size makes `rem` targets bigger than the rule counts.
- **Text inputs.** Browsers add their own padding and border to text inputs,
  which the rule does not count.

## WCAG Reference

[2.5.8 Target Size (Minimum) (Level AA)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)

The WCAG configs report this rule as a warning, because spacing around a small
target can make it pass.

---

See all rules in the [main README](../../../README.md#rules).
