// Checks what the paywall would show for different App Store answers. Run: npm run test:plans
const fs = require('fs'), path = require('path'), assert = require('assert'), ts = require('typescript');
function load({ annual, monthly, status = 2, os = 'ios', fail }) {
  const src = fs.readFileSync(path.join(__dirname, '../src/lib/plans.ts'), 'utf8');
  const js = ts.transpileModule(src, { compilerOptions: { module: 'commonjs', target: 'es2022', esModuleInterop: true } }).outputText;
  const rnp = {
    __esModule: true,
    INTRO_ELIGIBILITY_STATUS: { INTRO_ELIGIBILITY_STATUS_ELIGIBLE: 2 },
    default: {
      getOfferings: async () => ({ current: annual || monthly ? { annual, monthly } : null }),
      checkTrialOrIntroductoryPriceEligibility: async ids => { if (fail) throw new Error('offline'); return Object.fromEntries(ids.map(i => [i, { status }])); },
    },
  };
  const m = { exports: {} };
  new Function('require', 'module', 'exports', js)(n => (n === 'react-native' ? { Platform: { OS: os } } : rnp), m, m.exports);
  return m.exports.loadPlans();
}
const week = { price: 0, periodUnit: 'WEEK', periodNumberOfUnits: 1, cycles: 1 };
const pkg = (identifier, price, priceString, introPrice = null, currencyCode = 'USD') => ({ product: { identifier, price, priceString, introPrice, currencyCode } });
(async () => {
  const m = pkg('m', 9.99, '$9.99');
  let [y, mo] = await load({ annual: pkg('y', 49.99, '$49.99', week), monthly: m });
  assert.deepEqual([y.price, y.trialDays, y.saving, mo.price, mo.trialDays], ['$49.99', 7, 58, '$9.99', undefined]);
  [y] = await load({ annual: pkg('y', 39.99, '$39.99', week), monthly: m });
  assert.equal(y.price, '$39.99'); // whatever the store says is what she sees
  [y] = await load({ annual: pkg('y', 44.99, '44,99 €', week, 'EUR'), monthly: m });
  assert.equal(y.price, '44,99 €');
  [y] = await load({ annual: pkg('y', 49.99, '$49.99', week), monthly: m, status: 1 });
  assert.equal(y.trialDays, undefined); // trial already used
  [y] = await load({ annual: pkg('y', 49.99, '$49.99', week), monthly: m, status: 0 });
  assert.equal(y.trialDays, undefined); // Apple couldn't say
  [y] = await load({ annual: pkg('y', 49.99, '$49.99', week), fail: true });
  assert.deepEqual([y.trialDays, y.saving], [undefined, undefined]);
  assert.deepEqual(await load({}), []); // no offering: the paywall shows "try again", never a guess
  console.log('plans: all checks passed');
})().catch(e => { console.error(e); process.exit(1); });
