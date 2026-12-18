import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { addDays, today } from './dates';
import { uid } from './id';
import { ACCENTS } from './theme';
import type { Business, Client, Doc, DocKind, Party } from './types';

const KEY = 'quillbill.v1';

type Data = { business: Business | null; clients: Client[]; docs: Doc[]; counters: { invoice: number; estimate: number } };

export const emptyBusiness: Business = {
  name: '',
  email: '',
  phone: '',
  address: '',
  website: '',
  taxId: '',
  logo: null,
  currency: 'USD',
  paymentInfo: '',
  defaultTaxRate: 0,
  defaultNotes: 'Thank you for your business.',
  defaultDueDays: 14,
  template: 'classic',
  accent: ACCENTS[0],
};

export const emptyParty: Party = { name: '', email: '', phone: '', address: '' };

const initial: Data = { business: null, clients: [], docs: [], counters: { invoice: 0, estimate: 0 } };

type Store = Data & {
  ready: boolean;
  saveBusiness: (b: Business) => void;
  newDoc: (kind: DocKind) => Doc;
  saveDoc: (d: Doc) => Doc;
  deleteDoc: (id: string) => void;
  getDoc: (id: string) => Doc | undefined;
  saveClient: (c: Party & { id?: string | null }) => Client;
  deleteClient: (id: string) => void;
  convertToInvoice: (estimateId: string) => Doc | null;
  duplicate: (id: string) => Doc | null;
  resetAll: () => void;
};

const Ctx = createContext<Store | null>(null);

function nextNumber(kind: DocKind, n: number) {
  return `${kind === 'invoice' ? 'INV' : 'EST'}-${String(n).padStart(4, '0')}`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setData({ ...initial, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  const commit = useCallback((fn: (d: Data) => Data) => {
    setData((prev) => {
      const next = fn(prev);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const store = useMemo<Store>(() => {
    const b = data.business ?? emptyBusiness;
    return {
      ...data,
      ready,
      saveBusiness: (business) => commit((d) => ({ ...d, business })),
      newDoc: (kind) => {
        const issue = today();
        return {
          id: uid(),
          kind,
          number: nextNumber(kind, data.counters[kind] + 1),
          clientId: null,
          client: { ...emptyParty },
          issueDate: issue,
          dueDate: addDays(issue, kind === 'invoice' ? b.defaultDueDays : 30),
          items: [{ id: uid(), name: '', detail: '', qty: 1, rate: 0 }],
          taxRate: b.defaultTaxRate,
          discountType: 'percent',
          discount: 0,
          notes: b.defaultNotes,
          status: 'draft',
          paidAt: null,
          sentAt: null,
          template: b.template,
          accent: b.accent,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          fromEstimate: null,
        };
      },
      saveDoc: (doc) => {
        const saved = { ...doc, updatedAt: Date.now() };
        commit((d) => {
          const exists = d.docs.some((x) => x.id === doc.id);
          const docs = exists ? d.docs.map((x) => (x.id === doc.id ? saved : x)) : [saved, ...d.docs];
          const counters = { ...d.counters };
          if (!exists) {
            const m = /(\d+)$/.exec(doc.number);
            const n = m ? parseInt(m[1], 10) : counters[doc.kind] + 1;
            counters[doc.kind] = Math.max(counters[doc.kind], n);
          }
          return { ...d, docs, counters };
        });
        return saved;
      },
      deleteDoc: (id) => commit((d) => ({ ...d, docs: d.docs.filter((x) => x.id !== id) })),
      getDoc: (id) => data.docs.find((x) => x.id === id),
      saveClient: (c) => {
        const client: Client = {
          id: c.id || uid(),
          name: c.name.trim(),
          email: c.email.trim(),
          phone: c.phone.trim(),
          address: c.address.trim(),
          createdAt: Date.now(),
        };
        commit((d) => {
          const exists = d.clients.some((x) => x.id === client.id);
          const clients = exists
            ? d.clients.map((x) => (x.id === client.id ? { ...client, createdAt: x.createdAt } : x))
            : [client, ...d.clients];
          return { ...d, clients };
        });
        return client;
      },
      deleteClient: (id) => commit((d) => ({ ...d, clients: d.clients.filter((x) => x.id !== id) })),
      convertToInvoice: (estimateId) => {
        const est = data.docs.find((x) => x.id === estimateId);
        if (!est) return null;
        const issue = today();
        const inv: Doc = {
          ...est,
          id: uid(),
          kind: 'invoice',
          number: nextNumber('invoice', data.counters.invoice + 1),
          issueDate: issue,
          dueDate: addDays(issue, b.defaultDueDays),
          status: 'draft',
          paidAt: null,
          sentAt: null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          fromEstimate: est.number,
          items: est.items.map((i) => ({ ...i, id: uid() })),
        };
        commit((d) => ({
          ...d,
          docs: [inv, ...d.docs.map((x) => (x.id === estimateId ? { ...x, status: 'accepted' as const } : x))],
          counters: { ...d.counters, invoice: d.counters.invoice + 1 },
        }));
        return inv;
      },
      duplicate: (id) => {
        const src = data.docs.find((x) => x.id === id);
        if (!src) return null;
        const issue = today();
        const copy: Doc = {
          ...src,
          id: uid(),
          number: nextNumber(src.kind, data.counters[src.kind] + 1),
          issueDate: issue,
          dueDate: addDays(issue, src.kind === 'invoice' ? b.defaultDueDays : 30),
          status: 'draft',
          paidAt: null,
          sentAt: null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          fromEstimate: null,
          items: src.items.map((i) => ({ ...i, id: uid() })),
        };
        commit((d) => ({ ...d, docs: [copy, ...d.docs], counters: { ...d.counters, [src.kind]: d.counters[src.kind] + 1 } }));
        return copy;
      },
      resetAll: () => commit(() => initial),
    };
  }, [data, ready, commit]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}

export function isOverdue(d: Doc) {
  return d.kind === 'invoice' && d.status === 'sent' && d.dueDate < today();
}

export function statusLabel(d: Doc): { label: string; tone: 'paid' | 'due' | 'late' | 'draft' | 'ok' } {
  if (d.status === 'paid') return { label: 'Paid', tone: 'paid' };
  if (d.status === 'accepted') return { label: 'Accepted', tone: 'ok' };
  if (isOverdue(d)) return { label: 'Overdue', tone: 'late' };
  if (d.status === 'sent') return { label: d.kind === 'invoice' ? 'Unpaid' : 'Sent', tone: 'due' };
  return { label: 'Draft', tone: 'draft' };
}
