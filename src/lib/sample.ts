import { addDays, today } from './dates';
import { emptyBusiness } from './store';
import type { Business, Doc, TemplateId } from './types';

// Made-up names for the welcome demo and for the plans screen before there is a real invoice.
export const sampleBusiness: Business = {
  ...emptyBusiness,
  name: 'Maple & Co. Studio',
  email: 'hello@maplestudio.example',
  address: '12 Orchard Lane, Springfield',
  paymentInfo: 'Bank transfer\nMaple & Co. Studio',
};

export function sampleDoc(template: TemplateId = 'classic'): Doc {
  const issue = today();
  return {
    id: 'sample',
    kind: 'invoice',
    number: 'INV-0042',
    clientId: null,
    client: { name: 'Harbor Street Bakery', email: 'accounts@harborstreet.example', phone: '', address: '' },
    issueDate: issue,
    dueDate: addDays(issue, 14),
    items: [
      { id: 'a', name: 'Brand photography', detail: '', qty: 1, rate: 640 },
      { id: 'b', name: 'Menu design', detail: '', qty: 1, rate: 420 },
      { id: 'c', name: 'Print setup', detail: '', qty: 2, rate: 90 },
    ],
    taxRate: 0,
    discountType: 'percent',
    discount: 0,
    notes: 'Thank you for your business.',
    status: 'sent',
    paidAt: null,
    sentAt: null,
    template,
    accent: '#0B2447',
    createdAt: 0,
    updatedAt: 0,
    fromEstimate: null,
  };
}
