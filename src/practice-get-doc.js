import { doc, getDoc } from 'firebase/firestore';
import { db } from './firebase.js';
import { showError, start, validId } from './firestore-ui.js';
const form = document.getElementById('search-form');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = form.elements.id.value.trim();
  const result = document.getElementById('result');
  result.textContent = '';
  if (!validId(id)) {
    showError(new Error('有効なIDを入力してください（ / は使えません）。'));
    return;
  }
  const button = form.querySelector('button');
  button.disabled = true;
  start('検索中…');
  try {
    const snapshot = await getDoc(doc(db, 'users', id));
    if (snapshot.exists()) {
      const user = snapshot.data();
      result.textContent = `ID: ${snapshot.id} / name: ${user.name} / age: ${user.age}`;
      start('取得しました。');
    } else {
      start('データが存在しません');
      alert('データが存在しません');
    }
  } catch (error) {
    showError(error);
  } finally {
    button.disabled = false;
  }
});
