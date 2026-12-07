// Sincroniza web/design-tokens/ con la fuente canónica (repo SPROMbash.github.io/design-tokens/).
// Es el mismo sistema de diseño en las dos webs: portfolio y writeups parecen una sola.
//
//   npm run sync:design                          → descarga de GitHub y sobrescribe la copia
//   npm run sync:design -- --local ../../SPROMbash.github.io → copia desde una carpeta local
//   npm run sync:design -- --check               → solo compara (lo usa el CI): avisa si difieren, no falla
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const FILES = ["tokens.css", "nav.json"];
const RAW = "https://raw.githubusercontent.com/SpromBash/SpromBash.github.io/main/design-tokens/";
const here = new URL("../design-tokens/", import.meta.url);
const args = process.argv.slice(2);
const li = args.indexOf("--local");
const check = args.includes("--check");

async function source(name) {
  if (li > -1) return readFileSync(join(resolve(args[li + 1] ?? "../../SPROMbash.github.io"), "design-tokens", name), "utf8");
  const res = await fetch(RAW + name, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  return res.text();
}

let differs = 0;
for (const name of FILES) {
  let src;
  try { src = await source(name); } catch (e) {
    // Sin red o repo aún no publicado: no bloquea nada, solo avisa
    console.log(`${check ? "::warning::" : ""}No se pudo leer la fuente de ${name} (${e.message}); se mantiene la copia actual`);
    continue;
  }
  const dest = new URL(name, here);
  const cur = existsSync(dest) ? readFileSync(dest, "utf8") : "";
  const norm = (s) => s.replace(/\r\n/g, "\n");
  if (norm(cur) === norm(src)) { console.log(`= ${name} al día`); continue; }
  differs++;
  if (check) console.log(`::warning::design-tokens/${name} difiere de la fuente canónica: ejecuta npm run sync:design`);
  else { writeFileSync(dest, src); console.log(`✓ ${name} actualizado`); }
}
if (!check && differs === 0) console.log("Nada que actualizar.");
