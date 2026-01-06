# MD to EPUB Converter

MarkdownファイルをEPUB形式に変換するWebツールです。Pandocを使用して高品質な電子書籍を生成します。

## 開発の背景

Obsidianで書いたMarkdownノートをKindleでゆっくり読みたい！と思ったのがきっかけです。

変換したEPUBファイルは [Send to Kindle](https://www.amazon.co.jp/sendtokindle) を使えば、簡単にKindleに送れます。長文のメモや技術ノートを電子書籍リーダーで読む体験、おすすめです。

## 🐳 Docker で起動（推奨）

### 必要なもの
- [Docker](https://www.docker.com/products/docker-desktop/) がインストールされていること

### 起動方法

```bash
# 1. プロジェクトディレクトリに移動
cd md-to-epub-converter

# 2. Docker Compose で起動
docker compose up -d

# 3. ブラウザでアクセス
open http://localhost:3000
```

### 停止・再起動

```bash
# 停止
docker compose down

# 再起動
docker compose restart

# ログ確認
docker compose logs -f
```

### イメージの再ビルド（更新時）

```bash
docker compose up -d --build
```

---

## 💻 Docker なしで起動

### 必要なもの
- [Node.js](https://nodejs.org/) v18以上
- [Pandoc](https://pandoc.org/installing.html)

### 起動方法

```bash
# 1. 依存関係インストール
npm install

# 2. サーバー起動
npm start

# 3. ブラウザでアクセス
open http://localhost:3000
```

---

## ✨ 機能

| 機能 | 説明 |
|------|------|
| 📤 ドラッグ＆ドロップ | ファイルを直感的にアップロード |
| 📝 メタデータ設定 | タイトル・著者・言語を指定可能 |
| 📚 自動目次生成 | Pandocの `--toc` オプションで目次を自動生成 |
| 🔄 即時変換 | アップロード後すぐにEPUBをダウンロード |
| 🌐 日本語対応 | 日本語ファイル名も正しく処理 |
| 🧹 自動クリーンアップ | ファイルは変換後に自動削除 |

## 📋 使い方

1. **ブラウザで http://localhost:3000 にアクセス**
2. **Markdownファイルをドラッグ＆ドロップ**（または「クリックして選択」）
3. **オプション設定**（タイトル、著者、言語）
4. **「EPUBに変換」ボタンをクリック**
5. **ダウンロードボタンでEPUBを取得**

## 🔌 API エンドポイント

| メソッド | パス | 説明 |
|---------|------|------|
| `GET` | `/` | メインページ（UI） |
| `POST` | `/api/convert` | Markdown → EPUB変換 |
| `GET` | `/api/download/:filename` | EPUBファイルのダウンロード |
| `GET` | `/api/health` | ヘルスチェック |

### 変換API パラメータ

```bash
# curlでの使用例
curl -X POST \
  -F "file=@sample.md" \
  -F "title=My Book" \
  -F "author=Author Name" \
  -F "language=ja" \
  http://localhost:3000/api/convert
```

## ⚙️ 設定

### ポート変更

`docker-compose.yml` の ports を編集:
```yaml
ports:
  - "8080:3000"  # localhost:8080 でアクセス
```

### データ永続化

変換済みファイルを保持したい場合、`docker-compose.yml` でボリュームを有効化:
```yaml
volumes:
  - ./data/uploads:/app/uploads
  - ./data/outputs:/app/outputs
```

## 📁 ファイル構成

```
md-to-epub-converter/
├── server.js           # Express サーバー
├── public/
│   └── index.html      # フロントエンドUI
├── Dockerfile          # Docker イメージ定義
├── docker-compose.yml  # Docker Compose 設定
├── package.json        # 依存関係
└── README.md           # このファイル
```

## ⚠️ 制限事項

- ファイルサイズ: 最大10MB
- 対応フォーマット: `.md`, `.markdown`, `.txt`
- アップロードファイルは変換後に自動削除
- 出力ファイルはダウンロード後5秒で削除

## 🛠️ 技術スタック

- **バックエンド**: Node.js + Express
- **変換エンジン**: Pandoc
- **フロントエンド**: TailwindCSS + Vanilla JavaScript
- **コンテナ**: Docker

## 📜 ライセンス

MIT License

---

*Last Updated: 2026-01-06*
