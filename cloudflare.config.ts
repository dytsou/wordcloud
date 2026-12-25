// Read by @cloudflare/vite-plugin 2.x; it no longer reads wrangler.toml.
export default {
  worker: {
    name: "wordcloud",
    entrypoint: "./src/worker/index.ts",
    compatibilityDate: "2026-09-15",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: [
        "/mcp",
        "/mcp/*",
        "/",
        "/index.html",
        "/view",
        "/view/*",
        "/png",
        "/png/*",
        "/svg",
        "/svg/*",
        "/create",
        "/create/*",
        "/about",
        "/about/*",
        "/zh-Hant/about",
        "/zh-Hant/about/*",
      ],
    },
    observability: {
      enabled: true,
      headSamplingRate: 1,
      logs: { enabled: true, invocationLogs: true, headSamplingRate: 1 },
      traces: { enabled: true, headSamplingRate: 1 },
    },
  },
};
