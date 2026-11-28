import rss from '@astrojs/rss';
import site from '../data/site.json';
import { getAllPosts, CATS } from '../lib/posts';
export async function GET(context: any) {
  const all = await getAllPosts();
  return rss({
    title: site.title,
    description: site.description,
    site: context.site,
    items: all.slice(0, 50).map((p) => ({
      title: `${CATS[p.cat].name}｜${p.cat === 'kotoba' ? `「${p.title}」` : p.title}`,
      pubDate: p.date,
      description: p.excerpt,
      link: p.url,
    })),
    customData: '<language>ja</language>',
  });
}
