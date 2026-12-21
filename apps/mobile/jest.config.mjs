import expoPreset from "jest-expo/jest-preset.js";

// Keep jest-expo's ignore list, but also transform the workspace's TS-source packages (@lent/*).
const [nodeModulesPattern, ...otherPatterns] = expoPreset.transformIgnorePatterns;

/** @type {import('jest').Config} */
export default {
  preset: "jest-expo",
  transformIgnorePatterns: [nodeModulesPattern.replace("(?!(", "(?!(@lent|"), ...otherPatterns],
};
