// Configuración del portfolio (se rellena en src/site.ts).
export interface Tool {
  name: string;
  summary: string;        // qué problema resuelve, en una frase
  details: string[];      // 2–4 puntos concretos
  stack: string[];
  repo?: string;          // sin enlace si el repo no es público
  status: string;         // "Estable", "En desarrollo"…
}

export interface SiteConfig {
  lang: string;
  url: string;            // dominio (sin la ruta del repo)
  base: string;           // "/htb-writeups/" (GitHub Pages de proyecto)
  name: string;           // nombre visible
  alias?: string;
  shortName: string;      // nombre corto para la portada
  role: string;           // rol que buscas
  tagline: string;
  description: string;    // meta description
  author: string;         // firma de los writeups
  themeToggle: boolean;
  defaultTheme: "light" | "dark";
  links: { github: string; linkedin: string; repo: string; portfolio: string };
  nav: { label: string; href: string }[];
  tools: Tool[];
}
