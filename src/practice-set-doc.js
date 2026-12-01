import { doc, setDoc } from 'firebase/firestore';
import { db } from './firebase.js';
import { showError, start, validId } from './firestore-ui.js';
const form = document.getElementById('save-form');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const id = form.elements.id.value.trim();
  const name = form.elements.name.value.trim();
  const ageText = form.elements.age.value.trim();
  const age = parseInt(ageText, 10);
  if (
    !validId(id) ||
    !name ||
    !/^\d+$/.test(ageText) ||
    !Number.isSafeInteger(age)
  ) {
    showError(
      new Error(
        'ID、名前、0以上の整数の年齢を入力してください。IDに / は使えません。',
      ),
    );
    return;
  }
  const button = form.querySelector('button');
  button.disabled = true;
  start('保存中…');
  try {
    // 指定したIDに保存。同じIDの既存ドキュメントは置き換わります。
    await setDoc(doc(db, 'users', id), { name, age });
    start(`${id} を保存しました。`);
  } catch (error) {
    showError(error);
  } finally {
    button.disabled = false;
  }
});
