# REV Illustrations

[イラスト一覧を開く](https://illustration.rev-c.com/) · [MITライセンス](LICENSE)

ファネル設計、広告、講座販売、受講後のフォローに使えるアイソメトリックイラスト96点。全12カテゴリで、表示中の絵だけがゆっくり動きます。

<img src="illustrations/01-funnel.svg" width="31%" alt="販売ファネル"><img src="illustrations/24-send.svg" width="31%" alt="自動配信"><img src="illustrations/34-calendar.svg" width="31%" alt="面談予約">

## 使い方

1. 初期表示は「シーン別」です。一覧でキーワードやカテゴリからイラストを選び、必要ならアクセントカラーを変更します。
2. **Figma用にコピー**で静止SVGをコピーし、Figmaのキャンバスに貼り付けます。SVGを保存してドラッグすることもできます。
3. **コードをコピー**でCSSを含むSVGが取得できます。HTMLに貼り付けるか、SVGファイルとして保存して画像として読み込みます。インラインのスタイルを制限するサイトではCSS部分を許可済みのスタイルシートに移してください。

端末で動きを減らす設定を選ぶと静止画になります。一覧の一時停止ボタンはプレビューだけに適用されます。

## 題材に合わせた動き

[ステップメール](https://illustration.rev-c.com/#22-sequence)では、先頭の封筒が飛び立つと後ろの二通が一段ずつ進み、新しい一通が最後尾に入ります。[動画編集](https://illustration.rev-c.com/#27-editing)ではクリップを挿入してから再生ヘッドが波形をたどります。アニメーションの実行にJavaScriptは不要です。

### 「生産ライン付き」を選んだ場合

入口から原稿が1枚ずつ供給され、読み取り、プレス、検査、搬出の順に進みます。自動配信なら封筒、講座販売なら教材など、絵に応じて完成品が変わります。搬送と加工を交互に行い、各ステーションが5.2〜6.2秒の同じ周期で次の品を受け渡します。

## 開発

Node.js 22以降で動作します。外部パッケージのインストールは不要です。

```sh
npm test
npm run build
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

ブラウザで http://127.0.0.1:8080/ を開きます。公開時はHTTPSで配信してください。

- `illustrations/` に元のSVGがあります。台座の後に並ぶパスを0から数え、`src/scenes.js` の素材番号ごとに部品の範囲と動きの順番を指定します。パスの並びを変更する場合は該当する範囲も更新してください。
- `src/motion.js` の `renderSVG` で配色とキーフレームを適用します。第3引数を false にすると静止画を取得できます。第4引数はアクセントカラー（例 `#1468f6`）、第5引数は `single`（シーン別、既定）または `line`（生産ライン付き） です。
- `src/conveyor.js` で装置、搬送物と工程のタイミングを設定しています。
- `src/catalog.json` は番号順の名前、用途、検索語です。`src/catalog.js` は8点ごとの分類と検索を扱います。
- `build.mjs` で静的な一覧を生成します。専用サーバーやデータベースは不要です。

## WebMCP

対応するブラウザで一覧を開くと、読み取り専用の2つのツールを登録します。ブラウザのクリップボードやファイルへは書き込みません。

| ツール | 入力例 | 出力 |
| --- | --- | --- |
| search_illustrations | `{"query":"広告疲れ","limit":8,"offset":0}` | 総件数と素材のID、名称、分類、説明。1回最大24件 |
| get_illustration | `{"id":"73-fatigue","format":"animated","variant":"single","color":"#1468f6"}` | SVG文字列、利用条件。形式は animated または figma。variant の既定値は single。line で生産ラインを追加 |

## 利用条件

コードとイラストはMITライセンスです。商用利用と改変が可能です。配布する際は著作権表示とライセンス文を含めてください。REV-Cの名称、商標、ブランドロゴ（`src/brand.svg`）はライセンスの対象外です。

## 検索とAIからの参照

一覧は1ページです。カード左上の番号が各素材への固定リンクです。例として[フォローの自動配信](https://illustration.rev-c.com/#24-send)に直接移動できます。

- [画像サイトマップ](https://illustration.rev-c.com/sitemap.xml) に一覧と2種類の静止SVGを掲載します。
- [素材一覧データ](https://illustration.rev-c.com/catalog.json) にカードへのリンクと各スタイルの静止・アニメーションSVGのURLを収録しています。
- [テキスト一覧](https://illustration.rev-c.com/llms.txt) と[全件の説明](https://illustration.rev-c.com/llms-full.txt) は同じカタログから生成します。これらのファイルは検索結果への掲載やAIによる引用を保証するものではありません。

本番の確認ファイルは配信環境で管理します。IndexNowの公開確認用文字列はビルド時の環境変数 `INDEXNOW_KEY` から指定できます。本番では Git 管理外の `.deployment/` に `indexnow` と Google 発行の確認用 HTML を保存し、配信環境の移行時にも引き継いでください。
