import { collection, getDoc, getDocs } from 'firebase/firestore';
import { db } from './firebase.js';
import { showError, start } from './firestore-ui.js';
// 初期データは一度だけ登録します。ページを開くたびに上書きしません。
// 登録用コードは scripts/seed-firestore.mjs に分けています。
const button = document.getElementById('reload');
async function loadAuthors() {
  button.disabled = true;
  start('読み込み中…');
  const container = document.getElementById('authors');
  container.replaceChildren();
  try {
    const authorsQuerySnapshot = await getDocs(collection(db, 'authors'));
    const fragment = document.createDocumentFragment();
    for (const authorDoc of authorsQuerySnapshot.docs) {
      const author = authorDoc.data();
      const section = document.createElement('section');
      const heading = document.createElement('h2');
      heading.textContent = author.name;
      const list = document.createElement('ul');
      // 著者を取得した後、その著者の本の参照から順番に取得します。
      for (const bookRef of author.books ?? []) {
        const bookDoc = await getDoc(bookRef);
        const li = document.createElement('li');
        li.textContent = bookDoc.exists()
          ? `${bookDoc.data().name}（${bookDoc.data().year}年）`
          : '本のデータが存在しません';
        list.append(li);
      }
      section.append(heading, list);
      fragment.append(section);
    }
    container.append(fragment);
    start(`${authorsQuerySnapshot.size}人の著者を取得しました。`);
  } catch (error) {
    showError(error);
  } finally {
    button.disabled = false;
  }
}
button.addEventListener('click', loadAuthors);
loadAuthors();
