import { animate, emptySkeleton, growSteps } from 'fiddy';
import { useMemo, useState } from 'react';
import { initialState } from '@lab/link';
import { useClock } from '@lab/playback/clock';
import { lastGrown, treeAt } from '@lab/playback/shown';
import { TreeView } from '@lab/tree/TreeView';

/** Playback runs at this share of real time, so a tile's tree grows slowly enough to watch. */
const PACE = 0.35;
/** Seconds of the loop, at that pace, a still design's finished tree stands before it grows again. */
const HOLD = 2.5;

const ignore = () => {};

/** The chromeless view embeds use: the hash's tree, growing on a loop, or finished when `still`. */
export function Bare({ still }: { still: boolean }) {
  const [{ design }] = useState(initialState);
  const animator = useMemo(() => animate(design), [design]);
  const steps = useMemo(() => growSteps(design), [design]);
  const { t } = useClock(animator, { playing: !still, pace: PACE, hold: HOLD });
  const moment = useMemo(() => animator.at(t), [animator, t]);
  const { skeleton } = useMemo(() => treeAt(animator, steps, moment, 'grow'), [animator, steps, moment]);
  const finished = lastGrown(steps)?.skeleton ?? emptySkeleton();
  return <TreeView skeleton={skeleton ?? emptySkeleton()} fitTo={finished} selected={null} hover={null} onHover={ignore} />;
}
