// Integración de Astro: publica los archivos multimedia de cada máquina
// (machines/<maquina>/video.mp4, poster.jpg, *.vtt…) en /<maquina>/<archivo>.
//  - En la build los copia a dist/<maquina>/.
//  - En `npm run dev` los sirve directamente desde machines/ (sin copiar nada).
// Vídeos SIN git-lfs: GitHub Pages no sirve archivos LFS (knowledge/00 de webforge).
import { readdirSync, existsSync, statSync, mkdirSync, copyFileSync, createReadStream } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const MEDIA = { ".mp4": "video/mp4", ".webm": "video/webm", ".vtt": "text/vtt", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };

function mediaFiles(machinesDir) {
  if (!existsSync(machinesDir)) return [];
  return readdirSync(machinesDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) =>
      readdirSync(join(machinesDir, d.name))
        .filter((f) => MEDIA[extname(f).toLowerCase()])
        .map((f) => ({ slug: d.name, file: f, src: join(machinesDir, d.name, f) })),
    );
}

export default function machineAssets({ machinesDir }) {
  let base = "/";
  return {
    name: "machine-assets",
    hooks: {
      "astro:config:done": ({ config }) => { base = config.base.replace(/\/?$/, "/"); },
      "astro:server:setup": ({ server }) => {
        server.middlewares.use((req, res, next) => {
          const path = decodeURIComponent((req.url ?? "").split("?")[0]);
          if (!path.startsWith(base)) return next();
          const [slug, file, ...rest] = path.slice(base.length).split("/");
          if (!slug || !file || rest.length || !MEDIA[extname(file).toLowerCase()]) return next();
          const src = join(machinesDir, slug, file);
          if (!existsSync(src) || !statSync(src).isFile()) return next();
          res.setHeader("Content-Type", MEDIA[extname(file).toLowerCase()]);
          createReadStream(src).pipe(res);
        });
      },
      "astro:build:done": ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const files = mediaFiles(machinesDir);
        for (const { slug, file, src } of files) {
          mkdirSync(join(out, slug), { recursive: true });
          copyFileSync(src, join(out, slug, file));
        }
        if (files.length) logger.info(`${files.length} archivo(s) multimedia de máquinas copiados`);
      },
    },
  };
}
