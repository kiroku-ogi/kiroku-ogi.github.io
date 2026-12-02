import { getCollection, type CollectionEntry } from 'astro:content';
import site from './site';

export type Cat = 'kangaeru' | 'kotoba' | 'shiten';

export const CATS: Record<Cat, { name: string; mark: string; desc: string; long: string }> = {
  kangaeru: {
    name: 'かんがえ',
    mark: '考',
    desc: '日々の思考、気づき、ふとした疑問。',
    long: '日々の暮らしや仕事のなかで考えたこと、気づいたこと、まだ答えの出ない疑問。完成した文章も、書きかけの断片も、同じ棚に並べていきます。',
  },
  kotoba: {
    name: 'ことば',
    mark: '言',
    desc: '心に残った言葉と、その余韻。',
    long: '本や映画、会話のなかで出会い、心に残った言葉を集めています。引用はそのままに、出典を添えて。その下に、自分が受けとったものを短く書きとめます。',
  },
  shiten: {
    name: 'してん',
    mark: '視',
    desc: '覚えておきたい概念と、物の見方。',
    long: '物事を捉えるための概念、考え方、思考の道具。あとから自分で読み返し、使えるように、自分のことばで整理しておくための棚です。',
  },
};

// 棚の説明文は CMS の「サイト設定」から上書きできる
for (const c of Object.keys(CATS) as Cat[]) {
  const t = site.catText[c];
  if (t.desc) CATS[c].desc = t.desc;
  if (t.long) CATS[c].long = t.long;
}

export const CAT_ORDER: Cat[] = ['kangaeru', 'kotoba', 'shiten'];

export interface Post {
  cat: Cat;
  id: string;
  url: string;
  title: string;
  hasTitle: boolean;
  date: Date;
  tags: string[];
  featured: boolean;
  sample: boolean;
  excerpt: string;
  plain: string;
  entry: CollectionEntry<Cat>;
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const u = (p: string) => `${BASE}${p.startsWith('/') ? p : '/' + p}`;

export function plainText(md: string = ''): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`~]/g, '')
    .replace(/^\s*[-+]\s+/gm, '')
    .replace(/\[\^[^\]]+\]:?/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n).trimEnd() + '…' : s);

function toPost(cat: Cat, e: any): Post {
  const d = e.data;
  const plain = plainText(e.body);
  let title: string;
  let hasTitle = true;
  if (cat === 'kotoba') {
    title = d.quote;
  } else if (d.title) {
    title = d.title;
  } else {
    hasTitle = false;
    title = clip(plain.split(/[。！？\n]/)[0] || plain, 32);
  }
  return {
    cat,
    id: e.id,
    url: u(`/${cat}/${e.id}/`),
    title,
    hasTitle,
    date: d.date,
    tags: [...new Set([...(d.tags ?? []), ...(d.newTags ?? [])])],
    featured: d.featured,
    sample: d.sample,
    excerpt: clip(cat === 'shiten' && d.summary ? d.summary : plain, 96),
    plain,
    entry: e,
  };
}

const byDate = (a: Post, b: Post) => b.date.getTime() - a.date.getTime();

export async function getPosts(cat: Cat): Promise<Post[]> {
  const list = await getCollection(cat, ({ data }: any) => !(import.meta.env.PROD && data.draft));
  return list.map((e: any) => toPost(cat, e)).sort(byDate);
}

export async function getAllPosts(): Promise<Post[]> {
  const all = await Promise.all(CAT_ORDER.map(getPosts));
  return all.flat().sort(byDate);
}

export function related(post: Post, all: Post[], n = 3): Post[] {
  const set = new Set(post.tags);
  return all
    .filter((p) => !(p.cat === post.cat && p.id === post.id))
    .map((p) => ({ p, score: p.tags.filter((t) => set.has(t)).length * 10 + (p.cat === post.cat ? 1 : 0) }))
    .filter((x) => x.score >= 10)
    .sort((a, b) => b.score - a.score || byDate(a.p, b.p))
    .slice(0, n)
    .map((x) => x.p);
}

export function tagCounts(all: Post[]): [string, number][] {
  const m = new Map<string, number>();
  for (const p of all) for (const t of p.tags) m.set(t, (m.get(t) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ja'));
}

export function groupByYear(list: Post[]): [number, Post[]][] {
  const m = new Map<number, Post[]>();
  for (const p of list) {
    const y = p.date.getFullYear();
    if (!m.has(y)) m.set(y, []);
    m.get(y)!.push(p);
  }
  return [...m.entries()].sort((a, b) => b[0] - a[0]);
}

const pad = (n: number) => String(n).padStart(2, '0');
export const fmtDate = (d: Date) => `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fmtMonthDay = (d: Date) => `${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
export const tagUrl = (t: string) => u(`/tags/${encodeURIComponent(t)}/`);
