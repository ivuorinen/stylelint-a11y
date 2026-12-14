import { readFileSync } from 'node:fs';
import { renderCoverage, renderRules, updateReadme } from '../scripts/readme.mjs';
import { CRITERIA } from './wcag.js';

const README = new URL('../README.md', import.meta.url);

describe('generated README sections', () => {
  it('README sections are current', () => {
    const readme = readFileSync(README, 'utf8');
    const state = updateReadme(readme) === readme ? 'current' : 'README is stale: run npm run docs';
    expect(state).toBe('current');
  });

  it('rules table has one row per rule', () => {
    const rows = renderRules()
      .split('\n')
      .filter((line) => line.includes('](src/rules/'));
    expect(rows).toHaveLength(29);
  });

  it('rules table shows the classification', () => {
    const table = renderRules();
    expect(table).toContain(
      '| [no-outline-none](src/rules/no-outline-none/README.md) | 2.4.7 (AA) | AA, AAA | error | yes |'
    );
    expect(table).toContain('| 2.2.2 (A) | AA, AAA | warning | yes |');
  });

  it('coverage lists every criterion', () => {
    const lines = renderCoverage().split('\n');
    for (const { id } of CRITERIA) {
      expect(lines.some((line) => line.startsWith(`| ${id} |`))).toBe(true);
    }
  });

  it('coverage names the checking rule', () => {
    expect(renderCoverage()).toContain(
      '| 2.4.7 | Focus Visible | Checked | `a11y/no-outline-none` (error):'
    );
  });

  it('coverage summary counts', () => {
    const coverage = renderCoverage();
    expect(coverage).toContain(
      '- Level A: 7 checked, 0 not yet checked, 24 not checkable from CSS'
    );
    expect(coverage).toContain(
      '- Level AA: 10 checked, 0 not yet checked, 14 not checkable from CSS'
    );
    expect(coverage).toContain(
      '- Level AAA: 3 checked, 6 not yet checked, 22 not checkable from CSS'
    );
  });

  it('throws without markers', () => {
    expect(() => updateReadme('# x')).toThrow(/rules:start/);
  });
});
