// Colección de máquinas: lee directamente machines/<maquina>/README.md (fuera de web/).
// Así los writeups siguen en su sitio y GitHub los muestra igual que antes.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const machines = defineCollection({
  loader: glob({
    pattern: "*/README.md",
    base: "../machines",
    // id = nombre de la carpeta ("oopsie"): así la URL sigue siendo /oopsie/, como en MkDocs
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: z.object({
    title: z.string(),
    tags: z.array(z.string()).default([]),
    date: z.coerce.date().optional(),
    techniques: z.union([z.string(), z.array(z.string())]).optional(),
    // Campos nuevos, todos opcionales: los writeups actuales no hay que tocarlos
    video: z.string().optional(),      // "video.mp4", junto al README
    poster: z.string().optional(),     // "poster.jpg"
    captions: z.string().optional(),   // "video.es.vtt"
    featured: z.boolean().optional(),
  }),
});

export const collections = { machines };
