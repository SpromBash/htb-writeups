// Configuración de Astro. Todo es estático (HTML generado en la build).
import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import tailwindcss from "@tailwindcss/vite";
import rehypePymdSlug from "./src/lib/rehype-pymd-slug.mjs";
import rehypeStripH1 from "./src/lib/rehype-strip-h1.mjs";
import machineAssets from "./integrations/machine-assets.mjs";
import cspInlineHashes from "./integrations/csp-inline-hashes.mjs";

export default defineConfig({
  site: "https://sprombash.github.io",
  base: "/htb-writeups",          // GitHub Pages de proyecto: sprombash.github.io/htb-writeups/
  trailingSlash: "ignore",
  integrations: [
    sitemap({ filter: (page) => !page.includes("/og/") }),
    machineAssets({ machinesDir: fileURLToPath(new URL("../machines", import.meta.url)) }),
    cspInlineHashes(),   // tras security.csp: hashes de los scripts is:inline / define:vars
  ],
  markdown: {
    // Resaltado de código en la build (Shiki): cero JS en el navegador.
    // Dos temas; global.css elige uno u otro según data-theme.
    shikiConfig: {
      // Elegidos midiendo el contraste de todos los colores de código de los writeups:
      // los únicos que superan 4,5:1 (WCAG AA) sobre los fondos del estilo grafito.
      themes: { light: "github-light-high-contrast", dark: "github-dark-default" },
      defaultColor: false,
      wrap: false,
    },
    // Procesador clásico (remark/rehype) para poder usar plugins propios.
    //  - Primero los ids (incluido el del H1, para que los duplicados se numeren igual que en MkDocs),
    //    después se quita el H1 del cuerpo.
    //  - smartypants: false → no cambia "--" ni comillas: el texto se ve igual que en MkDocs.
    processor: unified({ rehypePlugins: [rehypePymdSlug, rehypeStripH1], smartypants: false }),
  },
  vite: { plugins: [tailwindcss()] },
  // Content-Security-Policy como <meta> (GitHub Pages no permite cabeceras propias).
  // Astro añade el hash de cada <script> de la página a script-src: un script
  // inyectado no tendría hash y el navegador no lo ejecutaría.
  //  - 'wasm-unsafe-eval': Pagefind (buscador) usa WebAssembly; no permite eval() de JS.
  //  - style-src 'unsafe-inline': Shiki colorea el código con atributos style=""
  //    (limitación conocida de Astro CSP). Los estilos no ejecutan código.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self' data:",   // Vite incrusta en el CSS las fuentes pequeñas
        "connect-src 'self'",
        "media-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: { resources: ["'self'", "'wasm-unsafe-eval'"] },
      styleDirective: { resources: ["'self'", "'unsafe-inline'"] },
    },
  },
});
