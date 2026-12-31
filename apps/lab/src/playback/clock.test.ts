import { animate, type Design, restack } from 'fiddy';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { advanced, carriedOver, type ClockOptions, useClock } from './clock';

const still = { loop: 4, grownAt: 4, moving: false };
const moving = { loop: 10, grownAt: 4, moving: true };

const design: Design = {
  seed: 1,
  time: { grow: 2, loop: 10 },
  stages: restack([
    { id: 'seed', kind: 'seed', params: {}, input: { from: [] } },
    { id: 'a', kind: 'lsystem', params: { n: 1 }, input: { from: [] } },
    { id: 'wind', kind: 'wind', params: {}, input: { from: [] } },
  ]),
};
const animator = animate(design);

describe('advanced', () => {
  it('wraps at the end of the loop', () => {
    expect(advanced(3.5, 1, still, 0)).toBeCloseTo(0.5, 9);
    expect(advanced(9.5, 1, moving, 0)).toBeCloseTo(0.5, 9);
  });

  it('holds a still design past its loop, and never a moving one', () => {
    expect(advanced(3.5, 1, still, 2.5)).toBeCloseTo(4.5, 9);
    expect(advanced(6, 1, still, 2.5)).toBeCloseTo(0.5, 9);
    expect(advanced(9.5, 1, moving, 2.5)).toBeCloseTo(0.5, 9);
  });
});

describe('carriedOver', () => {
  it('keeps a playhead resting on the finished tree there', () => {
    expect(carriedOver(4, still, { ...still, loop: 6, grownAt: 6 })).toBe(6);
    expect(carriedOver(9, moving, still)).toBe(4);
  });

  it('leaves one elsewhere where it is, within the loop', () => {
    expect(carriedOver(3, still, { ...still, loop: 6, grownAt: 6 })).toBe(3);
    expect(carriedOver(3, still, { ...still, loop: 2, grownAt: 2 })).toBe(2);
  });
});

describe('useClock', () => {
  const first = (options: ClockOptions) => {
    let t = NaN;
    const Probe = () => ((t = useClock(animator, options).t), null);
    renderToStaticMarkup(createElement(Probe));
    return t;
  };

  it('starts from nothing when it plays, and on the finished tree when it does not', () => {
    expect(animator.loop).toBeGreaterThan(animator.grownAt);
    expect(first({ playing: true })).toBe(0);
    expect(first({ playing: false })).toBe(animator.grownAt);
  });
});
