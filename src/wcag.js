/**
 * The WCAG 2.2 success criteria, in specification order, with what a
 * stylesheet can show about each.
 *
 * Every criterion carries exactly one of:
 * - `css`: what in a stylesheet can fail it. Whether a rule checks that yet
 *   is not stored here; it follows from the rules that list the criterion
 *   (see `src/rules/index.js`).
 * - `notCheckable`: a key of `REASONS`, for criteria CSS cannot show.
 *
 * Titles are the official ones from https://www.w3.org/TR/WCAG22/.
 */

export const LEVELS = ['A', 'AA', 'AAA'];

export const REASONS = {
  media: 'Audio and video content is not expressed in CSS.',
  markup: 'Depends on HTML elements, attributes or text alternatives.',
  behaviour: 'Depends on scripting, timing or interaction handling.',
  content: 'Depends on wording, language or how pages are organised.',
  removed: 'Removed from WCAG 2.2.',
};

export const CRITERIA = [
  {
    id: '1.1.1',
    title: 'Non-text Content',
    level: 'A',
    css: 'generated `content` that is an icon glyph or image without alternative text',
  },
  {
    id: '1.2.1',
    title: 'Audio-only and Video-only (Prerecorded)',
    level: 'A',
    notCheckable: 'media',
  },
  { id: '1.2.2', title: 'Captions (Prerecorded)', level: 'A', notCheckable: 'media' },
  {
    id: '1.2.3',
    title: 'Audio Description or Media Alternative (Prerecorded)',
    level: 'A',
    notCheckable: 'media',
  },
  { id: '1.2.4', title: 'Captions (Live)', level: 'AA', notCheckable: 'media' },
  { id: '1.2.5', title: 'Audio Description (Prerecorded)', level: 'AA', notCheckable: 'media' },
  { id: '1.2.6', title: 'Sign Language (Prerecorded)', level: 'AAA', notCheckable: 'media' },
  {
    id: '1.2.7',
    title: 'Extended Audio Description (Prerecorded)',
    level: 'AAA',
    notCheckable: 'media',
  },
  { id: '1.2.8', title: 'Media Alternative (Prerecorded)', level: 'AAA', notCheckable: 'media' },
  { id: '1.2.9', title: 'Audio-only (Live)', level: 'AAA', notCheckable: 'media' },
  {
    id: '1.3.1',
    title: 'Info and Relationships',
    level: 'A',
    notCheckable: 'markup',
  },
  {
    id: '1.3.2',
    title: 'Meaningful Sequence',
    level: 'A',
    css: '`order` and `*-reverse` flex directions that reorder content',
  },
  { id: '1.3.3', title: 'Sensory Characteristics', level: 'A', notCheckable: 'content' },
  {
    id: '1.3.4',
    title: 'Orientation',
    level: 'AA',
    css: 'orientation media queries that hide or rotate the page',
  },
  { id: '1.3.5', title: 'Identify Input Purpose', level: 'AA', notCheckable: 'markup' },
  { id: '1.3.6', title: 'Identify Purpose', level: 'AAA', notCheckable: 'markup' },
  {
    id: '1.4.1',
    title: 'Use of Color',
    level: 'A',
    css: 'links whose underline is removed with no cue other than colour',
  },
  { id: '1.4.2', title: 'Audio Control', level: 'A', notCheckable: 'media' },
  {
    id: '1.4.3',
    title: 'Contrast (Minimum)',
    level: 'AA',
    css: 'literal `color` and `background-color` pairs in one rule: 3:1, or 4.5:1 when the rule sets a font size below large',
  },
  {
    id: '1.4.4',
    title: 'Resize Text',
    level: 'AA',
    css: 'font sizes written only in viewport units',
  },
  {
    id: '1.4.5',
    title: 'Images of Text',
    level: 'AA',
    css: 'CSS image replacement on headings (off-screen text with a background image)',
  },
  {
    id: '1.4.6',
    title: 'Contrast (Enhanced)',
    level: 'AAA',
    css: 'literal `color` and `background-color` pairs in one rule, at 7:1',
  },
  { id: '1.4.7', title: 'Low or No Background Audio', level: 'AAA', notCheckable: 'media' },
  {
    id: '1.4.8',
    title: 'Visual Presentation',
    level: 'AAA',
    css: 'justified text and line length; line spacing not yet',
  },
  {
    id: '1.4.9',
    title: 'Images of Text (No Exception)',
    level: 'AAA',
    css: 'CSS image replacement (off-screen text with a background image)',
  },
  {
    id: '1.4.10',
    title: 'Reflow',
    level: 'AA',
    css: 'fixed widths that force horizontal scrolling',
  },
  {
    id: '1.4.11',
    title: 'Non-text Contrast',
    level: 'AA',
    css: 'focus rings against the background colour their own rule sets',
  },
  {
    id: '1.4.12',
    title: 'Text Spacing',
    level: 'AA',
    css: 'fixed heights with `overflow: hidden` on text',
  },
  { id: '1.4.13', title: 'Content on Hover or Focus', level: 'AA', notCheckable: 'behaviour' },
  {
    id: '2.1.1',
    title: 'Keyboard',
    level: 'A',
    css: 'hover styles without a focus counterpart',
  },
  { id: '2.1.2', title: 'No Keyboard Trap', level: 'A', notCheckable: 'behaviour' },
  {
    id: '2.1.3',
    title: 'Keyboard (No Exception)',
    level: 'AAA',
    css: 'hover styles without a focus counterpart',
  },
  { id: '2.1.4', title: 'Character Key Shortcuts', level: 'A', notCheckable: 'behaviour' },
  { id: '2.2.1', title: 'Timing Adjustable', level: 'A', notCheckable: 'behaviour' },
  {
    id: '2.2.2',
    title: 'Pause, Stop, Hide',
    level: 'A',
    css: 'animations longer than 5 seconds; infinite iteration not yet',
  },
  { id: '2.2.3', title: 'No Timing', level: 'AAA', notCheckable: 'behaviour' },
  { id: '2.2.4', title: 'Interruptions', level: 'AAA', notCheckable: 'behaviour' },
  { id: '2.2.5', title: 'Re-authenticating', level: 'AAA', notCheckable: 'behaviour' },
  { id: '2.2.6', title: 'Timeouts', level: 'AAA', notCheckable: 'behaviour' },
  {
    id: '2.3.1',
    title: 'Three Flashes or Below Threshold',
    level: 'A',
    css: 'fast, endless animations of brightness or colour',
  },
  {
    id: '2.3.2',
    title: 'Three Flashes',
    level: 'AAA',
    css: 'fast, endless animations of brightness or colour',
  },
  {
    id: '2.3.3',
    title: 'Animation from Interactions',
    level: 'AAA',
    css: 'animations without a reduced-motion override',
  },
  { id: '2.4.1', title: 'Bypass Blocks', level: 'A', notCheckable: 'markup' },
  { id: '2.4.2', title: 'Page Titled', level: 'A', notCheckable: 'markup' },
  {
    id: '2.4.3',
    title: 'Focus Order',
    level: 'A',
    css: '`order` and `*-reverse` flex directions that reorder content',
  },
  { id: '2.4.4', title: 'Link Purpose (In Context)', level: 'A', notCheckable: 'markup' },
  { id: '2.4.5', title: 'Multiple Ways', level: 'AA', notCheckable: 'content' },
  { id: '2.4.6', title: 'Headings and Labels', level: 'AA', notCheckable: 'content' },
  {
    id: '2.4.7',
    title: 'Focus Visible',
    level: 'AA',
    css: 'focus outline removed without a replacement',
  },
  { id: '2.4.8', title: 'Location', level: 'AAA', notCheckable: 'content' },
  { id: '2.4.9', title: 'Link Purpose (Link Only)', level: 'AAA', notCheckable: 'markup' },
  { id: '2.4.10', title: 'Section Headings', level: 'AAA', notCheckable: 'content' },
  {
    id: '2.4.11',
    title: 'Focus Not Obscured (Minimum)',
    level: 'AA',
    css: 'fixed or sticky bars spanning the page without `scroll-padding`',
  },
  {
    id: '2.4.12',
    title: 'Focus Not Obscured (Enhanced)',
    level: 'AAA',
    css: 'sticky or fixed bars without `scroll-padding`',
  },
  {
    id: '2.4.13',
    title: 'Focus Appearance',
    level: 'AAA',
    css: 'focus outlines thinner than 2px',
  },
  { id: '2.5.1', title: 'Pointer Gestures', level: 'A', notCheckable: 'behaviour' },
  { id: '2.5.2', title: 'Pointer Cancellation', level: 'A', notCheckable: 'behaviour' },
  { id: '2.5.3', title: 'Label in Name', level: 'A', notCheckable: 'markup' },
  { id: '2.5.4', title: 'Motion Actuation', level: 'A', notCheckable: 'behaviour' },
  {
    id: '2.5.5',
    title: 'Target Size (Enhanced)',
    level: 'AAA',
    css: 'interactive selectors sized under 44px',
  },
  {
    id: '2.5.6',
    title: 'Concurrent Input Mechanisms',
    level: 'AAA',
    notCheckable: 'behaviour',
  },
  { id: '2.5.7', title: 'Dragging Movements', level: 'AA', notCheckable: 'behaviour' },
  {
    id: '2.5.8',
    title: 'Target Size (Minimum)',
    level: 'AA',
    css: 'interactive selectors sized under 24px',
  },
  { id: '3.1.1', title: 'Language of Page', level: 'A', notCheckable: 'markup' },
  { id: '3.1.2', title: 'Language of Parts', level: 'AA', notCheckable: 'markup' },
  { id: '3.1.3', title: 'Unusual Words', level: 'AAA', notCheckable: 'content' },
  { id: '3.1.4', title: 'Abbreviations', level: 'AAA', notCheckable: 'content' },
  { id: '3.1.5', title: 'Reading Level', level: 'AAA', notCheckable: 'content' },
  { id: '3.1.6', title: 'Pronunciation', level: 'AAA', notCheckable: 'content' },
  { id: '3.2.1', title: 'On Focus', level: 'A', notCheckable: 'behaviour' },
  { id: '3.2.2', title: 'On Input', level: 'A', notCheckable: 'behaviour' },
  { id: '3.2.3', title: 'Consistent Navigation', level: 'AA', notCheckable: 'content' },
  { id: '3.2.4', title: 'Consistent Identification', level: 'AA', notCheckable: 'content' },
  { id: '3.2.5', title: 'Change on Request', level: 'AAA', notCheckable: 'behaviour' },
  { id: '3.2.6', title: 'Consistent Help', level: 'A', notCheckable: 'content' },
  { id: '3.3.1', title: 'Error Identification', level: 'A', notCheckable: 'behaviour' },
  { id: '3.3.2', title: 'Labels or Instructions', level: 'A', notCheckable: 'markup' },
  { id: '3.3.3', title: 'Error Suggestion', level: 'AA', notCheckable: 'behaviour' },
  {
    id: '3.3.4',
    title: 'Error Prevention (Legal, Financial, Data)',
    level: 'AA',
    notCheckable: 'behaviour',
  },
  { id: '3.3.5', title: 'Help', level: 'AAA', notCheckable: 'content' },
  { id: '3.3.6', title: 'Error Prevention (All)', level: 'AAA', notCheckable: 'behaviour' },
  { id: '3.3.7', title: 'Redundant Entry', level: 'A', notCheckable: 'behaviour' },
  {
    id: '3.3.8',
    title: 'Accessible Authentication (Minimum)',
    level: 'AA',
    notCheckable: 'behaviour',
  },
  {
    id: '3.3.9',
    title: 'Accessible Authentication (Enhanced)',
    level: 'AAA',
    notCheckable: 'behaviour',
  },
  { id: '4.1.1', title: 'Parsing', level: 'removed', notCheckable: 'removed' },
  { id: '4.1.2', title: 'Name, Role, Value', level: 'A', notCheckable: 'markup' },
  { id: '4.1.3', title: 'Status Messages', level: 'AA', notCheckable: 'markup' },
];

export const CRITERIA_BY_ID = new Map(CRITERIA.map((criterion) => [criterion.id, criterion]));
