import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/

// Forward API calls to test-app-api (port 5000) so the client can use
// same-origin requests without CORS.
//
// - /auth proxies to the API for BOTH fetch() and top-level browser
//   navigations. No `bypass` here: the OAuth login button does a full-page
//   redirect to /auth/login (Accept: text/html), which must hit the API so
//   its 302 to Google works. If we bypassed it, Vite would serve the SPA
//   instead and the redirect would be lost.
// - /forms proxies fetch() calls but uses `bypass` so a browser navigation
//   to http://localhost:5173/forms (Accept: text/html) falls through to the
//   SPA instead of the API.
const proxyOptions = {
  target: 'http://localhost:5000',
  changeOrigin: true,
} as const

function htmlBypass(
  req: { headers: Record<string, string | string[] | undefined>; url?: string },
) {
  return req.headers.accept?.includes('text/html') ? req.url : undefined
}

const proxy = {
  '/forms': { ...proxyOptions, bypass: htmlBypass },
  '/auth': { ...proxyOptions },
}

export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    proxy,
  },
  preview: {
    proxy,
  },
})
