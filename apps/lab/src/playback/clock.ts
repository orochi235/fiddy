import type { Animator } from 'fiddy';
import { useEffect, useRef, useState } from 'react';

export interface ClockOptions {
  /** Whether it starts out running, from nothing; one that does not rests on the finished tree. */
  playing: boolean;
  /** Seconds of the loop that pass per second of real time. */
  pace?: number;
  /** Seconds of the loop a still design's finished tree stands before it grows again. */
  hold?: number;
}

export interface Clock {
  /** Where the playhead stands, in seconds into the loop. */
  t: number;
  playing: boolean;
  setPlaying: (playing: boolean) => void;
  /** Stops, and moves the playhead to `t`. */
  seek: (t: number) => void;
}

type Loop = Pick<Animator, 'loop' | 'moving' | 'grownAt'>;

/** The playhead `seconds` of the loop after `t`, wrapped. It passes the loop's end while a still design holds. */
export const advanced = (t: number, seconds: number, { loop, moving }: Loop, hold: number): number => (t + seconds) % (moving ? loop : loop + hold);

/** Where a stopped playhead goes when an edit turns `before` into `after`: one resting on the finished tree
 *  stays on it, and any other stays put, within the loop. */
export const carriedOver = (t: number, before: Loop, after: Loop): number => (t >= before.grownAt - 1e-6 ? after.grownAt : Math.min(t, after.loop));

/** The playhead over `animator`'s loop, moved by real time while it plays. */
export function useClock(animator: Animator, { playing: autoplay, pace = 1, hold = 0 }: ClockOptions): Clock {
  const [playing, setPlaying] = useState(autoplay);
  const [t, setT] = useState(() => (autoplay ? 0 : animator.grownAt));

  const previous = useRef(animator);
  useEffect(() => {
    const before = previous.current;
    previous.current = animator;
    if (!playing) setT((v) => carriedOver(v, before, animator));
  }, [animator]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      const seconds = ((now - last) / 1000) * pace;
      last = now;
      setT((v) => advanced(v, seconds, animator, hold));
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, animator, pace, hold]);

  const seek = (to: number) => {
    setPlaying(false);
    setT(to);
  };
  return { t: Math.min(t, animator.loop), playing, setPlaying, seek };
}
