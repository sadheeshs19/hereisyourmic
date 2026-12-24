// Noorvia only schedules reminders on the phone, so it does not need Apple push.
// expo-notifications adds the aps-environment entitlement by default; remove it.
const { withEntitlementsPlist } = require('expo/config-plugins');

module.exports = (config) =>
  withEntitlementsPlist(config, (cfg) => {
    delete cfg.modResults['aps-environment'];
    return cfg;
  });
