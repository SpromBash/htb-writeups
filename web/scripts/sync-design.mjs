// Copia en web/design-tokens/ la fuente canónica: design-tokens/ del portfolio (repo privado portfolio-web).
// Es el mismo sistema de diseño en las dos webs: portfolio y writeups parecen una sola.
//
//   npm run sync:design             → desde ../../SPROMbash.github.io (carpeta local del portfolio, junto a esta)
//   npm run sync:design -- <ruta>   → desde otra carpeta
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const from = join(resolve(process.argv[2] ?? "../../SPROMbash.github.io"), "design-tokens");
const lf = (s) => s.replace(/\r\n/g, "\n");
for (const name of ["tokens.css", "nav.json"]) {
  const src = lf(readFileSync(join(from, name), "utf8"));
  const dest = new URL(`../design-tokens/${name}`, import.meta.url);
  if (lf(readFileSync(dest, "utf8")) === src) { console.log(`= ${name} al día`); continue; }
  writeFileSync(dest, src);
  console.log(`✓ ${name} actualizado`);
}
