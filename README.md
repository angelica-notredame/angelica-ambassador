# angelica-ambassador

アンジェリカ ノートルダムの「アンバサダー登録」「ご紹介」フォーム（AI WING CLUB連動）。

| URL | 中身 |
|---|---|
| `/` | アンバサダー登録（AI WING CLUBモニター登録） |
| `/shokai.html` | ご紹介の入力（紹介するおふたり＋紹介料の振込口座） |

- 画面だけのリポジトリです。お客様のデータはここには入りません
- 送信先は `config.js` の `API_URL`（info@notredame-sakai.com のスプレッドシートに入れた Google Apps Script のウェブアプリ）
- 登録・紹介の保存、書類（モニター登録カード・情報カード・情報手数料申請書）のPDF化とメール送信は Apps Script 側で行います
- GitHub Pages（main ブランチ）で公開：https://angelica-notredame.github.io/angelica-ambassador/
