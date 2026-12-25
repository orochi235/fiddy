import { describe, expect, it } from 'vitest';
import { Budget, WORK_BUDGET, WorkBudgetError } from './budget.js';
import { type Design, restack, type Stage } from './design.js';
import { growSteps } from './grow.js';
import { ModuleCapError } from './lsystem/types.js';
import { PRESETS } from './presets.js';

const stage = (id: string, kind: string, params: Stage['params'] = {}): Stage => ({ id, kind, params, input: { from: [] } });
const design = (...stages: Stage[]): Design => ({ seed: 1, stages: restack([stage('seed', 'seed'), ...stages]) });
const FIG_1_24A = 'ω: F\np1: F → F[+F]F[-F]F';
const bush = (id: string, n: number, more: Stage['params'] = {}) => stage(id, 'lsystem', { grammar: FIG_1_24A, n, ...more });

const workOf = (d: Design): number => {
  const budget = new Budget(Infinity);
  growSteps(d, budget);
  return budget.spent;
};
/** What each stage came to: grown, unreached, or the name of its error. */
const outcomes = (d: Design, budget?: Budget) =>
  growSteps(d, budget).map((s) => ('error' in s ? s.error.name : 'unreached' in s ? 'unreached' : 'grown'));

describe('Budget', () => {
  it('throws once more than its limit is spent', () => {
    const b = new Budget(10);
    b.spend(4);
    b.spend(6);
    expect(b.spent).toBe(10);
    expect(() => b.spend(1)).toThrow(WorkBudgetError);
    expect(() => b.spend(1)).toThrow('growing this passes 10 steps of work');
  });
});

describe('growing on a budget', () => {
  it.each(PRESETS.map((p) => [p.name, p] as const))('%s takes less than a twentieth of it', (_name, preset) => {
    const work = workOf(preset.design());
    expect(work).toBeGreaterThan(0);
    expect(work).toBeLessThan(WORK_BUDGET / 20);
  });

  it('fails the stage that passes the budget, and leaves the ones before it as they were', () => {
    const d = design(bush('a', 3), bush('b', 3), bush('c', 1));
    const enough = workOf(design(bush('a', 3)));
    const steps = growSteps(d, new Budget(enough * 2));
    expect(steps.slice(0, 2)).toEqual(growSteps(d).slice(0, 2));
    expect('error' in steps[2]! && steps[2].error).toBeInstanceOf(WorkBudgetError);
    expect(steps[3]).toEqual({ stage: 'c', unreached: true });
  });

  it('counts every kind', () => {
    const base = workOf(design(bush('a', 2)));
    for (const kind of ['lsystem', 'weberpenn', 'colonize', 'light', 'wind']) {
      const d = design(bush('a', 2), stage('b', kind));
      expect(outcomes(d), kind).toEqual(['grown', 'grown', 'grown']);
      // Enough to reach the stage's own work, and a little of it.
      expect(outcomes(d, new Budget((base + workOf(d)) / 2)), kind).toEqual(['grown', 'grown', 'WorkBudgetError']);
    }
  });

  it('stops a large crown under a deep L-system, and one bush on another', () => {
    const crown = stage('b', 'colonize', { points: 20000, influence: 100, kill: 0.05, step: 0.05, iterations: 5000 });
    expect(outcomes(design(bush('a', 5), crown))).toEqual(['grown', 'grown', 'WorkBudgetError']);
    expect(outcomes(design(bush('a', 4), bush('b', 4), bush('c', 4)))).toEqual(['grown', 'grown', 'grown', 'WorkBudgetError']);
  }, 60_000);

  it('stops a context that scans a long string for every module', () => {
    const grammar = `#ignore: F\nω: A${'F'.repeat(50_000)}B\nA < F > B → F`;
    expect(outcomes(design(stage('a', 'lsystem', { grammar, n: 12 })))).toEqual(['grown', 'WorkBudgetError']);
  }, 60_000);

  it('keeps the module cap as its own error', () => {
    expect(outcomes(design(bush('a', 4, { cap: 1000 })))).toEqual(['grown', 'ModuleCapError']);
    const last = growSteps(design(bush('a', 4, { cap: 1000 }))).at(-1)!;
    expect('error' in last && last.error).toBeInstanceOf(ModuleCapError);
  });

  it('charges the same whether or not the string is remembered', () => {
    const d = design(bush('a', 3, { grammar: 'ω: F\nF → F[+F][-F]F' }));
    const first = workOf(d);
    expect(workOf(d)).toBe(first);
  });
});
