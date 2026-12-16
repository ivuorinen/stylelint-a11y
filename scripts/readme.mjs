/**
 * Renders the README's rule table and WCAG 2.2 coverage table from the rule
 * registry and the criteria catalogue, so the documentation cannot drift from
 * what the configs do. `npm run docs` rewrites README.md; `src/readme.test.js`
 * fails when the file differs from what this script would write.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { inConfig, ruleSetting } from '../src/configs.js';
import rules from '../src/rules/index.js';
import { CRITERIA, CRITERIA_BY_ID, LEVELS, REASONS } from '../src/wcag.js';

const CONFIG_LEVELS = ['AA', 'AAA'];
const NONE = '—';
const SORTED = Object.entries(rules).sort(([a], [b]) => a.localeCompare(b));

/** The severity the WCAG configs report a rule's findings with. */
const severityOf = (entry) => ruleSetting(entry)[1]?.severity ?? 'error';

const table = (header, rows) =>
  [
    `| ${header.join(' | ')} |`,
    `| ${header.map(() => '---').join(' | ')} |`,
    ...rows.map((cells) => `| ${cells.join(' | ')} |`),
  ].join('\n');

export function renderRules() {
  const rows = SORTED.map(([name, entry]) => {
    const link = `[${name}](src/rules/${name}/README.md)`;
    const fixable = entry.fixable ? 'yes' : 'no';
    if (entry.criteria.length === 0) return [link, NONE, 'best practice', NONE, fixable];

    const criteria = entry.criteria.map((id) => `${id} (${CRITERIA_BY_ID.get(id).level})`);
    const configs = CONFIG_LEVELS.filter((level) => inConfig(entry, level));
    return [link, criteria.join(', '), configs.join(', '), severityOf(entry), fixable];
  });

  return [
    table(['Rule', 'WCAG 2.2', 'Configs', 'Severity in configs', 'Fixable'], rows),
    'The WCAG configs apply fixes only for rules reported as errors. Warning rules fix when you enable them yourself.',
  ].join('\n\n');
}

/** Status and details of one criterion. */
function describe(criterion) {
  const checkedBy = SORTED.filter(([, entry]) => entry.criteria.includes(criterion.id));
  if (checkedBy.length > 0) {
    const names = checkedBy.map(([name, entry]) => `\`a11y/${name}\` (${severityOf(entry)})`);
    return { status: 'Checked', details: `${names.join(', ')}: ${criterion.css}` };
  }
  if (criterion.css) return { status: 'Not yet checked', details: criterion.css };
  return { status: 'Not checkable from CSS', details: REASONS[criterion.notCheckable] };
}

export function renderCoverage() {
  const described = CRITERIA.map((criterion) => ({ ...criterion, ...describe(criterion) }));
  const count = (level, status) =>
    described.filter((c) => c.level === level && c.status === status).length;

  const summary = LEVELS.map(
    (level) =>
      `- Level ${level}: ${count(level, 'Checked')} checked, ` +
      `${count(level, 'Not yet checked')} not yet checked, ` +
      `${count(level, 'Not checkable from CSS')} not checkable from CSS`
  ).join('\n');

  const groups = [
    ...LEVELS.map((level) => [`Level ${level}`, level]),
    ['Removed in WCAG 2.2', 'removed'],
  ];
  const sections = groups.map(([heading, level]) => {
    const rows = described
      .filter((c) => c.level === level)
      .map((c) => [c.id, c.title, c.status, c.details]);
    return `### ${heading}\n\n${table(['SC', 'Title', 'Status', 'Details'], rows)}`;
  });

  return [summary, ...sections].join('\n\n');
}

function replaceBetween(text, name, content) {
  const start = `<!-- ${name}:start -->`;
  const end = `<!-- ${name}:end -->`;
  const from = text.indexOf(start);
  const to = text.indexOf(end);
  if (from === -1 || to < from) throw new Error(`README needs ${start} followed by ${end}`);
  return `${text.slice(0, from + start.length)}\n\n${content}\n\n${text.slice(to)}`;
}

export function updateReadme(text) {
  return replaceBetween(replaceBetween(text, 'rules', renderRules()), 'coverage', renderCoverage());
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = new URL('../README.md', import.meta.url);
  writeFileSync(path, updateReadme(readFileSync(path, 'utf8')));
}
