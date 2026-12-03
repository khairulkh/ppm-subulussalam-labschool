import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Konten = file .md di src/content/<koleksi>/. Tambah berita cukup tambah 1 file .md.
const berita = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/berita' }),
  schema: z.object({
    judul: z.string(),
    tanggal: z.coerce.date(),
    ringkasan: z.string(),
    cover: z.string().optional(),      // path di public/, mis. images/berita/slug-cover.webp
    coverAlt: z.string().optional(),
    kategori: z.string().default('Berita'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { berita };
