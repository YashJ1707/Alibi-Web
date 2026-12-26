// Turns a suspect's recipe of blocks from cast/*.json into the persona, motive and knowledge that
// prompts are built from. Blocks say how to behave, never facts of a case.
import { obj, str } from './caseFile.ts';
import type { CaseDraft, CaseFile, CastBlock, CastBlocks, Suspect, SuspectFile } from './types.ts';

export const BLOCK_KINDS = ['traits', 'speech', 'drives', 'secrets'] as const;

/** One cast/<kind>.json: an id mapped to { label, text }. */
export function parseBlocks(data: unknown, kind: string): Record<string, CastBlock> {
  const o = obj(data, `cast/${kind}`, Object.keys((data ?? {}) as object));
  return Object.fromEntries(Object.entries(o).map(([id, v]) => {
    const path = `cast/${kind}.${id}`;
    const block = obj(v, path, ['label', 'text']);
    return [id, { label: str(block.label, `${path}.label`), text: str(block.text, `${path}.text`) }];
  }));
}

/** The block ids a suspect asks for, by kind. */
const wanted = (s: SuspectFile) => ({
  traits: s.cast.traits, speech: [s.cast.speech], drives: [s.cast.drive], secrets: s.cast.secrets,
});

export function castErrors(suspects: SuspectFile[], blocks: CastBlocks): string[] {
  return suspects.flatMap((s) => BLOCK_KINDS.flatMap((kind) => wanted(s)[kind]
    .filter((id) => !Object.hasOwn(blocks[kind], id))
    .map((id) => `suspect ${s.id} cast refers to unknown ${kind} id "${id}"`)));
}

/** An unknown id adds nothing here; castErrors reports it. */
export function castSuspect(s: SuspectFile, blocks: CastBlocks): Suspect {
  const ids = wanted(s);
  const texts = (kind: keyof CastBlocks) =>
    ids[kind].flatMap((id) => (Object.hasOwn(blocks[kind], id) ? [blocks[kind][id]!.text] : []));
  const manner = [...texts('traits'), ...texts('speech')];
  return {
    ...s,
    persona: [s.about, ...(manner.length ? [`How you behave and talk: ${manner.join(' ')}`] : [])].join(' '),
    motive: [...texts('drives'), s.stakes].join(' '),
    knowledge: [...s.knowledge, ...texts('secrets')],
  };
}

export function castCase(c: CaseDraft, blocks: CastBlocks): CaseFile {
  return { ...c, suspects: c.suspects.map((s) => castSuspect(s, blocks)) };
}
