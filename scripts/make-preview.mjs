// dist/ を、相対リンクだけで動くプレビュー用コピー（preview/）に変換する
import fs from 'node:fs';
import path from 'node:path';
const src = process.argv[2], out = process.argv[3];
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, out, { recursive: true });
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(out).filter((f) => f.endsWith('.html'))) {
  const depth = path.relative(out, path.dirname(f)).split(path.sep).filter(Boolean).length;
  const pre = '../'.repeat(depth) || './';
  let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/(href|src)="\/(?!\/)([^"]*)"/g, (m, a, p) => {
    if (p === '' || p.endsWith('/')) p += 'index.html';
    return `${a}="${pre}${p}"`;
  });
  h = h.replace(/"\/search\.json"/g, `"${pre}search.json"`);
  fs.writeFileSync(f, h);
}
