import type { NextConfig } from "next";

const desarrollo = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  // Next.js inserta scripts en línea para hidratar la página.
  `script-src 'self' 'unsafe-inline'${desarrollo ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${desarrollo ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

async function encabezados() {
  return [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
      ],
    },
    {
      source: "/admin/:path*",
      headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Cache-Control", value: "private, no-store" },
      ],
    },
  ];
}

/** Versión para GitHub Pages: archivos estáticos, sin panel ni base de datos. La arma scripts/pages.mjs. */
const soloWhatsApp = process.env.SOLO_WHATSAPP === "1";

const config: NextConfig = {
  env: { SOLO_WHATSAPP: soloWhatsApp ? "1" : "" },
  ...(soloWhatsApp ? { output: "export", basePath: process.env.RUTA_BASE, trailingSlash: true } : { headers: encabezados }),
  poweredByHeader: false,
  reactStrictMode: true,
  // Sin archivos generados para asistentes de código en el repositorio.
  agentRules: false,
  experimental: { agentUpgrade: false },
  allowedDevOrigins: ["127.0.0.1"],
};

export default config;
