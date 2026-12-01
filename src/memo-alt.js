import {
  collection,
  query,
  orderBy,
  getDocs,
  addDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from './firebase.js';

const form = document.getElementById('memo-form');
const input = document.getElementById('memo-text');
const rows = document.getElementById('memo-rows');
const message = document.getElementById('message');
const items = collection(db, 'items');
let busy = false;

// 操作中の二重送信を防ぎ、失敗したときは画面に知らせます。
async function run(action) {
  if (busy) return;
  busy = true;
  input.disabled = true;
  document.querySelectorAll('button').forEach((button) => {
    button.disabled = true;
  });
  message.className = '';
  message.textContent = '処理中…';
  try {
    await action();
  } catch (error) {
    console.error(error);
    message.className = 'error';
    message.textContent =
      error.code === 'permission-denied'
        ? 'アクセス権限を確認してください。'
        : '処理に失敗しました。一覧を更新して確認してください。';
  } finally {
    busy = false;
    input.disabled = false;
    document.querySelectorAll('button').forEach((button) => {
      button.disabled = false;
    });
  }
}

// 1. 全件取得して、新しいメモから順に表へ追加します。
async function showMemos() {
  const snapshot = await getDocs(query(items, orderBy('timestamp', 'desc')));
  const fragment = document.createDocumentFragment();
  for (const memo of snapshot.docs) {
    const data = memo.data();
    const row = document.createElement('tr');
    const textCell = document.createElement('td');
    textCell.textContent = data.text ?? '';
    const dateCell = document.createElement('td');
    const time = document.createElement('time');
    const date = data.timestamp.toDate();
    time.dateTime = date.toISOString();
    time.textContent = date.toLocaleString('ja-JP');
    dateCell.append(time);
    const actionCell = document.createElement('td');
    const button = document.createElement('button');
    button.textContent = '削除';
    button.type = 'button';
    // 2. データベースで削除が成功した後、画面からも取り除きます。
    button.onclick = () => {
      if (busy || !window.confirm('このメモを削除しますか？')) return;
      run(async () => {
        await deleteDoc(memo.ref);
        row.remove();
        message.textContent = rows.children.length + '件のメモ';
      });
    };
    actionCell.append(button);
    row.append(textCell, dateCell, actionCell);
    fragment.append(row);
  }
  rows.replaceChildren(fragment);
  message.textContent = snapshot.empty
    ? 'メモはまだありません。'
    : snapshot.size + '件のメモ';
}

// 3. 入力した1行の文字と作成日時を保存します。
form.onsubmit = (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    message.textContent = 'メモを入力してください。';
    return;
  }
  run(async () => {
    await addDoc(items, { text, timestamp: new Date() });
    input.value = '';
    // 保存後の読み取りだけ失敗した場合、保存済みであることを伝えます。
    try {
      await showMemos();
    } catch (error) {
      console.error(error);
      message.className = 'error';
      message.textContent = '保存しました。一覧を更新してください。';
    }
  });
};
document.getElementById('reload').onclick = () => run(showMemos);
run(showMemos);
