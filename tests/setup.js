// Jest setup file for emoji multiplayer game tests

// Global test configuration
global.console = {
  ...console,
  // Suppress console.log during tests unless needed
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Setup for property-based testing with fast-check
const fc = require('fast-check');

// Configure fast-check for consistent test runs
fc.configureGlobal({
  numRuns: 100, // Minimum 100 iterations as specified in design
  seed: 42,     // Fixed seed for reproducible tests
  verbose: true
});

// Make fast-check available globally in tests
global.fc = fc;