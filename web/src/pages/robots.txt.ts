import type { APIRoute } from "astro";
import { absolute } from "../lib/helpers";

export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\nDisallow: ${absolute("/og/").replace(/^https?:\/\/[^/]+/, "")}\n\nSitemap: ${absolute("/sitemap-index.xml")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
