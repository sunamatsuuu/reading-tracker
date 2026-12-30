# reading-tracker-proxy (Cloudflare Workers)

読書トラッカーアプリから呼び出す、AI要約用の中継サーバーです。
APIキーはここにだけ保存され、アプリ(ブラウザ側)には渡りません。

## 事前準備

- Node.js がインストールされていること
- Cloudflareアカウント
- Anthropicの APIキー(https://console.anthropic.com で発行)

## デプロイ手順

1. このフォルダに移動
   ```
   cd worker
   ```
2. Wrangler(Cloudflareのデプロイツール)をインストール
   ```
   npm install -g wrangler
   ```
3. Cloudflareにログイン(ブラウザが開くので認証)
   ```
   wrangler login
   ```
4. デプロイ
   ```
   wrangler deploy
   ```
   成功すると `https://reading-tracker-proxy.<あなたのサブドメイン>.workers.dev` のようなURLが表示されます。これを控えてください。
5. APIキーを設定(値を聞かれるので貼り付けてEnter。チャット等に貼らないこと)
   ```
   wrangler secret put ANTHROPIC_API_KEY
   ```

## アプリ側の設定

1. https://sunamatsuuu.github.io/reading-tracker/ を開く
2. 右上の ⚙️ をタップ
3. 手順4で控えたURLを貼り付けて保存

これで本の詳細画面に「AIで内容を整理する」ボタンが使えるようになります。

## 注意事項

- `index.js` 内の `ALLOWED_ORIGIN` は `https://sunamatsuuu.github.io` に固定しています。別のURLで公開する場合はここを書き換えてデプロイし直してください。
- Anthropic APIの利用は従量課金です。使いすぎが心配な場合はAnthropicコンソールで利用上限を設定してください。
- `wrangler.toml` の `ANTHROPIC_MODEL` を環境変数で上書きすると、使用するモデルを変更できます(未設定時は既定モデルを使用)。
