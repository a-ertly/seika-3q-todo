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


---

## 過去の課題記録

# Firebase Authentication

按教材制作的简单日语三页面认证练习。

启动：在本文件夹执行 npm run dev。

- index.html + src/main.js：登录，成功后进入 todo.html（最终课题）。
- sign-up.html + src/sign-up.js：邮箱密码注册，成功后进入 todo.html（最终课题）。
- user.html + src/user.js：显示邮箱、退出；未登录自动回到 index.html。
- src/firebase.js：公共 Firebase 配置，导出 auth。
- src/errors.js：日语错误提示。
- src/style.css：白底简单表单样式。
- vite.config.js：三个 HTML 入口。

检查：npm run lint、npm run format:check、npm run build。
构建预览：npm run preview。

老师指定六个提交文件：index.html、user.html、sign-up.html、src/main.js、src/user.js、src/sign-up.js。完整运行还需要公共模块、样式和项目配置。

## Firestore：練習問題1〜4

`npm run dev` で起動し、`http://localhost:5173/firestore.html` を開きます。
サインインページの「Firestore 練習1〜4」からも移動できます。

| 練習 | HTML / src 内の同名 JS | 内容                                                 |
| ---- | ---------------------- | ---------------------------------------------------- |
| 1    | practice-get-doc       | IDでユーザーを取得。存在しなければalertを表示        |
| 2    | practice-get-docs      | usersコレクションを取得して一覧表示                  |
| 3    | practice-async-await   | 著者のbooks参照をたどり、書名と発行年を表示          |
| 4    | practice-set-doc       | ID・name・ageを保存。IDはtrim、ageはparseIntで数値化 |

共通設定は `src/firebase.js` の `db`、表示補助は `src/firestore-ui.js` です。
各HTMLは `vite.config.js` のビルド対象に登録済みです。

初期データは2026年10月22日に登録・確認済みです。通常は再実行不要です。
`node scripts/seed-firestore.mjs` は足りないサンプル文書・フィールドだけを補い、既存値を保持します。
ページの読み込み時には初期データを登録しないため、繰り返し上書きしません。

確認用データ：`user-3` / `テストユーザ3` / 数値の `22`。
練習4では同じIDで保存すると文書全体を上書きするため、既存データを残したいときは別IDを使います。
アクセス権限エラーの場合はFirestoreのルールとログイン状態を確認してください。

## 課題2：メモアプリ

`npm run dev` で起動し、`http://localhost:5173/memo.html` を開きます。
`items` コレクションに `text` と `timestamp` を保存し、作成日時の古い順に表示します。追加・読み取り・削除に対応しています。
提出するファイルは `memo.html` と `src/memo.js` の2つ（圧縮しない）です。既存の `src/firebase.js` を共用します。
