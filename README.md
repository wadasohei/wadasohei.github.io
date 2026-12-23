# サイト管理

## ローカルでの確認方法

1. ZIPを展開し、英語版は `index.html`、日本語版は `ja/index.html` をブラウザで開きます。どちらのページからも言語を切り替えられる。切り替えると、もう一方の言語のページ先頭が開く。
2. 編集しながら確認するには、VS Code の「ファイル → フォルダーを開く」。英語版の `index.html` があるフォルダーを選ぶ。
3. 左側の `index.html` を右クリックし「Open with Live Server」を選ぶ。保存は ⌘S です。公開するまでは手元の表示だけが変わる。

## GitHub Pagesへの反映

1. GitHub Desktopで `wadasohei.github.io` を選び、Fetch origin を押す。必要なら Pull origin も押す。Repository → Show in Finder で保存先を開く。
2. 既存の編集があれば、上書き前に保存する。ZIPの中身をリポジトリの直下にコピーする。英語版の `index.html` と `ja`、`images` が同じ階層に並ぶ仕様に鳴っている。既存フォルダー内に別の画像や記事があれば、フォルダー全体を置き換えずに中のファイルだけを追加・更新すること。
3. GitHub Desktopで変更内容を確認する。Summaryに `Update bilingual homepage and publications` などと入力し、Commit to main → Push origin を押す。
4. 初回はGitHubのリポジトリの Settings → Pages で、Source を Deploy from a branch、ブランチを main、フォルダーを / (root) にして Save を押す。
5. Actions で公開処理が完了したら [英語版](https://wadasohei.github.io/) と [日本語版](https://wadasohei.github.io/ja/) を確認する。

[GitHub Pages 公式ガイド](https://docs.github.com/ja/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 更新するファイル

| ファイル | 編集内容 |
|---|---|
| `index.html` | 英語本文、周期表、研究解説、教育、経歴 |
| `ja/index.html` | 日本語本文と同じ各項目 |
| `publications.js` | 日英共通の論文情報。first は筆頭、coauthor は共著、hayabusa2 ははやぶさ2初期分析（化学分析） |
| `talks.js` | 日英共通の発表情報。researchmapの発表ID、日付、題目、著者、発表先、英語題目（任意） |
| `style.css` | 背景、元素の色、フォント、スマートフォン表示 |
| `site.js` | テーマ切替、元素のポップアップ、論文・発表の表示 |
| `images/profile.webp` | 日英で共有する顔写真 |

筆頭著者3件、共著2件、はやぶさ2初期分析（化学分析）23件を掲載。はやぶさ2の先頭の論文（Kawasaki et al., 2026, Science）は Latest に表示。残りの22件は See also で開けるようにした。[researchmapの論文一覧](https://researchmap.jp/soheiwada/published_papers?limit=50)

Talks & Presentations は[researchmapの講演・口頭発表等](https://researchmap.jp/soheiwada/presentations?limit=50)の共著を含む全18件。初期状態は閉じており、見出しを押すと全件表示される。題目を押すと各登録ページに移動する。

論文や発表はresearchmapと自動同期しない点に注意。更新するときは上記のJSファイルで該当する一覧の先頭行をコピーし、新しい項目を先頭に追加すること。件数は自動で変わる。公開時には `talks.js` も英語版の `index.html` と同じ階層に置きます。

現段階ではCVのリンクはページ内の経歴を表示する。PDFの準備ができたら、`cv.pdf` を英語版と同じ階層に置き、両方のHTML内で `CV (PDF)` を検索する。リンクを囲う `<!--` と `-->` を削除すると経歴欄にPDFリンクが追加される。

周期表の O・Al・Mg は Wada et al. (2020) の解説に、He は Wada et al. (2025, 2026) の解説に移動する。Ti のみ「Coming soon」が表示される。S・I・Xe を押しても画面は変わらない。ダークモードでは S・O・He・I が白、Mg・Al・Ti・Xe が濃青。Wada et al. (2020) の O・Al・Mg は画面幅610px以下で横並び、それ以外では縦並び。研究解説の元素ボックスはダークモードで濃青、ライトモードで薄いグレー。

## 名前と周期表の連動

ローマ字表記の Sohei にマウスを重ねると、周期表の余白に S・O・He・I が Al・Mg と同じ配色で現れる。周期表の4元素のいずれかにマウスを重ねると、対応する1文字だけが強調される。ライトモードでは周期表と同じ反転配色を使う。

スマートフォンでは Sohei をタップして表示可能。再度タップするか、表示の外を押すと閉じる。PC でもクリックで表示を維持でき、Esc キーで閉じられる。色は `style.css` の `--secondary` と `--primary` に連動している。

## Ti・S・I・Xe の解説を追加する

1. 英語版と日本語版のHTMLで、`<article id="helium"` から対応する `</article>` までを複製する。
2. 新しい記事の id を下のリンク先に合わせ、元素ボックスの番号・記号・名称、本文、論文リンクを更新します。メモ：原子番号は Ti が22、S が16、I が53、Xe が54。
3. 記事が完成したら、各HTMLで対応する周期表の button を次のリンクに差し替える。記号ごとに独立して有効化。

```html
<a class="element primary" style="grid-area:3/16" href="#sulfur">S</a>
<a class="element primary" style="grid-area:5/17" href="#iodine">I</a>
<a class="element secondary" style="grid-area:4/4" href="#titanium">Ti</a>
<a class="element secondary" style="grid-area:5/18" href="#xenon">Xe</a>
```

## フォントの設定

Research 冒頭の「形成・輸送・進化」と英語の form・transported・evolve は、両HTMLで `<strong>` に囲み、`style.css` で和文600・欧文500を指定している。

日英両ページの `<head>` で、Adobe Fonts の Web プロジェクト `xww4abr` を JavaScript で読み込む。欧文と和文はこの1つのプロジェクトに入っているので、以前の `xww4abr.css` のリンクは不要。

- 欧文・数字・元素記号には Optima nova LT Pro（`optima-nova-lt-pro`）を使っている。
- 日本語にはヒラギノ角ゴ ProN（`hiragino-kaku-gothic-pron`）を使っている。本文・氏名・科目名は W3（300）、研究の小見出し・強調語は W6（600）。
- `style.css` 冒頭の `--font-body` で欧文書体を和文書体の前に指定し、日本語の文章内でも英数字には欧文書体が適用されるようにしている。

フォントファイル自体は同梱していない点に注意。確認時はインターネットに接続し、ブラウザで開くこと。Adobe Fonts に接続できない場合は端末の代替書体を使用する。Mac で公開前の表示を確認するには、上記の Live Server が便利。
