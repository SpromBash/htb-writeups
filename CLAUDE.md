# CLAUDE.md — Agente de publicación de htb-writeups

Instrucciones permanentes para Claude Code al trabajar en este repositorio.

## Qué es este repo
`htb-writeups`: colección pública de writeups de máquinas de Hack The Box
(solo Starting Point y máquinas retiradas) + una web construida con Astro
(búsqueda con Pagefind, en `web/`) que se despliega sola en GitHub Pages
mediante GitHub Actions (`.github/workflows/deploy.yml`).

Fuente de verdad única: los archivos en `machines/`. GitHub y la web leen de ahí.

## Estructura
```
htb-writeups/
├── machines/
│   └── <maquina>/
│       ├── README.md       # el writeup (front-matter: title, tags, date, techniques)
│       ├── video.mp4       # opcional: vídeo corto 4:5 (SIN git-lfs, < 100 MiB)
│       └── images/         # capturas de esa máquina
├── web/                    # la web (Astro). Lee machines/ directamente
│   ├── src/site.ts         # nombre, rol, enlaces y herramientas
│   ├── src/lib/machines.ts # front-matter → rejilla, stats, línea de tiempo, etiquetas
│   ├── src/pages/          # portada, writeup, etiquetas, herramientas, sobre mí…
│   └── scripts/compare-live.mjs   # compara URLs/anclas/texto con la web publicada
├── .github/workflows/deploy.yml   # despliegue automático (Node + Astro + Pagefind)
└── CLAUDE.md
```

## Tu tarea principal: añadir un writeup
Cuando el usuario diga "añade el writeup de `<maquina>`" y te dé el contenido
(normalmente ya redactado y revisado en su proyecto de claude.ai):

1. Crea la carpeta `machines/<maquina-en-minusculas>/` con `README.md` e `images/`.
2. Añade al principio del README un front-matter:
   ```yaml
   ---
   title: <Maquina>
   tags:
     - <SO: Windows | Linux>
     - <Dificultad: Very Easy | Easy | Medium | Hard | Insane>
     - <Starting Point | Retired>
   date: <AAAA-MM-DD>          # fecha de publicación (línea de tiempo y badges)
   techniques: <Técnica · Técnica · Técnica>   # se muestra en la tarjeta y en la cadena de ataque
   # opcionales: video: video.mp4 · poster: poster.jpg · captions: video.es.vtt · featured: true
   ---
   ```
3. Pega el writeup tal cual debajo. **No reescribas ni inventes contenido.**
4. **No** edites nada en `web/` para añadir una máquina: la rejilla, las estadísticas,
   las etiquetas y la búsqueda se generan solas desde el front-matter
   (`web/src/lib/machines.ts`). Compila con `cd web && npm run build` para comprobar
   que el front-matter es válido (la build falla si no lo es).
5. Añade una fila a la tabla de máquinas del `README.md` raíz (la más reciente arriba).
5b. Escribe la demo del portfolio: en `../SPROMbash.github.io/src/data/demos.ts` añade
   `<slug>: [...]` con 4-5 pasos (en español, como `cap`/`unified`): comandos (`p`), salida
   (`m`), comentarios didácticos `# …` (`m`), aciertos `✓` (`o`) y fallos reales `✗` (`f`).
   Sin IPs (`$TARGET`/`$TUN0`), flags ni credenciales (`███`). Si no se hace, el portfolio
   genera una automática desde este README (en inglés y menos didáctica).
6. Muéstrame el `git diff`. Con mi OK explícito, haz commit y push.
7. El push dispara GitHub Actions y la web se actualiza sola en 1-2 min.

## Reglas de seguridad (innegociables)
- **Nunca** subas flags, hashes, contraseñas ni IPs reales: usa `<REDACTED>`
  o describe la ubicación. Solo contenido de Starting Point o máquinas retiradas.
- **Nunca** hagas `push` ni cambies la visibilidad de un repo sin mi aprobación.
- Nunca subas `.ovpn`, `.env` ni secretos (ya están en `.gitignore`).
- Antes de un cambio grande, explícame qué vas a tocar y por qué.
- Cambios pequeños, verificables y reversibles. Si hay duda, pregunta.

## Git
- Rama de trabajo: `main`.
- Mensajes de commit claros y en imperativo, p. ej.:
  `Add Responder writeup` / `Update machines index`.
- Comprueba `git status` y `git diff` antes de cada commit; enséñamelos.

## Dónde se crean los writeups
Los writeups se redactan y se revisan en el proyecto de claude.ai
("HTB WRITEUPS"), que tiene la plantilla, la base de conocimiento y el control
de calidad. Aquí, tu papel es **publicarlos y mantener la web**, no generarlos
desde cero salvo que te lo pida expresamente.
