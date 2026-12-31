import { animate, type Design, growSteps } from 'fiddy';
import { useMemo, useState } from 'react';
import type { RevealMode } from '@lab/tree/draw';
import { type ClockOptions, useClock } from './clock';
import { createHeldTree } from './shown';

/** `design` played: its timeline, the clock over it, each stage's result, and the tree as it stands now. */
export function usePlayback(design: Design, reveal: RevealMode, options: ClockOptions) {
  const animator = useMemo(() => animate(design), [design]);
  const steps = useMemo(() => growSteps(design), [design]);
  const clock = useClock(animator, options);
  const [heldTreeAt] = useState(createHeldTree);
  const tree = useMemo(() => heldTreeAt(animator, steps, clock.t, reveal), [heldTreeAt, animator, steps, clock.t, reveal]);
  return { animator, steps, clock, tree };
}
