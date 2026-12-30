import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "node:path";
import fs from "node:fs";
import { createHash } from "node:crypto";

// Include licenses from the actual modules in the distributed browser bundle.
// Do not print local filesystem paths, dependency source, or project secrets.
function thirdPartyNotices(): Plugin {
  return {
    name: "hugepng-third-party-notices",
    generateBundle(_output, bundle) {
      const roots = new Set<string>();
      for (const item of Object.values(bundle)) {
        if (item.type !== "chunk") continue;
        for (const id of Object.keys(item.modules)) {
          const clean = id.replace(/^\0/, "").replace(/\\/g, "/").split("?")[0];
          const matches = [...clean.matchAll(/(?:^|\/)node_modules\/((?:@[^/]+\/)?[^/]+)/g)];
          const match = matches.at(-1);
          if (match && match.index !== undefined) {
            const base = clean.slice(0, match.index + match[0].length);
            if (fs.existsSync(path.join(base, "package.json"))) roots.add(base);
          }
        }
      }
      const entries = new Map<string, { name: string; body: string }>();
      const fallbackDir = path.resolve(__dirname, "third-party-licenses");
      const fallback = JSON.parse(fs.readFileSync(path.join(fallbackDir, "upstream.json"), "utf-8"));
      for (const base of roots) {
        const pkg = JSON.parse(fs.readFileSync(path.join(base, "package.json"), "utf-8"));
        const declared = typeof pkg.license === "string" ? pkg.license : JSON.stringify(pkg.license ?? "UNSPECIFIED");
        const notices = fs.readdirSync(base, { withFileTypes: true }).filter(file => file.isFile() && /^(licen[cs]e|copying|notice|copyright)(\b|[._-])/i.test(file.name));
        let text = notices.map(file => `----- ${file.name} -----\n${fs.readFileSync(path.join(base, file.name), "utf-8")}`).join("\n\n");
        const key = `${pkg.name}@${pkg.version}`;
        if (!text && fallback[key]) {
          const entry = fallback[key];
          const bytes = fs.readFileSync(path.join(fallbackDir, entry.file));
          const digest = createHash("sha256").update(bytes).digest("hex");
          if (digest !== entry.sha256) this.error(`Pinned license digest mismatch for ${key}`);
          text = `Upstream source: ${entry.source}\n${entry.note ? `Provenance: ${entry.note}\n` : ""}\n${bytes.toString("utf-8")}`;
        }
        if (!text) this.error(`No verified license text for ${key}; review before distribution.`);
        entries.set(key, { name: key, body: `### ${key} — ${declared}\n${text}` });
      }
      const sorted = [...entries.values()].sort((a, b) => a.name.localeCompare(b.name));
      this.emitFile({ type: "asset", fileName: "THIRD_PARTY_NOTICES.txt", source: `HugePNG browser bundle — ${sorted.length} distinct third-party package versions\n\nEach dependency remains under its own license. For dual-licensed JSZip, HugePNG uses the MIT option.\n\n${sorted.map(entry => entry.body).join("\n\n")}` });
    },
  };
}

// This release pins a legacy Vite line; never permit a network-exposed dev/preview server.
function loopbackOnly(): Plugin {
  const check = (host: string | boolean | undefined) => {
    if (host !== "127.0.0.1") throw new Error("HugePNG requires a loopback-only server (127.0.0.1). Build static files for hosting.");
  };
  return {
    name: "hugepng-loopback-only",
    configResolved(config) {
      if (config.command === "serve") check(config.server.host);
    },
    configureServer(server) { check(server.config.server.host); },
    configurePreviewServer(server) { check(server.config.preview.host); },
  };
}

export default defineConfig({
  server: { host: "127.0.0.1", port: 8080, strictPort: true, cors: false },
  preview: { host: "127.0.0.1", strictPort: true, cors: false },
  plugins: [loopbackOnly(), react(), thirdPartyNotices()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
});
