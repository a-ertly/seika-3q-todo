import './todo.css';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from './firebase.js';

const $ = (id) => document.getElementById(id);
let currentUser = null;
let filter = 'all';
let unsubscribe = () => {};
let generation = 0;
const labels = { all: '全て', active: '未完了', done: '完了' };

function report(error) {
  $('error').textContent =
    error.code === 'permission-denied'
      ? 'データを読み書きできません。Firestoreのセキュリティルールを確認してください。'
      : '通信に失敗しました。接続を確認して、もう一度お試しください。';
  $('error').hidden = false;
}

function makeItem(record) {
  const data = record.data();
  const item = document.createElement('li');
  item.className = `todo-item${data.checked ? ' done' : ''}`;
  const row = document.createElement('form');
  row.className = 'item-row';
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = data.checked === true;
  checkbox.setAttribute('aria-label', `${data.title}を完了にする`);
  const title = document.createElement('input');
  title.type = 'text';
  title.value = data.title;
  title.required = true;
  title.maxLength = 200;
  title.setAttribute('aria-label', 'TODOのタイトル');
  const save = document.createElement('button');
  save.type = 'submit';
  save.textContent = '保存';
  save.className = 'save';
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.textContent = '×';
  remove.className = 'delete';
  remove.setAttribute('aria-label', `${data.title}を削除`);
  row.append(checkbox, title, save, remove);
  const date = document.createElement('p');
  date.className = 'item-meta';
  date.textContent = data.time?.toDate
    ? `作成：${data.time.toDate().toLocaleString('ja-JP')}`
    : '保存しています…';
  item.append(row, date);
  // ログインユーザーのサブコレクションだけを更新する。
  const reference = doc(db, 'todo', currentUser.uid, 'items', record.id);
  async function mutate(action) {
    for (const control of row.elements) control.disabled = true;
    $('error').hidden = true;
    try {
      await action();
    } catch (error) {
      checkbox.checked = data.checked === true;
      report(error);
    } finally {
      for (const control of row.elements) control.disabled = false;
    }
  }
  checkbox.addEventListener('change', () =>
    mutate(() => updateDoc(reference, { checked: checkbox.checked })),
  );
  row.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = title.value.trim();
    if (!value) {
      title.setCustomValidity('タイトルを入力してください。');
      title.reportValidity();
      return;
    }
    mutate(() => updateDoc(reference, { title: value }));
  });
  title.addEventListener('input', () => title.setCustomValidity(''));
  remove.addEventListener('click', () => {
    if (window.confirm(`「${data.title}」を削除しますか？`))
      mutate(() => deleteDoc(reference));
  });
  return item;
}

function listen() {
  unsubscribe();
  const request = ++generation;
  if (!currentUser) return;
  $('error').hidden = true;
  $('retry').hidden = true;
  $('todo-list').replaceChildren();
  $('empty').hidden = true;
  $('list-status').textContent = '読み込んでいます…';
  // フィルター変更のたびにFirestoreのクエリを作り直す。
  const items = collection(db, 'todo', currentUser.uid, 'items');
  const selection =
    filter === 'all'
      ? query(items)
      : query(items, where('checked', '==', filter === 'done'));
  unsubscribe = onSnapshot(
    selection,
    (snapshot) => {
      if (request !== generation) return;
      const records = [...snapshot.docs].sort(
        (a, b) =>
          (b.data().time?.toMillis?.() || 0) -
            (a.data().time?.toMillis?.() || 0) || a.id.localeCompare(b.id),
      );
      $('todo-list').replaceChildren(...records.map(makeItem));
      $('list-status').textContent = `${labels[filter]}：${records.length}件`;
      $('empty').textContent =
        filter === 'all'
          ? 'まだTODOはありません。やることを追加しましょう。'
          : `${labels[filter]}のTODOはありません。`;
      $('empty').hidden = records.length !== 0;
    },
    (error) => {
      if (request !== generation) return;
      $('list-status').textContent = '読み込みに失敗しました。';
      $('retry').hidden = false;
      report(error);
    },
  );
}

onAuthStateChanged(
  auth,
  (user) => {
    unsubscribe();
    generation++;
    currentUser = user;
    if (!user) {
      $('workspace').hidden = true;
      window.location.replace('index.html');
      return;
    }
    $('email').textContent = user.email || '';
    $('account').hidden = false;
    $('workspace').hidden = false;
    $('sign-out').disabled = false;
    $('auth-status').textContent = '';
    listen();
  },
  report,
);

$('add-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const title = $('new-title').value.trim();
  if (!title || !currentUser || $('add-button').disabled) {
    if (!title) {
      $('new-title').setCustomValidity('タイトルを入力してください。');
      $('new-title').reportValidity();
    }
    return;
  }
  $('add-button').disabled = true;
  $('error').hidden = true;
  try {
    await addDoc(collection(db, 'todo', currentUser.uid, 'items'), {
      title,
      checked: false,
      time: serverTimestamp(),
    });
    $('add-form').reset();
    if (filter === 'done') setFilter('active');
    $('new-title').focus();
  } catch (error) {
    report(error);
  } finally {
    $('add-button').disabled = false;
  }
});
$('new-title').addEventListener('input', () =>
  $('new-title').setCustomValidity(''),
);
function setFilter(value) {
  filter = value;
  for (const button of document.querySelectorAll('[data-filter]'))
    button.setAttribute(
      'aria-pressed',
      String(button.dataset.filter === filter),
    );
  listen();
}
for (const button of document.querySelectorAll('[data-filter]'))
  button.addEventListener('click', () => setFilter(button.dataset.filter));
$('retry').addEventListener('click', listen);
$('sign-out').addEventListener('click', async () => {
  $('sign-out').disabled = true;
  try {
    await signOut(auth);
  } catch (error) {
    report(error);
    $('sign-out').disabled = false;
  }
});
