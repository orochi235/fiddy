/** The most work growing one design may take, in steps. A step is about 25 ns: a module rewritten or
 *  walked, or an attraction point weighed. This is over 20 times what the heaviest preset takes, and
 *  a few seconds' growth. */
export const WORK_BUDGET = 200_000_000;

/** What a node or a polygon costs, in steps: making it, and then posing and meshing it. */
export const NODE_WORK = 200;

/** What each node, polygon, and bud already grown costs every stage after it, in steps, as do each of
 *  the design's stages: `growSteps` copies and poses the tree so far. */
export const CARRY_WORK = 30;

/** What shading one voxel costs, in steps. */
export const VOXEL_WORK = 5;

export class WorkBudgetError extends Error {
  constructor(readonly budget: number) {
    super(`growing this passes ${budget.toLocaleString('en-US')} steps of work`);
    this.name = 'WorkBudgetError';
  }
}

/** Work counted against a limit that everything growing one design shares. */
export class Budget {
  private done = 0;

  constructor(readonly limit = WORK_BUDGET) {}

  /** Steps spent so far. */
  get spent(): number {
    return this.done;
  }

  /** Counts `steps` more, and throws `WorkBudgetError` once the limit is passed. Call it before
   *  the work it counts. */
  spend(steps: number): void {
    this.done += steps;
    if (this.done > this.limit) throw new WorkBudgetError(this.limit);
  }
}
