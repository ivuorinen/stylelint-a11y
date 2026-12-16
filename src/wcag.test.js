import { CRITERIA, CRITERIA_BY_ID, REASONS } from './wcag.js';

const count = (level) => CRITERIA.filter((c) => c.level === level).length;

describe('WCAG 2.2 criteria catalogue', () => {
  it('lists every WCAG 2.2 criterion once', () => {
    expect(CRITERIA).toHaveLength(87);
    expect(new Set(CRITERIA.map((c) => c.id)).size).toBe(87);
  });

  it('counts 31 A, 24 AA, 31 AAA and one removed', () => {
    expect([count('A'), count('AA'), count('AAA'), count('removed')]).toEqual([31, 24, 31, 1]);
  });

  it('gives each criterion exactly one of css or notCheckable', () => {
    for (const c of CRITERIA) expect(Boolean(c.css) !== Boolean(c.notCheckable)).toBe(true);
  });

  it('resolves every reason key to a sentence', () => {
    for (const c of CRITERIA.filter((x) => x.notCheckable)) {
      expect(REASONS[c.notCheckable]).toMatch(/\.$/);
    }
  });

  it('marks 4.1.1 as removed', () => {
    expect(CRITERIA_BY_ID.get('4.1.1')).toMatchObject({
      level: 'removed',
      notCheckable: 'removed',
    });
  });

  it('records the design classification', () => {
    expect(CRITERIA_BY_ID.get('2.4.7')).toMatchObject({ title: 'Focus Visible', level: 'AA' });
    expect(CRITERIA_BY_ID.get('1.4.3').css).toBeTruthy();
    expect(CRITERIA_BY_ID.get('1.4.13').notCheckable).toBe('behaviour');
    expect(CRITERIA_BY_ID.get('2.5.8')).toMatchObject({
      title: 'Target Size (Minimum)',
      level: 'AA',
    });
  });
});
