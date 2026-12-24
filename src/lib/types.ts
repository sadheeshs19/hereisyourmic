export type DocKind = 'invoice' | 'estimate';
export type DocStatus = 'draft' | 'sent' | 'paid' | 'accepted';
export type TemplateId = 'classic' | 'band' | 'ink' | 'headline' | 'column' | 'ledger';

export type Business = {
  name: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  taxId: string;
  logo: string | null; // data URI
  currency: string;
  paymentInfo: string;
  defaultTaxRate: number;
  defaultNotes: string;
  defaultDueDays: number;
  template: TemplateId;
  accent: string;
};

export type Party = { name: string; email: string; phone: string; address: string };
export type Client = Party & { id: string; createdAt: number };

export type LineItem = { id: string; name: string; detail: string; qty: number; rate: number };

export type Doc = {
  id: string;
  kind: DocKind;
  number: string;
  clientId: string | null;
  client: Party;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  items: LineItem[];
  taxRate: number; // percent
  discountType: 'percent' | 'amount';
  discount: number;
  notes: string;
  status: DocStatus;
  paidAt: number | null;
  sentAt: number | null;
  template: TemplateId;
  accent: string;
  createdAt: number;
  updatedAt: number;
  fromEstimate: string | null;
};
