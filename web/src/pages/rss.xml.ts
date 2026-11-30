// Feed RSS de writeups (los profesionales del sector los siguen así).
import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { site } from "../site";
import { getMachines } from "../lib/machines";

export async function GET(context: APIContext) {
  const machines = await getMachines();
  return rss({
    title: `HTB Writeups · ${site.name}`,
    description: site.description,
    site: new URL(import.meta.env.BASE_URL, context.site).href,
    items: machines.map((m) => ({
      title: `${m.title} (${m.os} · ${m.difficulty})`,
      link: `${m.slug}/`,
      pubDate: m.date,
      description: m.techniques.join(" · "),
      categories: [m.os, m.difficulty, m.platform, ...m.techniques].filter(Boolean),
    })),
    customData: "<language>es</language>",
  });
}
