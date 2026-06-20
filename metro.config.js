// Learn more: https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Allow importing .glb / .gltf 3D models as assets
config.resolver.assetExts.push('glb', 'gltf', 'bin');

module.exports = config;
