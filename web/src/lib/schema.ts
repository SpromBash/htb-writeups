// Datos estructurados schema.org (JSON-LD) del portfolio.
import { site } from "../site";
import { absolute } from "./helpers";
import type { Machine } from "./machines";

export const person = () => ({
  "@type": "Person",
  "@id": absolute("/#person"),
  name: site.name,
  alternateName: site.alias,
  url: absolute("/about/"),
  sameAs: [site.links.github, site.links.linkedin],
  knowsAbout: ["Penetration testing", "Linux privilege escalation", "Web application security", "Hack The Box"],
});

export const profilePage = () => ({
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: absolute("/about/"),
  mainEntity: person(),
});

export const website = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: `HTB Writeups · ${site.name}`,
  url: absolute("/"),
  author: { "@id": absolute("/#person") },
  inLanguage: site.lang,
});

export const techArticle = (m: Machine) => ({
  "@context": "https://schema.org",
  "@type": "TechArticle",
  headline: `${m.title} — Hack The Box writeup`,
  url: absolute(`/${m.slug}/`),
  datePublished: m.dateISO || undefined,
  inLanguage: "en",
  keywords: [m.os, m.difficulty, ...m.techniques].join(", "),
  author: person(),
  proficiencyLevel: m.difficulty === "Very Easy" || m.difficulty === "Easy" ? "Beginner" : "Expert",
});
