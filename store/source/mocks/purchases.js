// Store stand-in for screenshots only, with the confirmed one-time price.
const info = () => ({ entitlements: { active: localStorage.getItem('mockPro') ? { pro: {} } : {} } });
export default {
  configure() {}, addCustomerInfoUpdateListener() {}, removeCustomerInfoUpdateListener() {},
  getCustomerInfo: async () => info(), getAppUserID: async () => 'screenshot', restorePurchases: async () => info(),
  getOfferings: async () => ({ current: { lifetime: { product: { identifier: 'com.snowpark.sprechprobe.full', priceString: '29,99 €' } } } }),
};
