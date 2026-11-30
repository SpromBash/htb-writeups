// Compara la web publicada (versión anterior) con la build local (dist/) para
// comprobar que la migración no rompe nada:
//   1. Todas las URLs del sitemap publicado existen en dist/.
//   2. Los id de los títulos (anclas #seccion) de cada writeup son los mismos.
//   3. El texto de cada writeup es el mismo (palabra a palabra).
// Uso (desde web/, tras `npm run build`): node scripts/compare-live.mjs [url-base]
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const LIVE = (process.argv[2] ?? "https://sprombash.github.io/htb-writeups/").replace(/\/?$/, "/");
const DIST = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Z]:)/, "$1");
let errors = 0;
const fail = (msg) => { errors++; console.log(`  ❌ ${msg}`); };

const ENT = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&#x27;": "'", "&nbsp;": " " };
const toText = (html) =>
  html
    .replace(/<a[^>]*class="headerlink"[^>]*>.*?<\/a>/g, "")      // "¶" de MkDocs
    .replace(/<(script|style|button)[\s\S]*?<\/\1>/g, " ")
    // Las etiquetas de bloque separan palabras; las de línea (span del resaltado, code, strong…) no
    .replace(/<\/?(p|li|ul|ol|td|th|tr|table|thead|tbody|h[1-6]|pre|br|div|blockquote|hr|figure|header|section)\b[^>]*>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&[#\w]+;/g, (e) => ENT[e] ?? (e.startsWith("&#") ? String.fromCodePoint(parseInt(e.slice(2).replace(/^x/, "0x"))) : e))
    // "-" sueltos: listas sin línea en blanco previa que Python-Markdown pintaba como texto
    // y CommonMark (Astro, GitHub) pinta como lista. Mismo texto, distinto marcado.
    .split(/\s+/).filter((w) => w && w !== "-");
const ids = (html) => [...html.matchAll(/<h[1-6][^>]*\bid="([^"]+)"/g)].map((m) => m[1]);

// MkDocs publicaba sitemap.xml; Astro publica sitemap-0.xml (desde sitemap-index.xml): se prueban los dos
const getText = async (u) => { const r = await fetch(u); return r.ok ? r.text() : ""; };
const sitemap = (await getText(`${LIVE}sitemap.xml`)) || (await getText(`${LIVE}sitemap-0.xml`));
if (!sitemap) { console.log("❌ No se encontró sitemap.xml ni sitemap-0.xml en la web publicada"); process.exit(1); }
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`Sitemap publicado: ${urls.length} URLs`);

for (const u of urls) {
  const path = u.slice(LIVE.length);
  const file = join(DIST, path, "index.html");
  console.log(`\n/${path}`);
  if (!existsSync(file)) { fail("no existe en la build nueva"); continue; }
  console.log("  ✅ URL conservada");

  const oldHtml = await fetch(u).then((r) => r.text());
  if (!/<article class="md-content__inner/.test(oldHtml) || !/<article class="prose/.test(readFileSync(file, "utf8"))) continue; // solo writeups
  const newHtml = readFileSync(file, "utf8");

  // Anclas: todas las del writeup antiguo deben existir en el nuevo
  const oldArticle = oldHtml.match(/<article class="md-content__inner[\s\S]*?<\/article>/)[0];
  const missing = ids(oldArticle).filter((id) => !ids(newHtml).includes(id));
  if (missing.length) fail(`anclas que ya no existen: ${missing.join(", ")}`);
  else console.log(`  ✅ ${ids(oldArticle).length} anclas idénticas`);

  // Texto: el del artículo antiguo frente a H1 + artículo nuevo
  const oldWords = toText(oldArticle.replace(/<header class="htb-meta"[\s\S]*?<\/header>/, ""));
  const newH1 = newHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1];
  const newWords = [...toText(newH1), ...toText(newHtml.match(/<article class="prose[\s\S]*?<\/article>/)[0])];
  const a = oldWords.join(" "), b = newWords.join(" ");
  if (a === b) console.log(`  ✅ texto idéntico (${oldWords.length} palabras)`);
  else {
    let i = 0; while (i < Math.min(oldWords.length, newWords.length) && oldWords[i] === newWords[i]) i++;
    fail(`el texto difiere en la palabra ${i} de ${oldWords.length}: antes «${oldWords.slice(i, i + 8).join(" ")}» / ahora «${newWords.slice(i, i + 8).join(" ")}»`);
  }
}
console.log(`\n${errors ? `❌ ${errors} problema(s)` : "✅ Migración verificada: URLs, anclas y texto conservados"}`);
process.exit(errors ? 1 : 0);
