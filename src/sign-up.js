import './style.css';
import './auth.css';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from './firebase.js';
import { showError } from './errors.js';

const form = document.getElementById('form-sign-up');
const fields = document.getElementById('fields');
const status = document.getElementById('auth-status');

onAuthStateChanged(
  auth,
  (user) => {
    if (user) {
      // 注册成功会自动登录，因此这里负责跳转。
      window.location.replace('todo.html');
    } else {
      fields.disabled = false;
      status.textContent = '';
    }
  },
  showError,
);

form.onsubmit = (event) => {
  event.preventDefault();
  if (fields.disabled) return;
  const data = new FormData(form);
  fields.disabled = true;
  document.getElementById('error').hidden = true;
  status.textContent = 'アカウントを作成しています…';
  createUserWithEmailAndPassword(
    auth,
    data.get('email').trim(),
    data.get('password'),
  )
    .then(() => {
      form.reset();
    })
    .catch((error) => {
      showError(error);
      status.textContent = '';
      fields.disabled = false;
    });
};
