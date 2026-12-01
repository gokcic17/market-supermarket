# マーケットスーパー市況館｜店内フロアマップ＆35品目経済図鑑

世界の原料・エネルギー・為替（1F）と、日本の株式・業種・国内経済指標（2F）を、スーパーマーケットの「経済構造マップ（固定配置）」「全35品目インデックスリスト」「レジ横ミニクイズ」「詳細経済図鑑」として視覚化する365日自動更新Webアプリケーションです。

---

## 1. 収録ファイル構成（全19ファイル）

```text
.
├── index.html                        # メイン画面（検索避け noindex 設定済み）
├── README.md                         # 本セットアップ手順書
├── .github/
│   └── workflows/
│       └── update_market.yml         # 毎日朝7:23(JST)に自動データ取得するGitHub Actions設定
├── scripts/
│   ├── requirements.txt              # Python依存ライブラリ一覧
│   ├── items_config.py               # 全35品目の定義マスタ（上昇/下落要因・利害関係・歴史・Wikipedia収録）
│   └── fetch_data.py                 # 価格履歴自動取得スクリプト（Yahoo Finance対応）
├── data/
│   ├── market.json                   # 全35品目×365営業日の市況データ（JSON）
│   ├── market_data.js                # ローカル(file://)直接開き用フォールバックJS
│   ├── quiz_master.json              # 経済・市況知識クイズマスタ（18問）
│   └── quiz_master_data.js           # ローカル(file://)直接開き用フォールバックJS
├── styles/
│   ├── base.css                      # 全体配色・ヘッダー・市況ちゃんガイド・切替タブ・キーワード装飾
│   ├── floormap.css                  # 経済理由ラベル付きフロアマップ・全35品目リスト・クイズ装飾
│   └── modal.css                     # 詳細図鑑モーダル（推移グラフ・上昇/下落要因・利害関係・歴史）
└── js/
    ├── mascot.js                     # ペンギン店員マスコット「市況ちゃん」インラインSVG（4表情）
    ├── svg_chart.js                  # 外部ライブラリ不使用のインラインSVG推移グラフ描画
    ├── detail_modal.js               # 詳細図鑑モーダル＆波及マップ連続遷移制御
    ├── floormap_renderer.js          # 全35品目網羅フロアマップ＆全35品目目録描画
    ├── quiz_engine.js                # ライブ相場クイズ＆知識クイズのハイブリッド出題
    └── main.js                       # アプリ初期化・データロード・タブ切替・状態一元管理
```

---

## 2. 既存リポジトリへの上書きアップデート方法

1. `market_supermarket_complete-v3.zip` を展開します。
2. GitHubの既存リポジトリ画面で **「Add file」→「Upload files」** を開きます。
3. 展開した中の `index.html`、`README.md`、`scripts`、`data`、`styles`、`js` をまとめてドラッグ＆ドロップし、**「Commit changes」** を押すと自動上書きされます。
4. **「Actions」** タブから **「Update Market Supermarket Data」** → **「Run workflow」** を1回実行すると、最新のYahoo Finance実データ（35品目分）へ即座に切り替わります。
