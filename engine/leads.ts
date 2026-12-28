// Leads are worked out from the notebook each time; nothing about them is stored.
import type { CaseFile, Gate } from './types.ts';

export const gateMet = (gate: Gate, have: ReadonlySet<string>): boolean => gate.some((conj) => conj.every((id) => have.has(id)));

export interface OpenLead { id: string; question: string; hint: string; closed: boolean }

/** Only the leads that have opened, without their gates. */
export function openLeads(
  c: CaseFile, notebook: { clueIds: string[]; claimIds: string[] }, fired: readonly { id: string }[] = [],
): OpenLead[] {
  const have = new Set([...notebook.clueIds, ...notebook.claimIds, ...fired.map((x) => `event:${x.id}`)]);
  return c.leads
    .filter((x) => !x.opens || gateMet(x.opens, have))
    .map((x) => ({ id: x.id, question: x.question, hint: x.hint, closed: gateMet(x.closes, have) }));
}
