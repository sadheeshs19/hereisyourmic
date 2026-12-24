/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: 'widget',
  name: 'TwoPadWidget',
  displayName: 'TwoPad',
  bundleIdentifier: '.widget',
  deploymentTarget: '16.4',
  frameworks: ['SwiftUI', 'WidgetKit'],
  colors: { $accent: '#A3174F', $widgetBackground: '#F6CCD6' },
  entitlements: {
    'com.apple.security.application-groups': config.ios.entitlements['com.apple.security.application-groups'],
    // For WidgetKit push on iOS 26 and later.
    'aps-environment': 'production',
  },
});
