const { defineConfig } = require("vitest/config");

module.exports = defineConfig({
  test: {
    environment: "node",
    clearMocks: true,
    testTimeout: 10000,
    setupFiles: ["./tests/setup.js"],
    fileParallelism: false,
  },
});
