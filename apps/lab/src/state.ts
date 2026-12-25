import { type Design, PRESETS } from 'fiddy';

export interface LabState {
  /** The preset the design started from, by name; '' once nothing matches. */
  preset: string;
  design: Design;
}

export function presetState(name: string): LabState {
  const p = PRESETS.find((x) => x.name === name) ?? PRESETS[0]!;
  return { preset: p.name, design: p.design() };
}
