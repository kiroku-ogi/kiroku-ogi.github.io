// テーマ（タグ）の候補を最新に保つスクリプト。GitHub Actions が保存のたびに実行する。
// 1) 各記事の「新しいテーマ」(newTags) を「テーマ」(tags) に移す
// 2) すべての記事で使われているテーマを集め、Pages CMS の候補一覧（.pages.yml）を書き換える
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const DIRS = ['src/content/kangaeru', 'src/content/kotoba', 'src/content/shiten'];
const CONFIG = '.pages.yml';
const FM = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;

const clean = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((t) => String(t ?? '').trim()).filter(Boolean);
const uniq = (a) => [...new Set(a)];

const count = new Map();
const changed = [];

for (const dir of DIRS) {
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const file = path.join(dir, name);
    const src = fs.readFileSync(file, 'utf8');
    const m = src.match(FM);
    if (!m) continue;
    const doc = YAML.parseDocument(m[1]);
    const tags = clean(doc.get('tags')?.toJSON?.() ?? doc.get('tags'));
    const fresh = clean(doc.get('newTags')?.toJSON?.() ?? doc.get('newTags'));
    const all = uniq([...tags, ...fresh]);
    if (doc.has('newTags')) {
      doc.delete('newTags');
      if (all.length) doc.set('tags', all);
      fs.writeFileSync(file, `---\n${String(doc).trimEnd()}\n---\n` + src.slice(m[0].length));
      changed.push(file);
    }
    for (const t of all) count.set(t, (count.get(t) ?? 0) + 1);
  }
}

// よく使うテーマを上に、同数なら五十音順
const values = [...count.entries()]
  .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ja'))
  .map(([t]) => t);

const cfgSrc = fs.readFileSync(CONFIG, 'utf8');
const cfg = YAML.parseDocument(cfgSrc);
for (const coll of cfg.get('content').items) {
  const fields = coll.get('fields');
  if (!fields) continue;
  for (const f of fields.items) {
    if (f.get('name') !== 'tags') continue;
    const opts = f.get('options', true) ?? cfg.createNode({});
    // 候補が空だとCMSが選択欄を出せないため、仮の候補を1つ置く
    opts.set('values', values.length ? values : ['（まだテーマはありません）']);
    opts.set('multiple', true);
    f.set('options', opts);
  }
}
const out = cfg.toString({ lineWidth: 0 });
if (out !== cfgSrc) {
  fs.writeFileSync(CONFIG, out);
  changed.push(CONFIG);
}
console.log(changed.length ? `更新: ${changed.join(', ')}` : '変更なし');
