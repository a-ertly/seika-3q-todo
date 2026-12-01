import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// 公共模块：所有页面使用同一个 Firebase 项目配置。
const firebaseConfig = {
  apiKey: 'AIzaSyDLSDUhK2iGPw00tBiP3AuAZbTl2jnQl1o',
  authDomain: 'seika-cc-4q-014.firebaseapp.com',
  projectId: 'seika-cc-4q-014',
  storageBucket: 'seika-cc-4q-014.firebasestorage.app',
  messagingSenderId: '709390395052',
  appId: '1:709390395052:web:c1faa653da7397b9ea6109',
  measurementId: 'G-JRKLVPC8ML',
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const db = getFirestore(app);
