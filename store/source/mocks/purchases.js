// Store stand-in for screenshots: values copied from App Store Connect (US) on 2026-12-24.
const mk=(id,type,p,s,u,n)=>({packageType:type,product:{identifier:id,price:p,priceString:s,currencyCode:'USD',introPrice:{price:0,periodUnit:u,periodNumberOfUnits:n,cycles:1}}});
const o={annual:mk('com.snowpark.wagling.plus.yearly','ANNUAL',49.99,'$49.99','WEEK',1),monthly:mk('com.snowpark.wagling.plus.monthly','MONTHLY',12.99,'$12.99','WEEK',1),weekly:mk('com.snowpark.wagling.plus.weekly','WEEKLY',4.99,'$4.99','DAY',3)};
const pro=()=>({entitlements:{active:localStorage.getItem('mockPro')?{pro:{}}:{}}});
export const INTRO_ELIGIBILITY_STATUS={INTRO_ELIGIBILITY_STATUS_ELIGIBLE:2};
export default {configure(){},addCustomerInfoUpdateListener(){},removeCustomerInfoUpdateListener(){},getCustomerInfo:async()=>pro(),
getOfferings:async()=>{if(localStorage.getItem('mockFail'))throw new Error('offline');return{current:o}},checkTrialOrIntroductoryPriceEligibility:async ids=>Object.fromEntries(ids.map(i=>[i,{status:localStorage.getItem('mockUsed')?1:2}])),restorePurchases:async()=>pro()};
