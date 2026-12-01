import './style.css';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase.js';
import { showError } from './errors.js';

const fields = document.getElementById('fields');
const status = document.getElementById('auth-status');

// 未登录时回到登录页；已登录时显示邮箱。
onAuthStateChanged(
  auth,
  (user) => {
    if (user === null) {
      window.location.assign('index.html');
      return;
    }
    document.getElementById('email').value = user.email || '';
    document.getElementById('account').hidden = false;
    fields.disabled = false;
    status.textContent = '';
  },
  showError,
);

// 退出成功后，上面的状态监听会自动跳转。
document.getElementById('form-sign-out').onsubmit = (event) => {
  event.preventDefault();
  if (fields.disabled) return;
  fields.disabled = true;
  document.getElementById('error').hidden = true;
  status.textContent = 'サインアウトしています…';
  signOut(auth).catch((error) => {
    showError(error);
    status.textContent = '';
    fields.disabled = false;
  });
};
