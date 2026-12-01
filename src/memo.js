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
const input = document.getElementById('memo-input');
const list = document.getElementById('memo-list');
const status = document.getElementById('status');
const errorMessage = document.getElementById('error');
const reloadButton = document.getElementById('reload-button');
const itemsRef = collection(db, 'items');
let busy = false;

function setBusy(value) {
  busy = value;
  for (const button of document.querySelectorAll('button'))
    button.disabled = value;
  input.disabled = value;
}
function showError(error) {
  console.error(error);
  errorMessage.textContent =
    error.code === 'permission-denied'
      ? 'アクセス権限がありません。Firestoreのルールとログイン状態を確認してください。'
      : '通信に失敗しました。接続を確認して再読み込みしてください。';
}

// Firestoreのクエリで作成日時順に全件取得します。
async function loadMemos() {
  const snapshot = await getDocs(query(itemsRef, orderBy('timestamp', 'asc')));
  const fragment = document.createDocumentFragment();
  for (const item of snapshot.docs) {
    const data = item.data();
    const li = document.createElement('li');
    const body = document.createElement('div');
    body.className = 'memo-body';
    const text = document.createElement('span');
    text.textContent = data.text ?? '';
    const time = document.createElement('time');
    const date = data.timestamp.toDate();
    time.dateTime = date.toISOString();
    time.textContent = date.toLocaleString('ja-JP');
    body.append(text, time);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = '削除';
    button.disabled = busy;
    button.addEventListener('click', async () => {
      if (busy || !window.confirm('このメモを削除しますか？')) return;
      setBusy(true);
      errorMessage.textContent = '';
      status.textContent = '削除中…';
      try {
        // 画面から消す前にデータベースの削除完了を待ちます。
        await deleteDoc(item.ref);
        li.remove();
        status.textContent = list.children.length
          ? '削除しました。'
          : 'メモはありません。';
      } catch (error) {
        status.textContent = '削除できませんでした。';
        showError(error);
      } finally {
        setBusy(false);
      }
    });
    li.append(body, button);
    fragment.append(li);
  }
  list.replaceChildren(fragment);
  status.textContent = snapshot.empty
    ? 'メモはありません。'
    : snapshot.size + '件のメモ';
}
async function reload() {
  if (busy) return;
  setBusy(true);
  errorMessage.textContent = '';
  status.textContent = '読み込み中…';
  try {
    await loadMemos();
  } catch (error) {
    status.textContent = '読み込めませんでした。';
    showError(error);
  } finally {
    setBusy(false);
  }
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (busy) return;
  const text = input.value.trim();
  if (!text) {
    errorMessage.textContent = 'メモを入力してください。';
    return;
  }
  setBusy(true);
  errorMessage.textContent = '';
  status.textContent = '保存中…';
  try {
    // 自動生成IDで保存。DateはFirestoreではTimestampになります。
    await addDoc(itemsRef, { text, timestamp: new Date() });
  } catch (error) {
    status.textContent = '保存できませんでした。';
    showError(error);
    setBusy(false);
    return;
  }
  input.value = '';
  try {
    await loadMemos();
  } catch (error) {
    status.textContent = '保存済みです。一覧は再読み込みしてください。';
    showError(error);
  } finally {
    setBusy(false);
    input.focus();
  }
});
reloadButton.addEventListener('click', reload);
reload();
