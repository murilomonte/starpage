import type { Plugin } from "vite";

/**
 * Content Security Policy of the built site. Icons are inlined as `data:`
 * URLs, and the weather widget calls Open-Meteo and BigDataCloud.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "connect-src 'self' https://api.open-meteo.com https://api.bigdatacloud.net",
  "img-src 'self' data:",
  "script-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
].join("; ");

/**
 * Adds the Content Security Policy as a <meta> tag at the top of <head>.
 * Only in the build: the React refresh code of the dev server is inline.
 */
export function contentSecurityPolicy(): Plugin {
  return {
    name: "starpage:csp",
    apply: "build",

    transformIndexHtml() {
      return [
        {
          tag: "meta",
          attrs: {
            "http-equiv": "Content-Security-Policy",
            content: CONTENT_SECURITY_POLICY,
          },
          injectTo: "head-prepend",
        },
      ];
    },
  };
}
