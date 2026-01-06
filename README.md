# MD to EPUB Converter

MarkdownファイルをEPUB形式に変換するWebツールです。Pandocを使用して高品質な電子書籍を生成します。

## プロジェクト概要

- **名前**: MD to EPUB Converter
- **目的**: MarkdownファイルからEPUB電子書籍を簡単に生成
- **技術スタック**: Node.js + Express + Pandoc + TailwindCSS

## 機能

### 完成済み機能
- ✅ ドラッグ＆ドロップによるファイルアップロード
- ✅ クリックによるファイル選択
- ✅ Pandocを使用したEPUB変換
- ✅ EPUBメタデータ設定（タイトル、著者、言語）
- ✅ 自動目次生成（--toc）
- ✅ ファイルの自動クリーンアップ
- ✅ プログレス表示
- ✅ レスポンシブUI

### 未実装機能
- 📋 カバー画像の追加
- 📋 複数ファイルの一括変換
- 📋 カスタムCSS適用
- 📋 変換履歴の保存

## URL

- **サンドボックス**: https://3000-ir9art4ymu18jhvallsp4-d0b9e1e2.sandbox.novita.ai

## API エンドポイント

| メソッド | パス | 説明 |
|---------|------|------|
| `GET` | `/` | メインページ（UI） |
| `POST` | `/api/convert` | Markdown → EPUB変換 |
| `GET` | `/api/download/:filename` | EPUBファイルのダウンロード |
| `GET` | `/api/health` | ヘルスチェック |

### 変換API パラメータ

```
POST /api/convert
Content-Type: multipart/form-data

パラメータ:
- file: Markdownファイル（.md, .markdown, .txt）※必須
- title: 書籍タイトル（省略時はファイル名）
- author: 著者名
- language: 言語コード（ja, en, zh, ko）
```

## 使い方

1. ブラウザでアクセス
2. Markdownファイルをドラッグ＆ドロップ、またはクリックして選択
3. オプションでタイトル、著者、言語を設定
4. 「EPUBに変換」ボタンをクリック
5. ダウンロードボタンでEPUBを取得

## 技術詳細

### 依存関係

| パッケージ | バージョン | 用途 |
|-----------|----------|------|
| express | ^4.18.2 | Webサーバー |
| multer | ^1.4.5-lts.1 | ファイルアップロード |
| uuid | ^9.0.1 | ユニークID生成 |
| pandoc | 2.17.1 | ドキュメント変換 |

### ファイル構成

```
webapp/
├── server.js           # Express サーバー
├── public/
│   └── index.html      # フロントエンドUI
├── uploads/            # アップロード一時保存
├── outputs/            # 変換後EPUB保存
├── ecosystem.config.cjs # PM2設定
├── package.json
└── README.md
```

## 制限事項

- ファイルサイズ: 最大10MB
- 対応フォーマット: .md, .markdown, .txt
- アップロードファイルは変換後に自動削除
- 出力ファイルはダウンロード後5秒で削除

## 開発メモ

### ローカル起動

```bash
# サーバー起動
pm2 start ecosystem.config.cjs

# ログ確認
pm2 logs --nostream

# 停止
pm2 stop md-to-epub
```

### 次の開発ステップ

1. カバー画像アップロード機能の追加
2. 複数ファイル対応（章として結合）
3. カスタムスタイルシートの適用
4. EPUB3形式への対応強化

## ライセンス

MIT License

---

*Last Updated: 2026-01-06*
