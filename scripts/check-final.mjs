import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  query,
  where,
  doc,
  updateDoc,
  getDoc,
  deleteDoc,
  terminate,
} from 'firebase/firestore';
const source = fs.readFileSync(
  new URL('../src/firebase.js', import.meta.url),
  'utf8',
);
const apiKey = source.match(/apiKey: '([^']+)'/)[1];
const app = initializeApp(
  {
    apiKey,
    projectId: 'seika-cc-4q-014',
    authDomain: 'seika-cc-4q-014.firebaseapp.com',
  },
  'final-check',
);
const auth = getAuth(app);
const db = getFirestore(app);
fs.mkdirSync('submission-private', { recursive: true });
const path = 'submission-private/test-account.json';
let account;
if (fs.existsSync(path)) {
  account = JSON.parse(fs.readFileSync(path, 'utf8'));
  await signInWithEmailAndPassword(auth, account.email, account.password);
} else {
  account = {
    email: 'todo-review-20261201@example.com',
    password: 'Todo!' + crypto.randomBytes(12).toString('base64url'),
  };
  await createUserWithEmailAndPassword(auth, account.email, account.password);
  fs.writeFileSync(path, JSON.stringify(account, null, 2), { mode: 0o600 });
}
console.log('PASS: test account sign-in');
if (process.argv.includes('--account-only')) {
  await signOut(auth);
  await terminate(db);
  await deleteApp(app);
  process.exit(0);
}
let reference;
try {
  const items = collection(db, 'todo', auth.currentUser.uid, 'items');
  reference = await addDoc(items, {
    title: '検証用TODO（一時）',
    checked: false,
    time: serverTimestamp(),
  });
  assert.equal((await getDoc(reference)).data().title, '検証用TODO（一時）');
  await updateDoc(reference, { title: '検証用TODO（更新）', checked: true });
  assert.equal((await getDoc(reference)).data().title, '検証用TODO（更新）');
  assert(
    (await getDocs(query(items, where('checked', '==', true)))).docs.some(
      (d) => d.id === reference.id,
    ),
  );
  assert(
    !(await getDocs(query(items, where('checked', '==', false)))).docs.some(
      (d) => d.id === reference.id,
    ),
  );
  console.log('PASS: create, read, update, completed/active server queries');
  for (const action of [
    () => getDocs(collection(db, 'todo', 'another-user', 'items')),
    () =>
      addDoc(collection(db, 'todo', 'another-user', 'items'), {
        title: 'denied',
        checked: false,
        time: serverTimestamp(),
      }),
    () => updateDoc(reference, { checked: 'invalid' }),
  ]) {
    await assert.rejects(action, (e) => e.code === 'permission-denied');
  }
  console.log('PASS: cross-user read/write and invalid data denied');
  await deleteDoc(reference);
  assert.equal((await getDoc(reference)).exists(), false);
  reference = null;
  await signOut(auth);
  await assert.rejects(
    () => getDocs(items),
    (e) => e.code === 'permission-denied',
  );
  console.log('PASS: delete persisted and signed-out access denied');
} finally {
  if (reference) await deleteDoc(reference).catch(() => {});
  await terminate(db);
  await deleteApp(app);
}
