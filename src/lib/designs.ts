import type { TemplateId } from './types';

export type Design = { id: TemplateId; name: string; pro: boolean; about: string };

// The one place that decides which designs are paid. Making, sending and printing in Clean is always free.
export const DESIGNS: Design[] = [
  { id: 'classic', name: 'Clean', pro: false, about: 'Simple and clear for any job' },
  { id: 'headline', name: 'Headline', pro: true, about: 'Amount and due date first, so nobody misses them' },
  { id: 'column', name: 'Column', pro: true, about: 'Your details in a bold side panel' },
  { id: 'band', name: 'Band', pro: true, about: 'Your color across the top' },
  { id: 'ledger', name: 'Ledger', pro: true, about: 'Ruled lines for long lists of items' },
  { id: 'ink', name: 'Ink', pro: true, about: 'Dark and elegant, for studio work' },
];

export const FREE_DESIGN: TemplateId = 'classic';

export function designOf(id: TemplateId): Design {
  return DESIGNS.find((d) => d.id === id) ?? DESIGNS[0];
}
