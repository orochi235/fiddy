import { packLink, unpackLink } from '@weasel-js/labkit/link';
import { PRESETS, sanitizeDesign } from 'fiddy';
import { describe, expect, it } from 'vitest';
import { LINK, upgraded } from './link';
import { type LabState, presetState } from './state';

const states = PRESETS.map((p) => presetState(p.name));
/** The state as the lab keeps it once a link has been through `sanitizeDesign`. */
const cleaned = (s: LabState) => ({ preset: s.preset, design: sanitizeDesign(s.design) });
/** A link as the lab wrote it before labkit's: `#s=` and the state's JSON as base64url. */
const oldHash = (v: unknown) => `#s=${Buffer.from(JSON.stringify(v)).toString('base64url')}`;

describe('a link', () => {
  it.each(states.map((s) => [s.preset, s] as const))('carries %s, whichever lab wrote it', (_, state) => {
    expect(unpackLink(`#${packLink(state, LINK)}`, LINK)).toMatchObject({ ok: true, version: 1, value: cleaned(state) });
    expect(unpackLink(upgraded(oldHash(state)), LINK)).toMatchObject({ ok: true, version: 0, value: cleaned(state) });
  });

  it('is refused when it has no design in it, or a newer lab wrote it', () => {
    expect(unpackLink(upgraded(oldHash({ preset: 'x' })), LINK)).toMatchObject({ ok: false, fault: 'refused' });
    expect(unpackLink(upgraded('#s=bm90IGpzb24'), LINK)).toMatchObject({ ok: false, fault: 'malformed' });
    const newer = packLink(states[0]!, { ...LINK, version: LINK.version + 1 });
    expect(unpackLink(newer, LINK)).toMatchObject({ ok: false, fault: 'newer' });
  });
});

describe('upgraded', () => {
  it('leaves every other hash alone', () => {
    const now = `#${packLink(states[0]!, LINK)}`;
    for (const hash of ['', '#', '#s=', '#s=a+b', now]) expect(upgraded(hash)).toBe(hash);
  });
});
