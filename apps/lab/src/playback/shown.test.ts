import { animate, Budget, type Design, growSteps, type Motion, restack } from 'fiddy';
import { describe, expect, it, vi } from 'vitest';
import { createHeldTree, treeAt } from './shown';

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

describe('createHeldTree', () => {
  /** Two stages, the second rewriting itself past its cap for the middle of the loop. */
  const failsMidway = (): Design => {
    const n: Motion = { kind: 'keys', ease: 'linear', stops: [{ at: 0, value: 1 }, { at: 0.5, value: 12 }, { at: 1, value: 1 }] };
    return {
      seed: 1,
      time: { grow: 1, loop: 10 },
      stages: restack([
        { id: 'seed', kind: 'seed', params: {}, input: { from: [] } },
        { id: 'a', kind: 'lsystem', params: { n: 1, cap: 1000 }, motion: { n }, input: { from: [] } },
      ]),
    };
  };

  it('holds the last tree that grew while a moving param makes a stage fail', () => {
    const d = failsMidway();
    const [animator, steps, show] = [animate(d), growSteps(d), createHeldTree()];
    const before = show(animator, steps, 1, 'grow');
    expect(before.failed).toBe(false);
    expect(before.skeleton.nodes.length).toBeGreaterThan(1);
    expect(show(animator, steps, 5, 'grow')).toEqual({ ...before, failed: true });
    expect(show(animator, steps, 9.9, 'grow').failed).toBe(false);
  });

  it('holds it across an edit that breaks the design', () => {
    const d = design();
    const broken: Design = { ...d, stages: d.stages.map((s) => (s.id === 'a' ? { ...s, params: { grammar: 'F ->' } } : s)) };
    const show = createHeldTree();
    const { skeleton } = show(animate(d), growSteps(d), 6, 'grow');
    const after = show(animate(broken), growSteps(broken), 6, 'grow');
    expect(after.failed).toBe(true);
    expect(after.skeleton).toBe(skeleton);
  });

  it('shows an empty tree when none has grown', () => {
    const d: Design = { seed: 1, stages: [{ id: 'x', kind: 'nothing', params: {}, input: { from: [] } }] };
    const { skeleton, finished, failed } = createHeldTree()(animate(d), growSteps(d), 0, 'grow');
    expect([skeleton.nodes, finished.nodes, failed]).toEqual([[], [], true]);
  });
});
