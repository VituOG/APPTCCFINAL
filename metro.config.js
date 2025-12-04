const { getDefaultConfig } = require('expo/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

// Desabilitar package.exports para resolver problemas com Firebase
defaultConfig.resolver.unstable_enablePackageExports = false;

module.exports = defaultConfig;

