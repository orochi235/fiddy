import type { ParamValue, Stage } from '../design.js';
import { colonizeKind } from './colonize.js';
import { light } from './light.js';
import { lsystem } from './lsystem.js';
import { seed } from './seed.js';
import { weberPenn } from './weberpenn.js';
import type { ParamSpec, StageKind } from './types.js';
import { wind } from './wind.js';

export const KINDS: Readonly<Record<string, StageKind>> = { seed, lsystem, weberpenn: weberPenn, colonize: colonizeKind, light, wind };

export function kindOf(kind: string): StageKind {
  const k = KINDS[kind];
  if (!k) throw new Error(`no stage kind "${kind}"`);
  return k;
}

/** A stage's params over its kind's defaults. */
export function paramsOf(stage: Stage): Record<string, ParamValue> {
  const out: Record<string, ParamValue> = {};
  for (const spec of kindOf(stage.kind).params) out[spec.key] = stage.params[spec.key] ?? spec.default;
  return out;
}

/** The params a stage reads as it is set, for a UI to give fields to. One that moves is kept, read or not, so its
 *  motion can be stopped. */
export function paramsInUse(stage: Stage): ParamSpec[] {
  const values = paramsOf(stage);
  return kindOf(stage.kind).params.filter((p) => !p.when || values[p.when.key] === p.when.is || stage.motion?.[p.key]);
}
