// サイト設定の読み込み。CMSで項目を空にして保存すると項目ごと消えるため、
// どの項目が欠けてもビルドが止まらないよう既定値を補う。
import raw from '../data/site.json';

const r: Record<string, unknown> = raw as any;
const str = (k: string, fallback = '') => (typeof r[k] === 'string' && (r[k] as string).trim() ? (r[k] as string) : fallback);
const num = (k: string, fallback: number) => {
  const n = Number(r[k]);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const site = {
  title: str('title', '記録'),
  titleReading: str('titleReading'),
  tagline: str('tagline'),
  description: str('description', str('tagline', '個人の記録帳')),
  intro: str('intro'),
  author: str('author'),
  copyrightStart: num('copyrightStart', new Date().getFullYear()),
  catText: {
    kangaeru: { desc: str('kangaeruDesc'), long: str('kangaeruLong') },
    kotoba: { desc: str('kotobaDesc'), long: str('kotobaLong') },
    shiten: { desc: str('shitenDesc'), long: str('shitenLong') },
  },
};

export default site;
