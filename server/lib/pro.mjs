// Asks RevenueCat whether this user has Roomlark Pro. The app's own word is never trusted.
export async function proStatus(uid) {
  const key = process.env.RC_SECRET_KEY;
  if (!key) return { pro: false, trial: false };
  const r = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(uid)}`, {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(6000),
  });
  if (!r.ok) throw new Error(`revenuecat ${r.status}`);
  const sub = (await r.json())?.subscriber;
  const ent = sub?.entitlements?.pro;
  const live = d => !d || new Date(d) > new Date();
  const pro = !!ent && (live(ent.expires_date) || (!!ent.grace_period_expires_date && live(ent.grace_period_expires_date)));
  return { pro, trial: pro && sub.subscriptions?.[ent.product_identifier]?.period_type === 'trial' };
}
