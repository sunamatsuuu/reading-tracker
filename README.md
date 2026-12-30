# reading-tracker

バーコードスキャンで書籍情報を自動取得し、読書履歴を管理するWebアプリ。
ログイン不要・GitHub Pagesで公開されています。

## アプリを開く

📱 **https://sunamatsuuu.github.io/reading-tracker/**

iPhoneのSafariで開き、共有ボタン→「ホーム画面に追加」をするとアプリのように使えます。

## できること

- 📷 裏表紙のISBNバーコードをカメラでスキャン → openBD/Google Booksから書名・著者・概要を自動取得
- ✏️ バーコードが無い本は手入力で登録可能
- 📚 読書ステータス(未読/読書中/読了)・評価・メモの管理
- 🔍 (オプション)自分のAPIキーで動かすAI要約機能 → Web検索であらすじ・目次・評判を整理

## AI要約機能を使う場合(オプション)

このアプリ単体では外部サーバーにAPIキーを置けないため、`worker/` フォルダにあるCloudflare Workersのコードを
各自デプロイして使います。手順は `worker/README.md` を参照してください。

アプリ画面右上の⚙️から、デプロイしたWorkerのURLを登録すると、本の詳細画面に「AIで内容を整理する」ボタンが表示されます。

## 技術メモ

- データは端末のブラウザ(IndexedDB)内のみに保存されます(ログイン不要、他端末とは同期されません)
- 書誌情報の取得はopenBD / Google Books API、AI要約(任意設定)は各自のCloudflare Worker経由でAnthropic APIを呼び出します
