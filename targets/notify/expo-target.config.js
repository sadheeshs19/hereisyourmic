/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: 'notification-service',
  name: 'TwoPadNotify',
  bundleIdentifier: '.notify',
  deploymentTarget: '16.4',
  frameworks: ['UserNotifications', 'WidgetKit'],
  entitlements: { 'com.apple.security.application-groups': config.ios.entitlements['com.apple.security.application-groups'] },
});
