import { type Animator, emptySkeleton, growSteps, type Moment, pose, type Skeleton, type StageResult, WorkBudgetError } from 'fiddy';
import type { RevealMode } from '@lab/tree/draw';

const lastGrown = (steps: readonly StageResult[]): Extract<StageResult, { raw: Skeleton }> | null => {
  for (let i = steps.length - 1; i >= 0; i--) {
    const s = steps[i]!;
    if ('raw' in s) return s;
  }
  return null;
};

/** The tree as playback shows it at `moment`: regrown when a param moves, else from `steps`, then
 *  aged to the moment. `skeleton` is null when a stage failed. A design over its work budget is not
 *  regrown, which would take seconds a frame to fail again. */
export function treeAt(animator: Animator, steps: readonly StageResult[], moment: Moment, reveal: RevealMode): { skeleton: Skeleton | null; failed: boolean } {
  const spent = steps.some((s) => 'error' in s && s.error instanceof WorkBudgetError);
  const shown = animator.moving && !spent ? growSteps(moment.design) : steps;
  const failed = shown.some((s) => 'error' in s);
  const grown = failed ? null : lastGrown(shown);
  const skeleton = grown ? pose(grown.raw, moment.design, moment.time, reveal === 'turtle' ? 'module' : 'born') : null;
  return { skeleton, failed };
}

export interface ShownTree {
  skeleton: Skeleton;
  /** The tree full grown, which a view fits to so growth happens in place. */
  finished: Skeleton;
  /** Whether a stage failed at this time, so `skeleton` is the last tree that grew. */
  failed: boolean;
}

/** Answers what playback shows at `t` seconds, and remembers the last tree that grew, to stand in while a
 *  stage fails, whether an edit broke it or a moving param did. */
export function createHeldTree() {
  let grown = emptySkeleton();
  return (animator: Animator, steps: readonly StageResult[], t: number, reveal: RevealMode): ShownTree => {
    const { skeleton, failed } = treeAt(animator, steps, animator.at(t), reveal);
    if (skeleton) grown = skeleton;
    return { skeleton: grown, finished: lastGrown(steps)?.skeleton ?? grown, failed };
  };
}
