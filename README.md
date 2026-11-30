# マーケットスーパー市況館（365日自動更新・視覚的コモディティ＆経済マップ）

世界の原料・エネルギー・為替（1F）と、日本の株式・業種・国内経済指標（2F）を、スーパーマーケットの「フロア」「商品棚」「特売・高騰POPシール」「折込チラシ」「レジ横クイズ」に見立てて視覚化するWebアプリケーションです。

---

## 1. フォルダ構成

```text
.
├── index.html                        # メイン画面（検索避け noindex 設定済み）
├── README.md                         # 本セットアップ手順書
├── .github/
│   └── workflows/
│       └── update_market.yml         # 毎日朝7:15(JST)に自動データ取得するGitHub Actions設定
├── scripts/
│   ├── requirements.txt              # Python依存ライブラリ一覧
│   ├── items_config.py               # 全35品目の定義マスタ（追加・編集はここを変更）
│   └── fetch_data.py                 # 価格履歴＆経済ニュースRSS自動取得スクリプト
├── data/
│   ├── market.json                   # 全35品目×365営業日の市況データ（JSON）
│   ├── market_data.js                # ローカル(file://)直接開き用フォールバックJS
│   ├── flyer.json                    # 注目TOP3・週間振り返り・関連ニュースデータ（JSON）
│   ├── flyer_data.js                 # ローカル(file://)直接開き用フォールバックJS
│   ├── quiz_master.json              # 経済・市況知識クイズマスタ（18問）
│   └── quiz_master_data.js           # ローカル(file://)直接開き用フォールバックJS
├── styles/
│   ├── base.css                      # 全体配色・ヘッダー・共通UIスタイル
│   ├── store.css                     # スーパー棚・上段大型カード・POPシール・ヒートマップ
│   ├── modal.css                     # 商品詳細モーダル・SVGグラフ・波及マップ
│   └── extras.css                    # 新聞折込チラシ枠・レジ横クイズコーナー
└── js/
    ├── svg_chart.js                  # 外部ライブラリ不使用のインラインSVG推移グラフ描画
    ├── detail_modal.js               # 商品詳細モーダル＆波及マップ連続遷移制御
    ├── shelf_renderer.js             # 店舗・フロア・期間別の棚＆エンド陳列描画
    ├── flyer_board.js                # 平日・週末切替対応の折込チラシ描画
    ├── quiz_engine.js                # ライブ相場クイズ＆知識クイズのハイブリッド出題
    └── main.js                       # アプリ初期化・データロード・状態管理
```

---

## 2. ローカル環境での動作確認

1. 完全版ZIPを展開します。
2. 展開したフォルダ内の `index.html` をブラウザ（Chrome / Edge / Safari 等）で直接ダブルクリックして開きます。
3. ローカル環境（`file://`）のセキュリティ制限（CORS）を回避する仕組み（`*_data.js`）を組み込んでいるため、サーバーを立てなくてもそのまま画面・グラフ・チラシ・クイズのすべてが動作します。

---

## 3. GitHubを使った365日自動更新＆公開セットアップ手順

PCの電源を切っていても毎日自動で最新価格とニュースを取得し、Web画面を更新する手順です（すべて無料枠で稼働します）。

