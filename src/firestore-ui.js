import './style.css';
export function showError(error) {
  console.error(error);
  document.getElementById('status').textContent = '';
  document.getElementById('error').textContent =
    error.code === 'permission-denied'
      ? 'アクセス権限がありません。ログイン状態とFirestoreのセキュリティルールを確認してください。'
      : `処理に失敗しました：${error.message}`;
}
export function start(message) {
  document.getElementById('error').textContent = '';
  document.getElementById('status').textContent = message;
}
export function validId(id) {
  return (
    id.length > 0 &&
    !id.includes('/') &&
    id !== '.' &&
    id !== '..' &&
    !/^__.*__$/.test(id) &&
    new TextEncoder().encode(id).length <= 1500
  );
}
