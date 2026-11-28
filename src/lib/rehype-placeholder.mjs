// 本文中の〔…〕を「未記入」の印として薄く表示する小さなプラグイン
export default function rehypePlaceholder() {
  const RE = /〔[^〕]*〕/g;
  const walk = (node) => {
    if (!node.children) return;
    const next = [];
    for (const child of node.children) {
      if (child.type === 'text' && RE.test(child.value)) {
        RE.lastIndex = 0;
        let last = 0;
        let m;
        while ((m = RE.exec(child.value))) {
          if (m.index > last) next.push({ type: 'text', value: child.value.slice(last, m.index) });
          next.push({
            type: 'element',
            tagName: 'span',
            properties: { className: ['ph'], title: '未記入（あとで書きかえる）' },
            children: [{ type: 'text', value: m[0] }],
          });
          last = m.index + m[0].length;
        }
        if (last < child.value.length) next.push({ type: 'text', value: child.value.slice(last) });
      } else {
        walk(child);
        next.push(child);
      }
    }
    node.children = next;
  };
  return (tree) => walk(tree);
}
