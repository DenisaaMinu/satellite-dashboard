import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import cesiumModule from "vite-plugin-cesium";

// vite-plugin-cesium's type file is written for CommonJS, so TypeScript thinks the function
// is at cesiumModule.default. When Vite runs, the import already is the function.
// This line works in both cases.
const cesium = typeof cesiumModule === "function" ? cesiumModule : cesiumModule.default;

const BASE_CSP_DIRECTIVES = [
    "default-src 'self'",
    "script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval'",
    "worker-src 'self' blob:",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self' data: blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
];

/**
 * HTTP security headers for local HTTP `vite preview` (Playwright E2E).
 * Omits `upgrade-insecure-requests` so http://127.0.0.1:4173 asset requests are not upgraded to HTTPS.
 */
export const PREVIEW_SECURITY_HEADERS: Record<string, string> = {
    "Content-Security-Policy": BASE_CSP_DIRECTIVES.join("; "),
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

/**
 * Full HTTPS production headers to mirror in nginx.conf / vercel.json / Netlify _headers.
 */
export const PRODUCTION_SECURITY_HEADERS: Record<string, string> = {
    ...PREVIEW_SECURITY_HEADERS,
    "Content-Security-Policy": [...BASE_CSP_DIRECTIVES, "upgrade-insecure-requests"].join("; "),
};

// https://vite.dev/config/
export default defineConfig({
    // cesium(): copies Cesium's workers, images and CSS into the build (needed for the 3D globe)
    plugins: [react(), cesium()],
    build: {
        // OWASP MASVS-RESILIENCE-3: do not expose public source maps in production bundles
        sourcemap: false,
    },
    preview: {
        headers: PREVIEW_SECURITY_HEADERS,
    },
});
