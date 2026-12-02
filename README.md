# 記録（きろく） — 運用ガイド

日々の思考（かんがえ）、心に残った言葉（ことば）、覚えておきたい概念（してん）を蓄積する個人サイト。

- 仕組み：Astro（静的サイト）＋ Markdown ファイルで記事を管理
- 公開：GitHub Pages（無料） https://kiroku-ogi.github.io/
- 管理画面：Pages CMS（無料・ブラウザだけで記事を追加/編集/削除）

---

## なぜこの構成か

| 方式 | 長所 | 短所 |
| --- | --- | --- |
| WordPress などの管理画面つきCMS | 慣れた操作感 | サーバー代・更新作業・セキュリティ対応が毎年かかる |
| 外部ヘッドレスCMS（microCMS 等） | 管理画面が高機能 | サービス終了・料金改定で記事が人質になる |
| **Markdown ＋ Git ＋ Pages CMS（採用）** | 無料。記事は普通のテキストファイルとして自分の手元に残る。管理画面はブラウザで使える | 初回だけ GitHub の設定が必要 |

何年も続けるなら「記事が自分の持ち物として残ること」がいちばん大事なので、この方式にした。Pages CMS が使えなくなっても、GitHub の画面から直接ファイルを編集すれば同じように更新できる。

---

## 初回の公開手順（約15分）

### 1. GitHub アカウントを作る
https://github.com で無料アカウントを作成。

### 2. リポジトリを作ってファイルを入れる
1. 右上「＋」→「New repository」。名前は例として `kiroku`。Public を選ぶ。
2. 作成後の画面で「uploading an existing file」を選び、このフォルダの中身をすべてドラッグ＆ドロップ（`node_modules` と `dist` は不要）。
   - 隠しフォルダ `.github` と `.pages.yml` も必ず含める（Mac の Finder では ⌘+Shift+. で表示）。
3. 「Commit changes」。

### 3. GitHub Pages を有効にする
リポジトリの「Settings」→「Pages」→ Source を **GitHub Actions** にする。
数分後、「Actions」タブで処理が緑色になれば公開完了。URL は
`https://<ユーザー名>.github.io/kiroku/`
（現在の公開先：組織 `kiroku-ogi` のリポジトリ `kiroku-ogi.github.io` → **https://kiroku-ogi.github.io/** 。リポジトリ名を「組織名.github.io」にすると末尾のパスがなくなる）

### 4. 管理画面（Pages CMS）をつなぐ
1. https://app.pagescms.org を開き、「Sign in with GitHub」。
2. 求められたら Pages CMS の GitHub App をこのリポジトリにインストール。
3. リポジトリを選ぶと、左側に「かんがえ／ことば／してん／めも／プロフィール／サイト設定」が並ぶ。

### 5.（任意）独自ドメイン
ドメインを取得済みなら「Settings」→「Pages」→ Custom domain に入力し、ドメイン会社のDNSに GitHub の指示どおりレコードを追加する。サイト内のURLは自動で切り替わる。

---

## 日々の使い方

1. Pages CMS で棚を選び「Add an entry」。
2. 入力して「Save」。1〜2分後にサイトへ反映。

| 項目 | 説明 |
| --- | --- |
| タイトル | かんがえでは空欄でよい（本文の書き出しが見出しになる） |
| テーマ（これまでのテーマから選ぶ） | 過去に使ったテーマが候補に出る。棚をまたいで同じテーマの記事がつながり、「あわせて読む」にも使われる |
| 新しいテーマ | 候補にないテーマはここに書く。保存すると1分ほどで自動的に上の「テーマ」へ移り、次からは候補に出る（GitHub Actions「テーマ候補の更新」が処理） |
| トップに固定する | トップの「手もとに置いておく」に表示 |
| 下書き | オンにすると公開されない |

### ことばの書き方
- 「ことば」欄には引用文そのものだけを入れる（「」は自動でつく）。
- 出典は書名のみ（『』は自動でつく）。章・ページ・「拙訳」などは「出典の補足」へ。
- 自分の感想は「わたしのメモ」へ。引用とは見た目がはっきり分かれて表示される。

### サンプル記事の削除
最初から入っている記事には `sample: true` がつき、「サンプル」と表示される。Pages CMS で各記事を開き、右上のメニューから Delete で削除する。

### プロフィール
`〔 〕` で囲まれた部分が未記入のプレースホルダー（サイト上で薄く表示される）。書き換えれば通常の文字になる。

---

## 開発者向け

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/ に出力
```

- 記事：`src/content/{kangaeru,kotoba,shiten}/*.md`
- サイト名・紹介文：`src/data/site.json`
- デザイン：`src/styles/global.css`
- 棚の説明文：`src/lib/posts.ts` の `CATS`
