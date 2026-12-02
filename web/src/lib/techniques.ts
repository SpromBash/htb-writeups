// Áreas de las técnicas, para agrupar la portada como una matriz de habilidades.
// Una técnica nueva que no esté aquí sale en "Otras": añádela a su área.
export const AREAS: { area: string; techniques: string[] }[] = [
  { area: "Web", techniques: ["IDOR", "Cookie tampering", "LFI", "Vhosts", "SQLi PostgreSQL", "PHP reverse shell", "PHP webshell"] },
  { area: "Windows", techniques: ["captura NTLM", "WinRM"] },
  { area: "Escalada en Linux", techniques: ["SUID PATH hijacking", "sudo vi (GTFOBins)"] },
  { area: "Servicios y nube", techniques: ["FTP anónimo", "S3 bucket misconfig"] },
  { area: "Cracking", techniques: ["ZIP/MD5 cracking"] },
];

export function groupByArea<T extends { name: string }>(items: T[]) {
  const groups = AREAS.map((a) => ({ area: a.area, items: items.filter((i) => a.techniques.includes(i.name)) }));
  const known = new Set(AREAS.flatMap((a) => a.techniques));
  groups.push({ area: "Otras", items: items.filter((i) => !known.has(i.name)) });
  return groups.filter((g) => g.items.length > 0);
}
