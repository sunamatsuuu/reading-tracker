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

AIによるWeb検索要約が必要な場合は、ログイン不要のこちらではなく、Claude Artifacts版(別途共有)をご利用ください。

## 技術メモ

- データは端末のブラウザ(IndexedDB)内のみに保存されます(ログイン不要、他端末とは同期されません)
- 外部通信は書誌情報API(openBD, Google Books)のみです
