const { withGradleProperties } = require('expo/config-plugins');

// Expo turns off CMake's shortening of long file names, but the Android SDK's ninja fails on Windows paths over 260 characters. 0 turns it back on.
module.exports = (config) =>
  withGradleProperties(config, (c) => {
    c.modResults.push({ type: 'property', key: 'expo.android.cmakeObjectPathMax', value: '0' });
    return c;
  });
