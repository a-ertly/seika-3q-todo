import { defineConfig } from 'vite';

// 相对资源路径可用于子目录部署；列出所有需要构建的 HTML 入口。
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        todo: 'todo.html',
        firestore: 'firestore.html',
        memo: 'memo.html',
        'memo-alt': 'memo-alt.html',
        'practice-get-doc': 'practice-get-doc.html',
        'practice-get-docs': 'practice-get-docs.html',
        'practice-async-await': 'practice-async-await.html',
        'practice-set-doc': 'practice-set-doc.html',

        user: 'user.html',
        'sign-up': 'sign-up.html',
      },
    },
  },
});
