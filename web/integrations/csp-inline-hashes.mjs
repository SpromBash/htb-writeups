// Completa la CSP que genera Astro (security.csp) con los scripts que Astro no
// hashea: los `is:inline` y los `define:vars`. Al terminar la build recorre cada
// HTML, calcula el SHA-256 de cada <script> inline ejecutable y, si falta, lo
// añade a script-src de esa página. Así un cambio en esos scripts no rompe la
// web en silencio, y un script inyectado (sin hash) sigue bloqueado.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const META = /(<meta http-equiv="content-security-policy" content=")([^"]*)(")/i;
const SCRIPT = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi;
const DATA_TYPE = /type="application\/(ld\+)?json"/i; // datos, no se ejecutan

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith(".html")) yield path;
  }
}

export function addInlineHashes(html) {
  const meta = html.match(META);
  if (!meta) return html;
  const missing = new Set();
  for (const [, attrs = "", body] of html.matchAll(SCRIPT)) {
    if (/\ssrc=/i.test(attrs) || DATA_TYPE.test(attrs) || !body.trim()) continue;
    const hash = `'sha256-${createHash("sha256").update(body).digest("base64")}'`;
    if (!meta[2].includes(hash)) missing.add(hash);
  }
  if (!missing.size) return html;
  const policy = meta[2].replace(/script-src([^;]*)/, (d) => `${d} ${[...missing].join(" ")}`);
  return html.replace(META, `$1${policy}$3`);
}

export default function cspInlineHashes() {
  return {
    name: "csp-inline-hashes",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        let pages = 0;
        for await (const file of htmlFiles(fileURLToPath(dir))) {
          const html = await readFile(file, "utf8");
          const next = addInlineHashes(html);
          if (next !== html) { await writeFile(file, next); pages++; }
        }
        logger.info(`CSP: hashes de scripts inline añadidos en ${pages} páginas`);
      },
    },
  };
}
