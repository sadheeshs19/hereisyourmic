import { pretty } from './dates';
import { fmt, lineTotal, totals } from './money';
import type { Business, Doc } from './types';

function esc(s: string | number | null | undefined) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function lines(s: string) {
  return esc(s).replace(/\n/g, '<br/>');
}

function safeColor(c: string) {
  return /^#[0-9a-fA-F]{6}$/.test(c) ? c : '#0B2447';
}

function safeLogo(uri: string | null) {
  return uri && /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(uri) ? uri : null;
}

export function docHtml(doc: Doc, b: Business, opts: { forPrint?: boolean; credit?: boolean } = {}) {
  const t = totals(doc);
  const cur = b.currency;
  const accent = safeColor(doc.accent);
  const logo = safeLogo(b.logo);
  const title = doc.kind === 'invoice' ? 'Invoice' : 'Estimate';
  const tpl = doc.template;
  const paid = doc.kind === 'invoice' && doc.status === 'paid';
  const dueLabel = doc.kind === 'invoice' ? 'Due' : 'Valid until';

  const fromBlock = `
    <div class="from">
      ${logo ? `<img class="logo" src="${logo}"/>` : ''}
      <div class="bname">${esc(b.name || 'Your business')}</div>
      <div class="muted">${lines([b.address, b.email, b.phone, b.website].filter(Boolean).join('\n'))}</div>
      ${b.taxId ? `<div class="muted">Tax ID: ${esc(b.taxId)}</div>` : ''}
    </div>`;

  const metaBlock = `
    <table class="meta">
      <tr><td>${title} no.</td><td>${esc(doc.number)}</td></tr>
      <tr><td>Date</td><td>${esc(pretty(doc.issueDate))}</td></tr>
      <tr><td>${dueLabel}</td><td>${esc(pretty(doc.dueDate))}</td></tr>
      ${doc.fromEstimate ? `<tr><td>Estimate</td><td>${esc(doc.fromEstimate)}</td></tr>` : ''}
    </table>`;

  const billTo = `
    <div class="billto">
      <div class="label">${doc.kind === 'invoice' ? 'Bill to' : 'Prepared for'}</div>
      <div class="cname">${esc(doc.client.name || 'Client name')}</div>
      <div class="muted">${lines([doc.client.address, doc.client.email, doc.client.phone].filter(Boolean).join('\n'))}</div>
    </div>`;

  const rows = doc.items
    .filter((i) => i.name.trim() || i.rate)
    .map(
      (i) => `<tr>
        <td><div class="iname">${esc(i.name || 'Item')}</div>${i.detail ? `<div class="muted small">${lines(i.detail)}</div>` : ''}</td>
        <td class="num">${esc(i.qty)}</td>
        <td class="num">${esc(fmt(Number(i.rate) || 0, cur))}</td>
        <td class="num strong">${esc(fmt(lineTotal(i), cur))}</td>
      </tr>`,
    )
    .join('');

  const totalRows = `
    <table class="totals">
      <tr><td>Subtotal</td><td class="num">${esc(fmt(t.subtotal, cur))}</td></tr>
      ${t.discount ? `<tr><td>Discount${doc.discountType === 'percent' ? ` (${esc(doc.discount)}%)` : ''}</td><td class="num">−${esc(fmt(t.discount, cur))}</td></tr>` : ''}
      ${doc.taxRate ? `<tr><td>Tax (${esc(doc.taxRate)}%)</td><td class="num">${esc(fmt(t.tax, cur))}</td></tr>` : ''}
      <tr class="grand"><td>${doc.kind === 'invoice' ? (paid ? 'Total paid' : 'Amount due') : 'Total'}</td><td class="num">${esc(fmt(t.total, cur))}</td></tr>
    </table>`;

  const footer = `
    <div class="foot">
      ${b.paymentInfo && doc.kind === 'invoice' ? `<div class="fcol"><div class="label">How to pay</div><div>${lines(b.paymentInfo)}</div></div>` : ''}
      ${doc.notes ? `<div class="fcol"><div class="label">Notes</div><div>${lines(doc.notes)}</div></div>` : ''}
    </div>`;

  const stamp = paid ? `<div class="stamp">Paid${doc.paidAt ? `<span>${esc(pretty(new Date(doc.paidAt).toISOString().slice(0, 10)))}</span>` : ''}</div>` : '';

  // The stamp sits beside the totals, so it never covers a price.
  const sum = `<div class="sum"><div>${stamp}</div>${totalRows}</div>`;

  const amountWord = doc.kind === 'invoice' ? (paid ? 'Paid' : 'Amount due') : 'Estimate total';
  const items = `
    <table class="items"><thead><tr><th>Description</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead><tbody>${rows || '<tr><td colspan="4" class="muted">No items yet</td></tr>'}</tbody></table>`;
  const credit = opts.credit ? '<div class="credit">Made with Quillbill</div>' : '';

  let body = '';
  if (tpl === 'column') {
    body = `<div class="side">${fromBlock}
        ${b.paymentInfo && doc.kind === 'invoice' ? `<div class="sideblock"><div class="label">How to pay</div><div>${lines(b.paymentInfo)}</div></div>` : ''}
      </div>
      <div class="main"><div class="title">${title}</div>${metaBlock}${billTo}${items}${sum}
        ${doc.notes ? `<div class="foot"><div class="fcol"><div class="label">Notes</div><div>${lines(doc.notes)}</div></div></div>` : ''}
      </div>`;
  } else {
    let header = '';
    if (tpl === 'band') {
      header = `<div class="band"><div class="bandin"><div>${fromBlock}</div><div class="right"><div class="title">${title}</div>${metaBlock}</div></div></div>${billTo}`;
    } else if (tpl === 'ink') {
      header = `<div class="inkhead"><div class="title">${title}</div><div class="inkrow">${fromBlock}<div class="right">${metaBlock}</div></div></div>${billTo}`;
    } else if (tpl === 'headline') {
      header = `<div class="hl"><div class="hlword">${amountWord}</div><div class="hlamount">${esc(fmt(t.total, cur))}</div>
          <div class="hldue">${paid ? 'Thank you' : `${doc.kind === 'invoice' ? 'Please pay by' : 'Valid until'} ${esc(pretty(doc.dueDate))}`}</div></div>
        <div class="hlrow"><div class="hlcol">${billTo}</div><div class="hlcol">${fromBlock}</div><div>${metaBlock}</div></div>`;
    } else if (tpl === 'ledger') {
      header = `<div class="lgtop"><div class="title">${title}</div><div class="lgno">${esc(doc.number)}</div></div>
        <div class="lgbox"><div>${fromBlock}</div><div>${billTo}</div><div>${metaBlock}</div></div>`;
    } else {
      header = `<div class="classic"><div>${fromBlock}</div><div class="right"><div class="title">${title}</div>${metaBlock}</div></div><div class="rule"></div>${billTo}`;
    }
    body = `${header}${items}${sum}${footer}`;
  }

  const css = `
    @page { size: letter; margin: 0; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    html { background: ${opts.forPrint ? (tpl === 'column' ? `linear-gradient(to right, ${accent} 188px, #fff 188px)` : '#fff') : '#F2F6F8'}; }
    body { font-family: -apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #0B2447; font-size: 11px; line-height: 1.45; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .page { position: relative; background: #fff; width: 612px; min-height: 792px; margin: ${opts.forPrint ? '0' : '0 auto'}; padding: 40px 44px 48px; overflow: hidden; }
    .muted { color: #465A75; }
    .small { font-size: 10px; }
    .strong { font-weight: 600; }
    .label { font-size: 10px; color: #62748B; margin-bottom: 4px; font-weight: 600; }
    .title { font-family: 'Avenir Next', 'Helvetica Neue', Arial, sans-serif; font-weight: 700; font-size: 32px; line-height: 1.15; letter-spacing: -0.6px; color: ${accent}; margin-bottom: 10px; }
    .logo { max-width: 120px; max-height: 56px; object-fit: contain; display: block; margin-bottom: 10px; }
    .bname { font-weight: 700; font-size: 14px; margin-bottom: 3px; }
    .right { text-align: right; }
    .meta { margin-left: auto; border-collapse: collapse; }
    .meta td { padding: 2px 0 2px 16px; }
    .meta td:first-child { color: #62748B; }
    .meta td:last-child { font-weight: 600; }
    .classic { display: flex; justify-content: space-between; gap: 24px; }
    .rule { height: 3px; background: ${accent}; margin: 22px 0 20px; width: 64px; }
    .band { background: ${accent}; margin: -40px -44px 26px; padding: 36px 44px 28px; color: #fff; }
    .band .bandin { display: flex; justify-content: space-between; gap: 24px; }
    .band .muted, .band .meta td:first-child { color: rgba(255,255,255,0.78); }
    .band .title { color: #fff; }
    .inkhead { background: #101820; color: #FFFFFF; margin: -40px -44px 26px; padding: 30px 44px 26px; border-bottom: 6px solid ${accent}; }
    .inkhead .title { color: #FFFFFF; font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: 44px; font-style: italic; }
    .inkrow { display: flex; justify-content: space-between; gap: 24px; }
    .inkhead .muted, .inkhead .meta td:first-child { color: #A9BBD1; }
    .billto { margin-bottom: 20px; }
    .cname { font-weight: 700; font-size: 13px; }
    table.items { width: 100%; border-collapse: collapse; margin-bottom: 14px; }
    table.items th { text-align: left; font-size: 10px; color: #62748B; border-bottom: 1.5px solid #0B2447; padding: 6px 0; font-weight: 600; }
    table.items tr { page-break-inside: avoid; }
    table.items td { padding: 9px 0; border-bottom: 1px solid #DDE5EC; vertical-align: top; }
    .num { text-align: right; white-space: nowrap; padding-left: 12px !important; }
    table.items th.num { text-align: right; }
    .iname { font-weight: 600; }
    .totals { margin-left: auto; border-collapse: collapse; min-width: 230px; }
    .totals td { padding: 4px 0; }
    .totals td:first-child { color: #465A75; }
    .totals .grand td { border-top: 1.5px solid #0B2447; padding-top: 9px; font-size: 15px; font-weight: 700; color: #0B2447; }
    .totals .grand td:last-child { color: ${accent}; font-size: 18px; }
    .foot { display: flex; gap: 28px; margin-top: 30px; }
    .fcol { flex: 1; }
    .credit { position: absolute; bottom: 20px; left: 44px; font-size: 9px; color: #62748B; }
    .column-page { padding: 0; display: flex; min-height: 792px; }
    .side { width: 188px; flex: none; background: ${accent}; color: #fff; padding: 40px 22px; }
    .side .muted, .side .label { color: rgba(255,255,255,0.8); }
    .side .bname { font-size: 17px; line-height: 1.25; margin-bottom: 8px; }
    .sideblock { margin-top: 28px; }
    .side div { overflow-wrap: anywhere; }
    .main { flex: 1; min-width: 0; padding: 40px 32px 56px; }
    .main .meta { margin: 0 0 22px; }
    .main .meta td { padding: 2px 18px 2px 0; }
    .column-page .credit { left: 220px; }
    .column-page .stamp { margin-left: 0; font-size: 24px; padding: 5px 10px 6px; border-width: 3px; }
    .column-page .totals { min-width: 200px; }
    .hl { padding-bottom: 20px; margin-bottom: 20px; border-bottom: 3px solid ${accent}; }
    .hlword { font-size: 14px; font-weight: 600; color: #465A75; }
    .hlamount { font: 800 62px/1.05 'Avenir Next', 'Helvetica Neue', Arial, sans-serif; letter-spacing: -2.5px; color: ${accent}; }
    .hldue { font-size: 16px; font-weight: 600; margin-top: 4px; }
    .hlrow { display: flex; gap: 24px; margin-bottom: 14px; }
    .hlcol { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .hlrow .label { display: none; }
    .lgtop { display: flex; justify-content: space-between; align-items: baseline; }
    .lgno { font-size: 15px; font-weight: 700; }
    .lgbox { display: flex; border: 1.5px solid ${accent}; margin-bottom: 20px; }
    .lgbox > div { flex: 1; min-width: 0; overflow-wrap: anywhere; padding: 12px; }
    .lgbox > div + div { border-left: 1px solid ${accent}; }
    .lgbox .billto { margin: 0; }
    .lgbox .meta { margin: 0; }
    .lgbox .meta td { padding: 1px 10px 1px 0; }
    .ledger-page table.items th { background: ${accent}; color: #fff; padding: 7px 8px; border: 0; }
    .ledger-page table.items td { border: 1px solid #C6D2DD; padding: 8px; }
    .ledger-page table.items .num { padding-left: 8px !important; }
    .sum { display: flex; justify-content: space-between; align-items: center; gap: 12px; page-break-inside: avoid; }
    .stamp { display: inline-block; white-space: nowrap; margin-left: 12px; transform: rotate(-14deg); border: 4px solid #0A7557; color: #0A7557; border-radius: 10px; padding: 6px 18px 8px; font: 800 34px/1 'Avenir Next', 'Helvetica Neue', Arial, sans-serif; letter-spacing: 1px; opacity: 0.85; text-align: center; }
    .stamp span { display: block; font: 600 11px/1.2 -apple-system, Helvetica, sans-serif; margin-top: 4px; }
  `;

  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=612"/><style>${css}</style></head>
  <body><div class="page ${tpl}-page">
    ${body}
    ${credit}
  </div></body></html>`;
}
