import { hashLink, type LinkSpec } from '@weasel-js/labkit/link';
import { sanitizeDesign } from 'fiddy';
import { type LabState, presetState } from './state';

/** A lab state from a link's JSON, which anyone can write, or `null` when it holds no usable design. */
function restore(raw: unknown): LabState | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const { preset, design: given } = raw as { preset?: unknown; design?: unknown };
  const design = sanitizeDesign(given);
  return design && { preset: typeof preset === 'string' ? preset : '', design };
}

/** How the lab writes its state into a link. Version 0 is a link from before links were versioned: the
 *  same JSON. */
export const LINK: LinkSpec<LabState> = {
  version: 1,
  migrate: (value) => value,
  clean: restore,
};

/** An `#s=<base64url>` hash, from before labkit's links, as the version-0 link it is; any other as it stands. */
export const upgraded = (hash: string): string => hash.replace(/^#s=([A-Za-z0-9_-]+)$/, '#$1');

/** Rewrites an old hash in place so labkit reads it. `replaceState` fires no `hashchange`, so the
 *  listener's own rewrite does not loop. */
function upgradeOldHash(): void {
  const hash = upgraded(location.hash);
  if (hash !== location.hash) history.replaceState(null, '', hash);
}

if (typeof window !== 'undefined') {
  upgradeOldHash();
  // Added at import, before the lab mounts, so it runs ahead of useHashLink's own listener.
  window.addEventListener('hashchange', upgradeOldHash);
}

export function initialState(): LabState {
  const read = hashLink(LINK);
  return read?.ok ? read.value : presetState('Fig. 1.24d');
}
