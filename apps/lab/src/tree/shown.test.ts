import { animate, Budget, type Design, growSteps, restack } from 'fiddy';
import { describe, expect, it, vi } from 'vitest';
import { treeAt } from './shown';

const design = (): Design => ({
  seed: 1,
  stages: restack([
    { id: 'seed', kind: 'seed', params: {}, input: { from: [] } },
    { id: 'a', kind: 'lsystem', params: { n: 2 }, input: { from: [] } },
    { id: 'wind', kind: 'wind', params: {}, input: { from: [] } },
  ]),
});

describe('treeAt', () => {
  it('regrows a moving design at each moment', () => {
    const d = design();
    const animator = animate(d);
    const at = (t: number) => treeAt(animator, growSteps(d), animator.at(t), 'grow');
    expect(at(6).failed).toBe(false);
    expect(at(6).skeleton).not.toEqual(at(7).skeleton);
  });

  it('does not regrow one that ran out of budget', () => {
    const d = design();
    const animator = animate(d);
    const moment = animator.at(6);
    const stages = vi.spyOn(moment.design, 'stages', 'get');
    expect(treeAt(animator, growSteps(d, new Budget(1000)), moment, 'grow')).toEqual({ skeleton: null, failed: true });
    expect(stages).not.toHaveBeenCalled();
  });
});
