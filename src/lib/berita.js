import { getCollection } from 'astro:content';

// Berita terbit, terbaru dulu.
export async function semuaBerita() {
  const list = await getCollection('berita', ({ data }) => !data.draft);
  return list.sort((a, b) => b.data.tanggal - a.data.tanggal);
}

export const formatTanggal = (d) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
