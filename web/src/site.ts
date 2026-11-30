// Datos del portfolio. Es el ÚNICO sitio donde se cambian nombre, rol, enlaces y herramientas.
import type { SiteConfig } from "./lib/types";

export const site: SiteConfig = {
  lang: "es",
  url: "https://sprombash.github.io",
  base: "/htb-writeups/",
  name: "SpromBash",
  alias: "SPROM",
  // [REVISAR] Rol que buscas: ajústalo con tus palabras (aparece en la portada y en el título).
  role: "Seguridad ofensiva · perfil junior",
  tagline: "Rompo máquinas en laboratorio para aprender a defender sistemas reales",
  description:
    "Portfolio de SpromBash: writeups de Hack The Box documentados paso a paso, con el razonamiento completo, y herramientas propias de enumeración y auditoría.",
  author: "SPROM",
  themeToggle: true,
  defaultTheme: "dark",
  links: {
    github: "https://github.com/SPROMbash",
    linkedin: "https://www.linkedin.com/in/tecen-diaz",
    repo: "https://github.com/SPROMbash/htb-writeups",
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
      status: "En desarrollo · repositorio privado por ahora",
    },
  ],
};
