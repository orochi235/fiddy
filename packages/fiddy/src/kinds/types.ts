import type { Budget } from '../budget.js';
import type { ParamValue, Stage } from '../design.js';
import type { Rng } from '../random.js';
import type { Bud, Polygon, TreeNode } from '../skeleton.js';
import type { Maturation } from './maturation.js';

export type ParamSpec = {
  /** Read only while the stage's param `key` is `is`; a UI leaves its field out otherwise. */
  when?: { key: string; is: ParamValue };
} & (
  | {
      key: string;
      label: string;
      type: 'number';
      default: number;
      min: number;
      max: number;
      step: number;
      suffix?: string;
    }
  | { key: string; label: string; type: 'text'; default: string }
  | { key: string; label: string; type: 'choice'; default: string; options: readonly string[] }
);

export interface StageContext {
  stage: Stage;
  /** Every param, defaults filled in. */
  params: Record<string, ParamValue>;
  /** The incoming buds the stage's selector chose. */
  buds: readonly Bud[];
  /** The incoming nodes, which the stage appends to; new ids continue from its length. */
  nodes: TreeNode[];
  /** The incoming polygons, which the stage may append to or move. */
  polygons: Polygon[];
  rng: Rng;
  /** Where in its loop the design is posed, 0–1: the design's `clock`, or 0 without one. */
  clock: number;
  /** The work the whole design may still take. A stage spends from it as it works, and lets what
   *  it throws pass. */
  budget: Budget;
}

/** One kind of stage: its params as data, which a UI builds its fields from, and what it does.
 *  `apply` returns the open buds it leaves, which may include ones it was given; incoming buds
 *  the selector did not choose pass through without it. */
export interface StageKind {
  kind: string;
  title: string;
  params: readonly ParamSpec[];
  /** The params a summary such as a pipeline box shows; every number param when absent. */
  brief?: readonly string[];
  /** Takes no time in growth playback. */
  instant?: boolean;
  /** Changes with the loop's clock, so a design holding one moves in playback. */
  clocked?: boolean;
  /** Works on the whole incoming tree: the selector is ignored and every bud is passed in. */
  whole?: boolean;
  /** How its nodes mature after they form; they keep their length and radius when absent. */
  mature?(params: Record<string, ParamValue>): Maturation;
  apply(ctx: StageContext): Bud[];
}
