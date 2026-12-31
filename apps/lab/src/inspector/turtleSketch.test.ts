import { generationsOf, growSteps, lsystemParams, paramsOf, restack, type Stage } from 'fiddy';
import { describe, expect, it } from 'vitest';
import { turtleSketch } from './turtleSketch';

const branching = (thin: number): Stage => ({ id: 'a', kind: 'lsystem', params: { grammar: 'ω: F![+F!F]-F', n: 2, thin }, input: { from: [] } });

/** The girth of each segment the stage itself grows. */
function grownRadii(stage: Stage): number[] {
  const last = growSteps({ seed: 1, stages: restack([{ id: 'seed', kind: 'seed', params: {}, input: { from: [] } }, stage]) }).at(-1)!;
  if (!('raw' in last)) throw new Error('the stage did not grow');
  return last.raw.nodes.filter((n) => n.stage === stage.id).map((n) => n.radius);
}

describe('turtleSketch', () => {
  it.each([0.3, 0.7, 1])('thins a branch as its stage does, at %s', (thin) => {
    const stage = branching(thin);
    const { grammar, n, delta, cap, ...p } = lsystemParams(paramsOf(stage));
    const sketch = turtleSketch(generationsOf(grammar, n, cap).at(-1)!, delta, p.thin);
    expect(sketch.nodes.slice(1).map((node) => node.radius)).toEqual(grownRadii(stage));
  });
});
