# REV Illustrations

[イラスト一覧を開く](https://illustration.rev-c.com/) · [MITライセンス](LICENSE)

ファネル設計、広告、講座販売、受講後のフォローに使えるアイソメトリックイラスト96点。全12カテゴリで、表示中の絵だけがゆっくり動きます。

<img src="illustrations/01-funnel.svg" width="31%" alt="販売ファネル"><img src="illustrations/24-send.svg" width="31%" alt="自動配信"><img src="illustrations/34-calendar.svg" width="31%" alt="面談予約">

## 使い方

1. 一覧でキーワードやカテゴリからイラストを選び、必要ならアクセントカラーを変更します。
2. **Figma用にコピー**で静止SVGをコピーし、Figmaのキャンバスに貼り付けます。SVGを保存してドラッグすることもできます。
3. **コードをコピー**でCSSを含むSVGが取得できます。HTMLに貼り付けるか、SVGファイルとして保存して画像として読み込みます。インラインのスタイルを制限するサイトではCSS部分を許可済みのスタイルシートに移してください。

端末で動きを減らす設定を選ぶと静止画になります。一覧の一時停止ボタンはプレビューだけに適用されます。

## 開発

Node.js 22以降で動作します。外部パッケージのインストールは不要です。

```sh
npm test
npm run build
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

ブラウザで http://127.0.0.1:8080/ を開きます。公開時はHTTPSで配信してください。

- `illustrations/` に元のSVGがあります。固定した台座と動くパーツを分け、各グループの `data-motion` で動作を指定しています。
- `src/motion.js` の `renderSVG` で配色とキーフレームを適用します。第3引数を false にすると静止画を取得できます。
- `src/catalog.json` は番号順の名前、用途、検索語です。`src/catalog.js` は8点ごとの分類と検索を扱います。
- `build.mjs` で静的な一覧を生成します。専用サーバーやデータベースは不要です。

## WebMCP

対応するブラウザで一覧を開くと、読み取り専用の2つのツールを登録します。ブラウザのクリップボードやファイルへは書き込みません。

| ツール | 入力例 | 出力 |
| --- | --- | --- |
| search_illustrations | `{"query":"広告疲れ","limit":8,"offset":0}` | 総件数と素材のID、名称、分類、説明。1回最大24件 |
| get_illustration | `{"id":"73-fatigue","format":"animated","color":"#1468f6"}` | SVG文字列、利用条件。形式は animated または figma |

## 利用条件

コードとイラストはMITライセンスです。商用利用と改変が可能です。配布する際は著作権表示とライセンス文を含めてください。REV-Cの名称、商標、ブランドロゴ（`src/brand.svg`）はライセンスの対象外です。
