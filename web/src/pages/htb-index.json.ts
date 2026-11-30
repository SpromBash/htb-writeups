// Índice de la paleta Ctrl+K (mismo nombre que generaba hooks/machines.py).
// Se descarga una sola vez, al abrir la paleta.
import { url } from "../lib/helpers";
import { site } from "../site";
import { getMachines, techniqueCloud } from "../lib/machines";

export async function GET() {
  const machines = await getMachines();
  const index = [
    ...machines.map((m) => ({
      kind: "Máquinas", label: m.title, url: url(`/${m.slug}/`),
      meta: [m.os, m.difficulty, m.platform].filter(Boolean).join(" · "), keywords: m.techniques.join(" "),
    })),
    ...techniqueCloud(machines).items.map((t) => ({
      kind: "Técnicas", label: t.name, url: `${url("/")}?q=${encodeURIComponent(t.name)}#maquinas`,
      meta: `${t.count} máquina${t.count > 1 ? "s" : ""}`, keywords: "",
    })),
    ...[...site.nav, { label: "Cómo está hecha", href: "/how-it-works/" }].map((n) => ({
      kind: "Secciones", label: n.label, url: url(n.href), meta: "", keywords: "",
    })),
  ];
  return new Response(JSON.stringify(index), { headers: { "Content-Type": "application/json" } });
}
