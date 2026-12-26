import { describe, expect, it } from 'vitest';
import type { Stage } from '../design.js';
import { newMotion } from '../motion.js';
import { KINDS, paramsInUse } from './index.js';

const stage = (kind: string, params: Stage['params'] = {}, motion?: Stage['motion']): Stage => ({
  id: 's',
  kind,
  params,
  ...(motion ? { motion } : {}),
  input: { from: [] },
});
const keys = (s: Stage) => paramsInUse(s).map((p) => p.key);

describe('paramsInUse', () => {
  it.each(['lsystem', 'weberpenn'])('leaves out %s’s pipe exponent while its girth is drawn', (kind) => {
    expect(keys(stage(kind))).not.toContain('pipe');
    expect(keys(stage(kind, { girth: 'pipe' }))).toEqual(KINDS[kind]!.params.map((p) => p.key));
  });

  it('keeps the pipe exponent of a kind that always thickens by it', () => {
    expect(keys(stage('colonize'))).toContain('pipe');
  });

  it('keeps an unread param that moves, so its motion can be stopped', () => {
    expect(keys(stage('lsystem', {}, { pipe: newMotion('wave', 2.5, 3) }))).toContain('pipe');
  });

  it('names a choice and one of its options in every `when`', () => {
    for (const { params } of Object.values(KINDS))
      for (const { when } of params) {
        if (!when) continue;
        const on = params.find((p) => p.key === when.key);
        expect(on?.type === 'choice' && on.options).toContain(when.is);
      }
  });
});
