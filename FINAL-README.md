# 3Q 最終課題 — マイTODO

Firebase Authentication と Cloud Firestore を使用した、ユーザーごとの TODO アプリです。

## 起動

```sh
npm ci
npm run dev
```

`index.html` からサインインすると `todo.html` に移動します。新規登録も利用できます。

## 実装内容

- メールアドレス・パスワードによるサインイン、メール表示、サインアウト
- TODO の追加、タイトル編集、完了チェック、削除
- 「全て」「未完了」「完了」の切り替え時に Firestore クエリを再実行
- `todo/{uid}/items/{id}` にユーザー別で保存
- `onSnapshot` によるリアルタイム同期
- 作成日時の降順表示、表示件数、空表示・通信エラーの案内
- 空白のみのタイトルを拒否し、タイトルは200文字まで

## データ構造

- `title`: 文字列
- `checked`: 完了状態（boolean）
- `time`: 作成日時（serverTimestamp）

フィルターは `where('checked', '==', ...)` でサーバー側に問い合わせ、取得した結果を画面側で日時順に並べます。複合インデックスは不要です。

## セキュリティ

`firestore.rules` に所有者 UID の確認、フィールドと型の検証、作成日時の変更禁止を定義しています。ルールは Firebase コンソールに公開して初めて適用されます。古い授業の練習データは削除しませんが、このルールでは TODO 以外の読み書きは許可しません。

Firebase のウェブ用設定は公開クライアント用です。動作確認用アカウントのパスワードはリポジトリに入れず、提出用テキストだけで管理します。

## GitHub Pages

`npm run build` 後の `dist` の内容を `docs` にコピーし、GitHub Pages の公開元を `main /docs` に設定します。ソースを更新した場合もビルドとコピーが必要です。

```sh
npm run build
```

## 元の授業課題

`memo.html`、`memo-alt.html`、Firestore 練習ページはそのまま残しています。ログイン後の遷移先を最終課題の `todo.html` に変更しました。
