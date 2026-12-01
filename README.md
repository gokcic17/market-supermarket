# マーケットスーパー市況館｜店内フロアマップ＆35品目経済図鑑

世界の原料・エネルギー・為替（1F）と、日本の株式・業種・国内経済指標（2F）を、スーパーマーケットの「店内見取り図（フロアマップ）」「全35品目目録」「レジ横ミニクイズ」「詳細経済図鑑」として視覚化する365日自動更新Webアプリケーションです。

---

## 1. 収録ファイル構成

```text
.
├── index.html                        # メイン画面（検索避け noindex 設定済み）
├── README.md                         # 本セットアップ手順書
├── .github/
│   └── workflows/
│       └── update_market.yml         # 毎日朝7:23(JST)に自動データ取得するGitHub Actions設定
├── scripts/
│   ├── requirements.txt              # Python依存ライブラリ一覧
│   ├── items_config.py               # 全35品目の定義マスタ（解説・利害関係・歴史・Wikipedia収録）
│   └── fetch_data.py                 # 価格履歴自動取得スクリプト（Yahoo Finance対応）
├── data/
│   ├── market.json                   # 全35品目×365営業日の市況データ（JSON）
│   ├── market_data.js                # ローカル(file://)直接開き用フォールバックJS
│   ├── quiz_master.json              # 経済・市況知識クイズマスタ（18問）
│   └── quiz_master_data.js           # ローカル(file://)直接開き用フォールバックJS
├── styles/
│   ├── base.css                      # 全体配色・ヘッダー・店舗/フロア/期間コントロールバー
│   ├── floormap.css                  # 店内平面見取り図・全35品目インデックスリスト・クイズ装飾
│   └── modal.css                     # 詳細図鑑モーダル（推移グラフ・利害関係・歴史・波及マップ）
└── js/
    ├── svg_chart.js                  # 外部ライブラリ不使用のインラインSVG推移グラフ描画
    ├── detail_modal.js               # 詳細図鑑モーダル＆波及マップ連続遷移制御
    ├── floormap_renderer.js          # 店内フロアマップ＆全35品目目録描画
    ├── quiz_engine.js                # ライブ相場クイズ＆知識クイズのハイブリッド出題
    └── main.js                       # アプリ初期化・データロード・状態一元管理
```

---

## 2. ローカル環境での動作確認

1. 完全版ZIP（`market_supermarket_complete.zip`）を展開します。
2. 展開したフォルダ内の `index.html` をブラウザ（Chrome / Safari / Edge 等）で直接ダブルクリックして開きます。
3. ローカル環境（`file://`）のCORS制限を回避する `*_data.js` を組み込んでいるため、Webサーバーを立てなくてもそのまま全機能が動作します。

---

## 3. GitHubを使った365日自動更新＆公開セットアップ手順

### Step 1：GitHubアカウントの作成（未登録の場合）
1. [GitHub公式サイト](https://github.com/) にアクセスし、「Sign up」から無料アカウントを作成します。

### Step 2：リポジトリ（保管庫）の作成
1. GitHub右上の「＋」→「New repository」をクリックします。
2. **Repository name** に任意の名前（例：`market-supermarket`）を入力します。
3. **GitHub Pages（無料公開）を使う場合は「Public」**、**完全非公開にしたい場合は「Private」** を選択し、「Create repository」をクリックします（`index.html` には検索エンジン避けの `noindex, nofollow` を設定済みです）。

### Step 3：ファイル一式のアップロード（`.github` フォルダの注意点）
1. リポジトリ画面の「uploading an existing file」から展開した全ファイル・フォルダをアップロードします。
2. **【重要】隠しフォルダ `.github` の確認：**
   OSやブラウザの仕様により、先頭にドットがつく `.github` フォルダはドラッグ＆ドロップ時に無視される場合があります。アップロード後、リポジトリのファイル一覧に `.github` が見当たらない場合は、以下の手順で作成してください。
   - リポジトリ画面右上の **「Add file」→「Create new file」** をクリック
   - ファイル名欄に `.github/workflows/update_market.yml` と入力
   - 同梱の `.github/workflows/update_market.yml` の中身を貼り付けて **「Commit changes」** を押す

### Step 4：GitHub Actionsの書き込み権限設定
1. リポジトリ上部の **「Settings」→「Actions」→「General」** を開きます。
2. 下部の **「Workflow permissions」** で **「Read and write permissions」** を選択し、「Save」をクリックします。

### Step 5：初回手動テスト実行
1. リポジトリ上部の **「Actions」** タブを開き、左側の **「Update Market Supermarket Data」** を選択します。
2. **「Run workflow」** を押して手動実行し、緑色のチェックマーク（✓）がつけば完了です。以降は毎日日本時間 07:23（UTC 22:23）に自動実行されます。

### Step 6：Web画面の公開（GitHub Pages / Cloudflare Pages）
- **GitHub Pages の場合：** 「Settings」→「Pages」で Branch を `main`（フォルダ `/ (root)`）に設定して「Save」すると数分で公開URLが発行されます。
- **完全非公開（ログイン認証付き）にしたい場合：** リポジトリを「Private」にしたうえで [Cloudflare Pages](https://pages.cloudflare.com/)（無料）と連携し、Cloudflare Zero Trust（Access）の無料枠でメール認証をかけると自分専用サイトとして運用できます。

---

## 4. 後から品目を追加・編集する方法

`scripts/items_config.py` の `ITEMS_MASTER` リストに辞書データを1ブロック追記するだけで、見取り図の棚・全品目リスト・詳細図鑑・波及マップへ自動的に反映されます。
