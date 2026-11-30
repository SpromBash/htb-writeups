// Sustituye a hooks/machines.py: normaliza el front-matter de cada máquina y calcula
// los resúmenes (estadísticas, línea de tiempo, matriz, técnicas) en la build.
import { getCollection, type CollectionEntry } from "astro:content";

export const OS_VALUES = ["Linux", "Windows", "FreeBSD", "OpenBSD", "Android", "Other"] as const;
export const DIFFICULTIES = ["Very Easy", "Easy", "Medium", "Hard", "Insane"] as const;
export const PLATFORMS = ["Starting Point", "Retired"] as const;
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export const DIFF_CLASS: Record<string, string> = {
  "Very Easy": "very-easy", Easy: "easy", Medium: "medium", Hard: "hard", Insane: "insane",
};

export interface Machine {
  slug: string;
  title: string;
  os: string;
  difficulty: string;
  diffClass: string;
  platform: string;
  date?: Date;
  dateISO: string;
  dateLabel: string;
  month: string;
  techniques: string[];
  readingMinutes: number;
  featured: boolean;
  entry: CollectionEntry<"machines">;
}

const pick = (tags: string[], allowed: readonly string[]) =>
  allowed.find((a) => tags.some((t) => t.toLowerCase() === a.toLowerCase()));

/** Minutos de lectura: ~200 palabras/min, sin contar los bloques de código. */
function readingTime(body = ""): number {
  const prose = body.replace(/```[\s\S]*?```/g, " ").replace(/`[^`]*`/g, " ");
  const words = prose.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function toMachine(entry: CollectionEntry<"machines">): Machine {
  const { title, tags, date, techniques, featured } = entry.data;
  const difficulty = pick(tags, DIFFICULTIES) ?? "Unknown";
  const tech = Array.isArray(techniques) ? techniques : (techniques ?? "").split("·");
  return {
    slug: entry.id,
    title,
    os: pick(tags, OS_VALUES) ?? "Other",
    difficulty,
    diffClass: DIFF_CLASS[difficulty] ?? "unknown",
    platform: pick(tags, PLATFORMS) ?? "",
    date,
    dateISO: date ? date.toISOString().slice(0, 10) : "",
    dateLabel: date ? `${date.getUTCDate()} ${MESES[date.getUTCMonth()]} ${date.getUTCFullYear()}` : "",
    month: date ? date.toISOString().slice(0, 7) : "",
    techniques: tech.map((t) => t.trim()).filter(Boolean),
    readingMinutes: readingTime(entry.body),
    featured: featured ?? false,
    entry,
  };
}

/** Todas las máquinas, más recientes primero (y por título si empatan). */
export async function getMachines(): Promise<Machine[]> {
  const all = (await getCollection("machines")).map(toMachine);
  return all.sort((a, b) => b.dateISO.localeCompare(a.dateISO) || a.title.localeCompare(b.title));
}

export function breakdown(machines: Machine[], key: "os" | "difficulty" | "platform", order: readonly string[]) {
  const counts = new Map<string, number>();
  for (const m of machines) if (m[key]) counts.set(m[key], (counts.get(m[key]) ?? 0) + 1);
  const names = [...order.filter((o) => counts.has(o)), ...[...counts.keys()].filter((k) => !order.includes(k)).sort()];
  return names.map((name) => ({
    name,
    count: counts.get(name)!,
    pct: machines.length ? Math.round((counts.get(name)! * 1000) / machines.length) / 10 : 0,
    diffClass: DIFF_CLASS[name] ?? "unknown",
  }));
}

/** Técnicas con su frecuencia y un nivel 1–4 para la nube. */
export function techniqueCloud(machines: Machine[], limit = 60) {
  const counts = new Map<string, number>();
  for (const m of machines) for (const t of m.techniques) counts.set(t, (counts.get(t) ?? 0) + 1);
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit);
  const max = top[0]?.[1] ?? 1;
  return {
    total: counts.size,
    items: top
      .map(([name, count]) => ({ name, count, level: 1 + Math.round((3 * (count - 1)) / Math.max(max - 1, 1)) }))
      .sort((a, b) => a.name.localeCompare(b.name, "es")),
  };
}

/** Línea de tiempo: por mes (≤ 12 meses), trimestre (≤ 4 años) o año. Incluye los periodos a cero. */
export function timeline(machines: Machine[]) {
  const months = machines.map((m) => m.month).filter(Boolean).sort();
  if (!months.length) return { unit: "", buckets: [] as { key: string; label: string; sub: string; full: string; count: number }[], max: 0 };
  const [y0, m0] = months[0].split("-").map(Number);
  const [y1, m1] = months.at(-1)!.split("-").map(Number);
  const span = (y1 - y0) * 12 + (m1 - m0) + 1;
  type B = { key: string; label: string; sub: string; full: string };
  let unit: string, keys: B[], keyOf: (m: string) => string;
  if (span <= 12) {
    unit = "mes"; keyOf = (m) => m; keys = [];
    for (let y = y0, mo = m0, i = 0; y < y1 || (y === y1 && mo <= m1); i++) {
      keys.push({ key: `${y}-${String(mo).padStart(2, "0")}`, label: MESES[mo - 1], sub: i === 0 || mo === 1 ? String(y) : "", full: `${MESES[mo - 1]} ${y}` });
      [y, mo] = mo === 12 ? [y + 1, 1] : [y, mo + 1];
    }
  } else if (span <= 48) {
    unit = "trimestre"; keyOf = (m) => `${m.slice(0, 4)}-T${Math.floor((Number(m.slice(5)) - 1) / 3) + 1}`; keys = [];
    const q1 = Math.floor((m1 - 1) / 3) + 1;
    for (let y = y0, q = Math.floor((m0 - 1) / 3) + 1, i = 0; y < y1 || (y === y1 && q <= q1); i++) {
      keys.push({ key: `${y}-T${q}`, label: `T${q}`, sub: i === 0 || q === 1 ? String(y) : "", full: `T${q} ${y}` });
      [y, q] = q === 4 ? [y + 1, 1] : [y, q + 1];
    }
  } else {
    unit = "año"; keyOf = (m) => m.slice(0, 4); keys = [];
    for (let y = y0; y <= y1; y++) keys.push({ key: String(y), label: String(y), sub: "", full: String(y) });
  }
  const counts = new Map<string, number>();
  for (const m of months) counts.set(keyOf(m), (counts.get(keyOf(m)) ?? 0) + 1);
  const buckets = keys.map((k) => ({ ...k, count: counts.get(k.key) ?? 0 }));
  return { unit, buckets, max: Math.max(...buckets.map((b) => b.count)) };
}

/** Matriz SO × dificultad con nivel 0–4 de intensidad. */
export function matrix(machines: Machine[]) {
  const oses = breakdown(machines, "os", OS_VALUES);
  const diffs = breakdown(machines, "difficulty", DIFFICULTIES);
  const count = (o: string, d: string) => machines.filter((m) => m.os === o && m.difficulty === d).length;
  const max = Math.max(0, ...oses.flatMap((o) => diffs.map((d) => count(o.name, d.name))));
  return {
    diffs,
    rows: oses.map((o) => ({
      os: o.name,
      cells: diffs.map((d) => { const c = count(o.name, d.name); return { difficulty: d.name, count: c, level: max ? Math.round((4 * c) / max) : 0 }; }),
    })),
  };
}
