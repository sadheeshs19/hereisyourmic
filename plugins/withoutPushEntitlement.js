// Sundew only schedules local reminders, so it doesn't need Apple push.
// expo-notifications adds the aps-environment entitlement by default, which
// requires a Push Notifications-enabled provisioning profile. Remove it.
const { withEntitlementsPlist } = require('expo/config-plugins');

module.exports = function withoutPushEntitlement(config) {
  return withEntitlementsPlist(config, (cfg) => {
    delete cfg.modResults['aps-environment'];
    return cfg;
  });
};