### Step 1：GitHubアカウントの作成（未登録の場合）
1. [GitHub公式サイト](https://github.com/) にアクセスし、「Sign up」からメールアドレス・パスワード・ユーザー名を設定して無料アカウントを作成します。

### Step 2：リポジトリ（保管庫）の作成
1. GitHubにログイン後、右上の「＋」ボタン →「New repository」をクリックします。
2. **Repository name** に任意の名前（例：`market-supermarket`）を入力します。
3. 公開範囲を選択します。
   - **GitHub Pages（無料・簡単公開）を使う場合：** 「Public」を選択します（`index.html` に検索エンジン避けの `noindex, nofollow` を設定済みです）。
   - **完全非公開にしたい場合：** 「Private」を選択し、後述の「Cloudflare Pages（無料・認証付き）」と連携します。
4. 「Create repository」をクリックして作成します。

### Step 3：ファイル一式のアップロード
1. 作成したリポジトリ画面の「uploading an existing file」をクリックします。
2. 展開したフォルダ内の**全ファイル・全フォルダ**（`.github` フォルダも含む）をドラッグ＆ドロップします。
   - ※ブラウザからドラッグ＆ドロップする際、隠しフォルダ `.github` が漏れないようご注意ください。漏れた場合は「Add file」→「Create new file」でファイル名欄に `.github/workflows/update_market.yml` と入力して中身を貼り付ければ作成できます。
3. 下部の「Commit changes」ボタンを押して保存します。

### Step 4：GitHub Actionsの書き込み権限設定（重要）
自動取得スクリプトが毎日 `data/` フォルダのJSONを上書き保存できるように権限を許可します。
1. リポジトリ上部のタブから **「Settings」** → 左メニューの **「Actions」** → **「General」** を開きます。
2. ページ下部の **「Workflow permissions」** 欄にある **「Read and write permissions」** にチェックを入れ、「Save」をクリックします。

### Step 5：初回手動テスト実行
1. リポジトリ上部の **「Actions」** タブを開きます。
2. 左側のワークフロー一覧から **「Update Market Supermarket Data」** を選択します。
3. 右側の **「Run workflow」** → 緑色の **「Run workflow」** ボタンを押して手動実行します。
4. 1〜2分ほど待ち、緑色のチェックマーク（✓）がつけば成功です。以降は毎日日本時間 07:15（UTC 22:15）に自動実行されます。

### Step 6：Web画面の公開（GitHub Pages）
1. リポジトリの **「Settings」** → 左メニューの **「Pages」** を開きます。
2. **「Build and deployment」** の Source を「Deploy from a branch」にし、Branch を **「main」**（フォルダは `/ (root)`）に設定して「Save」をクリックします。
3. 1〜3分ほど待つと、同じ画面の上部に公開URL（`https://あなたのユーザー名.github.io/market-supermarket/`）が表示されます。スマホやPCでブックマークすれば完了です。

> **【補足】完全非公開（自分専用ログイン認証付き）にしたい場合**
> リポジトリを「Private」で作成し、[Cloudflare Pages](https://pages.cloudflare.com/)（無料）にGitHubアカウントでログインして該当リポジトリを連携します。ビルド設定は不要（フレームワーク：なし、出力ディレクトリ：`/`）でデプロイでき、Cloudflare Zero Trust（Access）の無料枠でメールアドレス認証をかけることで自分以外のアクセスを完全に遮断できます。

---

## 4. 後から品目を追加・変更する方法

品目の追加や表示単位の変更は、`scripts/items_config.py` の `ITEMS_MASTER` リストに辞書を1ブロック追記するだけで完了します（画面側のHTML/CSS/JSを書き換える必要はありません）。

```python
    {
        "id": "nickel",                      # 一意の英語ID
        "name": "ニッケル（非鉄金属）",       # カード表示名
        "short_name": "ニッケル",            # 波及マップ等の短縮名
        "floor": "1F",                       # "1F"（世界・原料）または "2F"（日本・指標）
        "store": "specialty_materials",      # "supermarket" / "specialty_materials" / "specialty_energy" / "specialty_food"
        "category": "産業金属",              # 棚のコーナー名
        "priority": "normal",                # "high"（上段2列大型カード）または "normal"（通常棚）
        "importance": 4,                     # 重要度（1〜5）
        "ticker": "JJN",                     # Yahoo Financeのティッカーシンボル
        "currency": "USD",                   # "USD"（自動で円換算）または "JPY"
        "scale": 1.0,                        # USセント建て銘柄の場合は 0.01 を指定
        "unit_factor": 1.0,                  # 単位換算係数（そのままなら 1.0）
        "unit_label": "円/口",               # 円換算後の表示単位
        "raw_unit_label": "USD",             # 元通貨の表示単位
        "sample_base": 20.0,                 # サンプル生成時の基準値
        "summary": "ステンレス鋼やEV電池に使われる産業金属です。",
        "why_important": "ステンレス建材や電気自動車用バッテリーのコストに直結します。",
        "ripple_to": ["jp_steel", "copper"], # 波及マップでリンクする品目IDリスト
        "keywords": ["ニッケル", "ステンレス", "EV電池"]
    },
```

編集後にGitHubへ保存し、Actionsの「Run workflow」を実行すると即座に新しい棚に並びます。
