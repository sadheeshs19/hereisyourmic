// The privacy page is served by the Bocado server (server/public/privacy.html).
export const LEGAL = {
  terms: 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
  privacy: process.env.EXPO_PUBLIC_PRIVACY_URL || 'https://bocado-calorias.netlify.app/privacy.html',
};
export const SUPPORT_EMAIL = process.env.EXPO_PUBLIC_SUPPORT_EMAIL || 'snowparkinteractive@gmail.com';
