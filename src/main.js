import './style.css';
import './auth.css';
import { onAuthStateChanged, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from './firebase.js';
import { showError } from './errors.js';

const form = document.getElementById('form-sign-in');
const fields = document.getElementById('fields');
const status = document.getElementById('auth-status');

// 等状态恢复完成后判断：已登录就跳转，未登录才开放表单。
onAuthStateChanged(
  auth,
  (user) => {
    if (user) {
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
  status.textContent = 'サインインしています…';
  signInWithEmailAndPassword(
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
