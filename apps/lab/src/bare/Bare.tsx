import { useState } from 'react';
import { initialState } from '@lab/link';
import { usePlayback } from '@lab/playback/usePlayback';
import { TreeView } from '@lab/tree/TreeView';

/** Playback runs at this share of real time, so a tile's tree grows slowly enough to watch. */
const PACE = 0.35;
/** Seconds of the loop, at that pace, a still design's finished tree stands before it grows again. */
const HOLD = 2.5;

const ignore = () => {};

/** The chromeless view embeds use: the hash's tree, growing on a loop, or finished when `still`. */
export function Bare({ still }: { still: boolean }) {
  const [{ design }] = useState(initialState);
  const { tree } = usePlayback(design, 'grow', { playing: !still, pace: PACE, hold: HOLD });
  return <TreeView skeleton={tree.skeleton} fitTo={tree.finished} selected={null} hover={null} onHover={ignore} />;
}
