import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { docHtml } from './html';
import type { Business, Doc } from './types';

export async function sharePdf(doc: Doc, b: Business, credit: boolean) {
  const html = docHtml(doc, b, { forPrint: true, credit });
  const { uri } = await Print.printToFileAsync({ html, width: 612, height: 792 });
  let shareUri = uri;
  try {
    const safe = `${doc.kind === 'invoice' ? 'Invoice' : 'Estimate'}-${doc.number}`.replace(/[^A-Za-z0-9-]/g, '');
    const dest = new File(Paths.cache, `${safe}.pdf`);
    if (dest.exists) dest.delete();
    await new File(uri).move(dest);
    shareUri = dest.uri;
  } catch {
    // keep the printed file name
  }
  await Sharing.shareAsync(shareUri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: `Send ${doc.number}` });
}

export async function printDoc(doc: Doc, b: Business, credit: boolean) {
  await Print.printAsync({ html: docHtml(doc, b, { forPrint: true, credit }) });
}
