import { getAllPosts, CATS, fmtDate } from '../lib/posts';
export async function GET() {
  const all = await getAllPosts();
  const data = all.map((p) => {
    const d: any = p.entry.data;
    return {
      c: p.cat,
      cn: CATS[p.cat].name,
      u: p.url,
      t: p.cat === 'kotoba' ? `「${p.title}」` : p.title,
      s: p.cat === 'kotoba' ? [d.speaker, d.source && `『${d.source}』`].filter(Boolean).join('') : p.excerpt,
      d: fmtDate(p.date),
      g: p.tags,
      x: [p.title, d.speaker, d.source, d.summary, d.reading, d.origin, p.plain, p.tags.join(' ')].filter(Boolean).join(' '),
    };
  });
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
