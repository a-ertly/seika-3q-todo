import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebase.js';
import { showError, start } from './firestore-ui.js';
const button = document.getElementById('reload');
async function loadUsers() {
  button.disabled = true;
  start('読み込み中…');
  const list = document.getElementById('users');
  list.replaceChildren();
  try {
    const snapshot = await getDocs(collection(db, 'users'));
    for (const userDoc of snapshot.docs) {
      const user = userDoc.data();
      const li = document.createElement('li');
      li.textContent = `${userDoc.id}：${user.name}（${user.age}歳）`;
      list.append(li);
    }
    start(`${snapshot.size}件取得しました。`);
  } catch (error) {
    showError(error);
  } finally {
    button.disabled = false;
  }
}
button.addEventListener('click', loadUsers);
loadUsers();
