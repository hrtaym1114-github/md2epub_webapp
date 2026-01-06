# MD to EPUB Converter
# Node.js + Pandoc Docker Image

FROM node:20-slim

# プロキシ環境でビルドする場合は --build-arg HTTP_PROXY=... で指定
ARG HTTP_PROXY
ARG HTTPS_PROXY
ENV http_proxy=${HTTP_PROXY:-}
ENV https_proxy=${HTTPS_PROXY:-}

# Pandocのインストール
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
    pandoc \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

# 作業ディレクトリ
WORKDIR /app

# package.jsonをコピーして依存関係をインストール
COPY package*.json ./
RUN npm ci --only=production

# アプリケーションコードをコピー
COPY . .

# アップロード・出力ディレクトリ作成
RUN mkdir -p uploads outputs

# 非rootユーザーで実行（セキュリティ向上）
RUN chown -R node:node /app
USER node

# ポート公開
EXPOSE 3000

# ヘルスチェック
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/api/health || exit 1

# アプリケーション起動
CMD ["node", "server.js"]
