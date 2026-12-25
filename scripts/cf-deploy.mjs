#!/usr/bin/env node

import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function resolveCfCli() {
  const require = createRequire(import.meta.url);
  return resolve(dirname(require.resolve("cf/package.json")), "bin/cf");
}

/** Redact workers.dev URLs and Version IDs from deploy logs. */
export function redactDeployOutput(text) {
  return text
    .replaceAll(/https:\/\/\S+\.workers\.dev/gi, "[workers.dev URL redacted]")
    .replaceAll(
      /Current Version ID:\s*\S+/gi,
      "Current Version ID: [redacted]",
    );
}

function pipeRedacted(stream, write) {
  stream.setEncoding("utf8");
  stream.on("data", (chunk) => {
    write(redactDeployOutput(chunk));
  });
}

function main() {
  // Spawn Node + resolved cf entry (no PATH lookup for the executable).
  // --prebuilt: deploy the .cloudflare/output produced by `vite build`.
  const child = spawn(
    process.execPath,
    [resolveCfCli(), "deploy", "--prebuilt", ...process.argv.slice(2)],
    {
      cwd: root,
      env: process.env,
      stdio: ["inherit", "pipe", "pipe"],
    },
  );

  pipeRedacted(child.stdout, (text) => process.stdout.write(text));
  pipeRedacted(child.stderr, (text) => process.stderr.write(text));

  child.on("error", (error) => {
    console.error(error.message);
    process.exit(1);
  });

  child.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exit(code ?? 1);
  });
}

const entry = process.argv[1];
if (entry && import.meta.url === pathToFileURL(resolve(entry)).href) {
  main();
}
