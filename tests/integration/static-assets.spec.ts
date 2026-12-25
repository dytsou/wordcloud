import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import cloudflareConfig from "../../cloudflare.config";

const root = resolve(import.meta.dirname, "../..");
const worker = cloudflareConfig.worker;
const packageJson = JSON.parse(
  readFileSync(resolve(root, "package.json"), "utf8"),
) as { scripts?: Record<string, string> };

describe("Static Assets shell", () => {
  it("mounts the MCP Worker beside the SPA without storage bindings", () => {
    expect(worker.entrypoint).toBe("./src/worker/index.ts");
    expect(worker.assets.notFoundHandling).toBe("single-page-application");
    expect(worker.assets.runWorkerFirst).toEqual([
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
    ]);
    expect(JSON.stringify(worker)).not.toMatch(
      /durable_objects|kv_namespaces|d1_databases|r2_buckets/,
    );
  });

  it("enables sampled invocation logs and traces", () => {
    expect(worker.observability).toMatchObject({
      enabled: true,
      logs: { enabled: true, invocationLogs: true, headSamplingRate: 1 },
      traces: { enabled: true, headSamplingRate: 1 },
    });
  });

  it("exposes the planned local verification scripts", () => {
    expect(packageJson.scripts).toMatchObject({
      build: "vite build",
      typecheck: "tsc -b --pretty false",
      "test:integration": "vitest run tests/integration",
      "wrangler:dry-run": "cf deploy --prebuilt --dry-run",
      "deploy:release": "node scripts/deploy.mjs",
      "deploy:github": "node scripts/deploy.mjs --github",
    });
  });
});
