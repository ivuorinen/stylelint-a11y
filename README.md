# @ivuorinen/stylelint-a11y

[![NPM version](http://img.shields.io/npm/v/@ivuorinen/stylelint-a11y.svg)](https://www.npmjs.org/package/@ivuorinen/stylelint-a11y) [![npm](https://img.shields.io/npm/dt/@ivuorinen/stylelint-a11y.svg)](http://www.npmtrends.com/@ivuorinen/stylelint-a11y) [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://egghead.io/courses/how-to-contribute-to-an-open-source-project-on-github) [![tests](https://github.com/ivuorinen/stylelint-a11y/actions/workflows/tests.yml/badge.svg)](https://github.com/ivuorinen/stylelint-a11y/actions/workflows/tests.yml)

## Installation and usage

```bash
npm i -D stylelint @ivuorinen/stylelint-a11y
```

```bash
yarn add -D stylelint @ivuorinen/stylelint-a11y
```

Create the `.stylelintrc.json` config file (or open the existing one), add `@ivuorinen/stylelint-a11y` to the plugins array and the rules you need to the rules list. All rules from this plugin need to be namespaced with `a11y`.

```json
{
  "plugins": ["@ivuorinen/stylelint-a11y"],
  "rules": {
    "a11y/no-outline-none": true
  }
}
```

To turn on every WCAG 2.2 check at once, extend a config instead: see
[Configs](#configs).

Please refer to [stylelint docs][stylelint-guide] for the detailed info on using this linter.

## Rules

Each rule links to its documentation, with examples and options.

<!-- rules:start -->

| Rule | WCAG 2.2 | Configs | Severity in configs | Fixable |
| --- | --- | --- | --- | --- |
| [animation-duration-reasonable](src/rules/animation-duration-reasonable/README.md) | 2.2.2 (A) | AA, AAA | warning | yes |
| [content-property-no-static-value](src/rules/content-property-no-static-value/README.md) | — | best practice | — | no |
| [fixed-bar-has-scroll-padding](src/rules/fixed-bar-has-scroll-padding/README.md) | 2.4.11 (AA) | AA, AAA | warning | no |
| [focus-ring-contrast-is-sufficient](src/rules/focus-ring-contrast-is-sufficient/README.md) | 1.4.11 (AA) | AA, AAA | warning | no |
| [font-size-is-readable](src/rules/font-size-is-readable/README.md) | — | best practice | — | yes |
| [generated-content-has-alt-text](src/rules/generated-content-has-alt-text/README.md) | 1.1.1 (A) | AA, AAA | warning | no |
| [line-height-is-vertical-rhythmed](src/rules/line-height-is-vertical-rhythmed/README.md) | — | best practice | — | yes |
| [media-prefers-color-scheme](src/rules/media-prefers-color-scheme/README.md) | — | best practice | — | no |
| [media-prefers-contrast](src/rules/media-prefers-contrast/README.md) | — | best practice | — | no |
| [media-prefers-reduced-motion](src/rules/media-prefers-reduced-motion/README.md) | 2.3.3 (AAA) | AAA | warning | yes |
| [no-clipped-text](src/rules/no-clipped-text/README.md) | 1.4.12 (AA) | AA, AAA | warning | no |
| [no-color-only-links](src/rules/no-color-only-links/README.md) | 1.4.1 (A) | AA, AAA | warning | no |
| [no-display-none](src/rules/no-display-none/README.md) | — | best practice | — | no |
| [no-flashing-animation](src/rules/no-flashing-animation/README.md) | 2.3.1 (A) | AA, AAA | warning | no |
| [no-image-replaced-heading](src/rules/no-image-replaced-heading/README.md) | 1.4.5 (AA) | AA, AAA | warning | no |
| [no-important-on-focus](src/rules/no-important-on-focus/README.md) | — | best practice | — | yes |
| [no-obsolete-attribute](src/rules/no-obsolete-attribute/README.md) | — | best practice | — | no |
| [no-obsolete-element](src/rules/no-obsolete-element/README.md) | — | best practice | — | no |
| [no-orientation-lock](src/rules/no-orientation-lock/README.md) | 1.3.4 (AA) | AA, AAA | warning | no |
| [no-outline-none](src/rules/no-outline-none/README.md) | 2.4.7 (AA) | AA, AAA | error | yes |
| [no-spread-text](src/rules/no-spread-text/README.md) | 1.4.8 (AAA) | AAA | warning | yes |
| [no-text-align-justify](src/rules/no-text-align-justify/README.md) | 1.4.8 (AAA) | AAA | warning | yes |
| [no-viewport-font-size](src/rules/no-viewport-font-size/README.md) | 1.4.4 (AA) | AA, AAA | error | no |
| [no-visual-reordering](src/rules/no-visual-reordering/README.md) | 1.3.2 (A), 2.4.3 (A) | AA, AAA | warning | no |
| [no-wide-fixed-width](src/rules/no-wide-fixed-width/README.md) | 1.4.10 (AA) | AA, AAA | warning | no |
| [selector-pseudo-class-focus](src/rules/selector-pseudo-class-focus/README.md) | 2.1.1 (A), 2.1.3 (AAA) | AA, AAA | warning | yes |
| [target-size-is-sufficient](src/rules/target-size-is-sufficient/README.md) | 2.5.8 (AA) | AA, AAA | warning | no |
| [text-contrast-is-sufficient](src/rules/text-contrast-is-sufficient/README.md) | 1.4.3 (AA) | AA, AAA | error | no |
| [text-spacing-is-readable](src/rules/text-spacing-is-readable/README.md) | — | best practice | — | yes |

The WCAG configs apply fixes only for rules reported as errors. Warning rules fix when you enable them yourself.

<!-- rules:end -->

## Configs

Each config registers the plugin, so a config that extends one does not need
this package in `plugins`.

- `@ivuorinen/stylelint-a11y/wcag-aa`: the rules that check WCAG 2.2 Level A
  and AA success criteria.
- `@ivuorinen/stylelint-a11y/wcag-aaa`: everything in `wcag-aa`, plus the
  rules that check Level AAA criteria.
- `@ivuorinen/stylelint-a11y/recommended`: an alias of `wcag-aa`.

```json
{
  "extends": "@ivuorinen/stylelint-a11y/wcag-aa"
}
```

Rules outside both WCAG configs are best practices: enable them in `rules`
yourself.

### Errors and warnings

An error marks a pattern that fails the criterion in nearly every case; each
rule's README lists its known false positives. A warning is a likely failure
that a person has to confirm: a `:hover` style without a `:focus` counterpart,
for example, fails WCAG only when hovering reveals content or a function. The
configs never autofix warnings.

stylelint fails a run on errors only. To also fail a run that still has
warnings to review, pass `--max-warnings 0`:

```bash
npx stylelint "**/*.css" --max-warnings 0
```

### Changing a rule's options

A rule setting in your own config replaces the config's setting for that rule
as a whole. To change the options of a warning rule and keep it a warning that
is not autofixed, repeat `severity` and `disableFix`:

```json
{
  "extends": "@ivuorinen/stylelint-a11y/wcag-aa",
  "rules": {
    "a11y/animation-duration-reasonable": [
      true,
      { "maxDuration": "3s", "severity": "warning", "disableFix": true }
    ]
  }
}
```

## WCAG 2.2 coverage

These checks read stylesheets only. They cover the parts of WCAG 2.2 that CSS
can show; criteria marked "Not checkable from CSS" need testing of the HTML and
the running page. A clean run is not a WCAG conformance claim.

<!-- coverage:start -->

- Level A: 7 checked, 0 not yet checked, 24 not checkable from CSS
- Level AA: 10 checked, 0 not yet checked, 14 not checkable from CSS
- Level AAA: 3 checked, 6 not yet checked, 22 not checkable from CSS

### Level A

| SC | Title | Status | Details |
| --- | --- | --- | --- |
| 1.1.1 | Non-text Content | Checked | `a11y/generated-content-has-alt-text` (warning): generated `content` that is an icon glyph or image without alternative text |
| 1.2.1 | Audio-only and Video-only (Prerecorded) | Not checkable from CSS | Audio and video content is not expressed in CSS. |
| 1.2.2 | Captions (Prerecorded) | Not checkable from CSS | Audio and video content is not expressed in CSS. |
| 1.2.3 | Audio Description or Media Alternative (Prerecorded) | Not checkable from CSS | Audio and video content is not expressed in CSS. |
| 1.3.1 | Info and Relationships | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |
| 1.3.2 | Meaningful Sequence | Checked | `a11y/no-visual-reordering` (warning): `order` and `*-reverse` flex directions that reorder content |
| 1.3.3 | Sensory Characteristics | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 1.4.1 | Use of Color | Checked | `a11y/no-color-only-links` (warning): links whose underline is removed with no cue other than colour |
| 1.4.2 | Audio Control | Not checkable from CSS | Audio and video content is not expressed in CSS. |
| 2.1.1 | Keyboard | Checked | `a11y/selector-pseudo-class-focus` (warning): hover styles without a focus counterpart |
| 2.1.2 | No Keyboard Trap | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 2.1.4 | Character Key Shortcuts | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 2.2.1 | Timing Adjustable | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 2.2.2 | Pause, Stop, Hide | Checked | `a11y/animation-duration-reasonable` (warning): animations longer than 5 seconds; infinite iteration not yet |
| 2.3.1 | Three Flashes or Below Threshold | Checked | `a11y/no-flashing-animation` (warning): fast, endless animations of brightness or colour |
| 2.4.1 | Bypass Blocks | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |
| 2.4.2 | Page Titled | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |
| 2.4.3 | Focus Order | Checked | `a11y/no-visual-reordering` (warning): `order` and `*-reverse` flex directions that reorder content |
| 2.4.4 | Link Purpose (In Context) | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |
| 2.5.1 | Pointer Gestures | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 2.5.2 | Pointer Cancellation | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 2.5.3 | Label in Name | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |
| 2.5.4 | Motion Actuation | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 3.1.1 | Language of Page | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |
| 3.2.1 | On Focus | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 3.2.2 | On Input | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 3.2.6 | Consistent Help | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 3.3.1 | Error Identification | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 3.3.2 | Labels or Instructions | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |
| 3.3.7 | Redundant Entry | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 4.1.2 | Name, Role, Value | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |

### Level AA

| SC | Title | Status | Details |
| --- | --- | --- | --- |
| 1.2.4 | Captions (Live) | Not checkable from CSS | Audio and video content is not expressed in CSS. |
| 1.2.5 | Audio Description (Prerecorded) | Not checkable from CSS | Audio and video content is not expressed in CSS. |
| 1.3.4 | Orientation | Checked | `a11y/no-orientation-lock` (warning): orientation media queries that hide or rotate the page |
| 1.3.5 | Identify Input Purpose | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |
| 1.4.3 | Contrast (Minimum) | Checked | `a11y/text-contrast-is-sufficient` (error): literal `color` and `background-color` pairs in one rule: 3:1, or 4.5:1 when the rule sets a font size below large |
| 1.4.4 | Resize Text | Checked | `a11y/no-viewport-font-size` (error): font sizes written only in viewport units |
| 1.4.5 | Images of Text | Checked | `a11y/no-image-replaced-heading` (warning): CSS image replacement on headings (off-screen text with a background image) |
| 1.4.10 | Reflow | Checked | `a11y/no-wide-fixed-width` (warning): fixed widths that force horizontal scrolling |
| 1.4.11 | Non-text Contrast | Checked | `a11y/focus-ring-contrast-is-sufficient` (warning): focus rings against the background colour their own rule sets |
| 1.4.12 | Text Spacing | Checked | `a11y/no-clipped-text` (warning): fixed heights with `overflow: hidden` on text |
| 1.4.13 | Content on Hover or Focus | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 2.4.5 | Multiple Ways | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 2.4.6 | Headings and Labels | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 2.4.7 | Focus Visible | Checked | `a11y/no-outline-none` (error): focus outline removed without a replacement |
| 2.4.11 | Focus Not Obscured (Minimum) | Checked | `a11y/fixed-bar-has-scroll-padding` (warning): fixed or sticky bars spanning the page without `scroll-padding` |
| 2.5.7 | Dragging Movements | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 2.5.8 | Target Size (Minimum) | Checked | `a11y/target-size-is-sufficient` (warning): interactive selectors sized under 24px |
| 3.1.2 | Language of Parts | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |
| 3.2.3 | Consistent Navigation | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 3.2.4 | Consistent Identification | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 3.3.3 | Error Suggestion | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 3.3.4 | Error Prevention (Legal, Financial, Data) | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 3.3.8 | Accessible Authentication (Minimum) | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 4.1.3 | Status Messages | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |

### Level AAA

| SC | Title | Status | Details |
| --- | --- | --- | --- |
| 1.2.6 | Sign Language (Prerecorded) | Not checkable from CSS | Audio and video content is not expressed in CSS. |
| 1.2.7 | Extended Audio Description (Prerecorded) | Not checkable from CSS | Audio and video content is not expressed in CSS. |
| 1.2.8 | Media Alternative (Prerecorded) | Not checkable from CSS | Audio and video content is not expressed in CSS. |
| 1.2.9 | Audio-only (Live) | Not checkable from CSS | Audio and video content is not expressed in CSS. |
| 1.3.6 | Identify Purpose | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |
| 1.4.6 | Contrast (Enhanced) | Not yet checked | literal `color` and `background-color` pairs in one rule, at 7:1 |
| 1.4.7 | Low or No Background Audio | Not checkable from CSS | Audio and video content is not expressed in CSS. |
| 1.4.8 | Visual Presentation | Checked | `a11y/no-spread-text` (warning), `a11y/no-text-align-justify` (warning): justified text and line length; line spacing not yet |
| 1.4.9 | Images of Text (No Exception) | Not yet checked | CSS image replacement (off-screen text with a background image) |
| 2.1.3 | Keyboard (No Exception) | Checked | `a11y/selector-pseudo-class-focus` (warning): hover styles without a focus counterpart |
| 2.2.3 | No Timing | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 2.2.4 | Interruptions | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 2.2.5 | Re-authenticating | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 2.2.6 | Timeouts | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 2.3.2 | Three Flashes | Not yet checked | fast, endless animations of brightness or colour |
| 2.3.3 | Animation from Interactions | Checked | `a11y/media-prefers-reduced-motion` (warning): animations without a reduced-motion override |
| 2.4.8 | Location | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 2.4.9 | Link Purpose (Link Only) | Not checkable from CSS | Depends on HTML elements, attributes or text alternatives. |
| 2.4.10 | Section Headings | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 2.4.12 | Focus Not Obscured (Enhanced) | Not yet checked | sticky or fixed bars without `scroll-padding` |
| 2.4.13 | Focus Appearance | Not yet checked | focus outlines thinner than 2px |
| 2.5.5 | Target Size (Enhanced) | Not yet checked | interactive selectors sized under 44px |
| 2.5.6 | Concurrent Input Mechanisms | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 3.1.3 | Unusual Words | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 3.1.4 | Abbreviations | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 3.1.5 | Reading Level | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 3.1.6 | Pronunciation | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 3.2.5 | Change on Request | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 3.3.5 | Help | Not checkable from CSS | Depends on wording, language or how pages are organised. |
| 3.3.6 | Error Prevention (All) | Not checkable from CSS | Depends on scripting, timing or interaction handling. |
| 3.3.9 | Accessible Authentication (Enhanced) | Not checkable from CSS | Depends on scripting, timing or interaction handling. |

### Removed in WCAG 2.2

| SC | Title | Status | Details |
| --- | --- | --- | --- |
| 4.1.1 | Parsing | Not checkable from CSS | Removed from WCAG 2.2. |

<!-- coverage:end -->

## Help out

There work on the plugin's rules is still in progress, so if you feel like it, you're welcome to help out in any of these (the plugin follows stylelint guidelines so most part of this is based on its docs):

- Create, enhance, and debug rules (see stylelint's guide to "[Working on rules][stylelint-dev-rules]").
- Improve documentation.
- Chime in on any open issue or pull request.
- Open new issues about your ideas on new rules, or for how to improve the existing ones, and pull requests to show us how your idea works.
- Add new tests to absolutely anything.
- Work on improving performance of rules.
- Contribute to [stylelint](https://github.com/stylelint/stylelint)
- Spread the word.

We communicate via [issues][repo-issues] and [pull requests][repo-pr].

There is also [stackoverflow][so-stylelint], which would be the preferred QA forum.

[repo-issues]: https://github.com/ivuorinen/stylelint-a11y/issues
[repo-pr]: https://github.com/ivuorinen/stylelint-a11y/pulls
[stylelint-guide]: https://stylelint.io/user-guide/
[stylelint-dev-rules]: https://github.com/stylelint/stylelint/blob/master/docs/developer-guide/rules.md
[so-stylelint]: https://stackoverflow.com/questions/tagged/stylelint
