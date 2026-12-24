import { docHtml } from './html';
import type { Business, Doc } from './types';

function openPrint(html: string) {
  const w = window.open('', '_blank');
  if (!w) return;
  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => w.print(), 300);
}

export async function sharePdf(doc: Doc, b: Business, credit: boolean) {
  openPrint(docHtml(doc, b, { forPrint: true, credit }));
}

export async function printDoc(doc: Doc, b: Business, credit: boolean) {
  openPrint(docHtml(doc, b, { forPrint: true, credit }));
}
