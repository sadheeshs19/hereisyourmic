// Replace the privacy address with the real page before the store listing (Apple guideline 3.1.2).
export const LEGAL = {
  terms: 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/',
  privacy: process.env.EXPO_PUBLIC_PRIVACY_URL || 'https://maneva-hairstyle.netlify.app/privacy.html',
};
