import { site } from "../site";

/** Ruta interna respetando `base` (/htb-writeups). */
export function url(path = "/"): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export const absolute = (path = "/") => new URL(url(path), site.url).href;

/** Enlace a la rejilla de la portada ya filtrada (mismo formato que la web anterior). */
export function filterUrl(params: Record<string, string>): string {
  return `${url("/")}?${new URLSearchParams(params).toString()}#maquinas`;
}
