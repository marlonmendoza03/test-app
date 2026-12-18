/// <reference types="jest" />
import { TextEncoder as NodeTextEncoder } from "node:util";

// jsdom doesn't match matchMedia by default; provide a minimal stub.
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // deprecated
    removeListener: jest.fn(), // deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Polyfill TextEncoder for react-router (Node.js has it globally)
if (typeof globalThis.TextEncoder === "undefined") {
  globalThis.TextEncoder = NodeTextEncoder;
}

// Mock import.meta.env for Vite
Object.defineProperty(globalThis, "import.meta", {
  value: {
    env: {
      VITE_API_BASE_URL: "",
    },
  },
});
