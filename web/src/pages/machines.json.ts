// Datos públicos de las máquinas para el portfolio (sprombash.github.io), formato v1.
// El portfolio lo descarga en su build: así la lista de writeups solo se mantiene aquí.
// Solo metadatos del front-matter: nada de flags, hashes, contraseñas ni IPs.
import { absolute } from "../lib/helpers";
import { getMachines } from "../lib/machines";

export async function GET() {
  const machines = await getMachines();
  const body = {
    version: 1,
    generated: new Date().toISOString(),
    site: absolute("/"),
    machines: machines.map((m) => ({
      slug: m.slug, title: m.title, os: m.os, difficulty: m.difficulty, platform: m.platform,
      date: m.dateISO, techniques: m.techniques, url: absolute(`/${m.slug}/`),
    })),
  };
  return new Response(JSON.stringify(body, null, 2), { headers: { "Content-Type": "application/json; charset=utf-8" } });
}
