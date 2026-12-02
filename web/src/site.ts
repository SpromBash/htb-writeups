// Datos del portfolio. Es el ÚNICO sitio donde se cambian nombre, rol, enlaces y herramientas.
import type { SiteConfig } from "./lib/types";
// Menú y pie COMPARTIDOS con el portfolio (design-tokens/nav.json, se sincroniza con npm run sync:design)
export { default as shared } from "../design-tokens/nav.json";

export const site: SiteConfig = {
  lang: "es",
  url: "https://sprombash.github.io",
  base: "/htb-writeups/",
  name: "Tecén Díaz Quintana",
  alias: "SPROMbash",
  shortName: "Tecén Díaz",
  role: "Pentester junior",
  tagline: "Rompo máquinas en laboratorio para aprender a defender sistemas reales",
  description:
    "Writeups de Hack The Box de Tecén Díaz Quintana (SPROMbash), documentados paso a paso con el razonamiento completo, y herramientas propias de enumeración y auditoría.",
  author: "Tecén Díaz Quintana",
  themeToggle: true,
  defaultTheme: "dark",
  links: {
    github: "https://github.com/SPROMbash",
    linkedin: "https://www.linkedin.com/in/tecen-diaz",
    repo: "https://github.com/SPROMbash/htb-writeups",
    portfolio: "https://sprombash.github.io/",
  },
  nav: [
    { label: "Máquinas", href: "/#maquinas" },
    { label: "Etiquetas", href: "/tags/" },
    { label: "Herramientas", href: "/tools/" },
    { label: "Sobre mí", href: "/about/" },
  ],
  tools: [
    {
      name: "htb-scaffolder",
      summary: "Prepara una máquina de Hack The Box con un solo comando.",
      details: [
        "Crea el espacio de trabajo (scans, notas, exploits, capturas)",
        "Enumeración nmap en dos fases: barrido completo y -sCV solo en los puertos abiertos",
        "Genera el esqueleto del writeup con puertos, versiones y comandos ya rellenos",
      ],
      stack: ["Python", "nmap", "CLI"],
      repo: "https://github.com/SPROMbash/htb-scaffolder",
      status: "Estable",
    },
    {
      name: "config-audit",
      summary: "Auditoría de configuración de seguridad, solo lectura, para objetivos autorizados.",
      details: [
        "Cabeceras HTTP de seguridad: HSTS, análisis real de CSP, clickjacking, CORS, cookies",
        "TLS: protocolos, cifrados débiles, forward secrecy y certificado",
        "Permisos locales de Linux: SUID/SGID (GTFOBins), sudoers, cron, PATH escribible, SSH",
        "Cada hallazgo con su severidad y cómo corregirlo",
      ],
      stack: ["Python", "TLS", "HTTP", "Linux"],
      repo: "https://github.com/SPROMbash/config-audit",
      status: "Estable",
    },
    {
      name: "swarmhound",
      summary: "Escáner multiagente de vulnerabilidades web para bug bounty autorizado.",
      details: [
        "Recon → enumeración → detección → PoC mínima no destructiva → validación → informe",
        "La seguridad es el núcleo: no envía nada sin un alcance válido y --authorized explícito",
        "Informes para HackerOne/Bugcrowd y SARIF para CI",
      ],
      stack: ["Python", "mypy strict", "Docker", "LLM opcional"],
      status: "En desarrollo · privado",
    },
  ],
};
