// Plugin rehype: da a los títulos (h1–h6) el MISMO id que generaba MkDocs
// (Python-Markdown, extensión toc, slugify por defecto). Así los enlaces a una sección,
// como /oopsie/#2-foothold, siguen funcionando tras la migración.
// Algoritmo de Python-Markdown:
//   NFKD → quitar no-ASCII → quitar todo salvo [\w\s-] → strip → minúsculas → [-\s]+ → "-"
//   ids repetidos: "x", "x_1", "x_2"…
// Astro respeta los id que ya existen, así que su propio slug no los pisa.

function textOf(node) {
  if (node.type === "text") return node.value;
  return (node.children ?? []).map(textOf).join("");
}

export function pymdSlugify(value) {
  return value
    .normalize("NFKD")
    .replace(/[^\x00-\x7F]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, "-");
}

export default function rehypePymdSlug() {
  return (tree) => {
    const used = new Set();
    const walk = (node) => {
      if (node.type === "element" && /^h[1-6]$/.test(node.tagName)) {
        let id = pymdSlugify(textOf(node)) || "_";
        const base = id;
        for (let i = 1; used.has(id); i++) id = `${base}_${i}`;
        used.add(id);
        node.properties = { ...node.properties, id };
      }
      (node.children ?? []).forEach(walk);
    };
    walk(tree);
  };
}
