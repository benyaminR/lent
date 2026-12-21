const expoPreset = require("jest-expo/jest-preset");

// Keep jest-expo's ignore list, but also transform the workspace's TS-source packages (@lent/*).
const [nodeModulesPattern, ...otherPatterns] = expoPreset.transformIgnorePatterns;

/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",
  transformIgnorePatterns: [nodeModulesPattern.replace("(?!(", "(?!(@lent|"), ...otherPatterns],
};
