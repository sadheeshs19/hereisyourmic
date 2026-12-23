/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = config => ({
  type: 'keyboard',
  name: 'SoftsendKeyboard',
  displayName: 'Softsend',
  bundleIdentifier: '.keyboard',
  deploymentTarget: '16.4',
  frameworks: ['SwiftUI', 'Photos'],
  entitlements: {
    'com.apple.security.application-groups': config.ios.entitlements['com.apple.security.application-groups'],
  },
});
