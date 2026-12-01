// 将 Firebase 错误转换为用户可以理解的日语提示。
export function showError(error) {
  const messages = {
    'auth/email-already-in-use':
      'このメールアドレスは登録済みです。サインインしてください。',
    'auth/invalid-email': 'メールアドレスの形式を確認してください。',
    'auth/weak-password':
      'パスワードが要件を満たしていません。より強力なパスワードを設定してください。',
    'auth/password-does-not-meet-requirements':
      'パスワードがプロジェクトのパスワードポリシーを満たしていません。',
    'auth/invalid-credential':
      'メールアドレスまたはパスワードが正しくありません。',
    'auth/wrong-password': 'メールアドレスまたはパスワードが正しくありません。',
    'auth/user-not-found': 'メールアドレスまたはパスワードが正しくありません。',
    'auth/user-disabled': 'このアカウントは無効になっています。',
    'auth/too-many-requests':
      '試行回数が多すぎます。しばらくしてから再度お試しください。',
    'auth/network-request-failed':
      '接続に失敗しました。ネットワークを確認して再度お試しください。',
    'auth/operation-not-allowed': '現在、このサインイン方法は利用できません。',
    'auth/requires-recent-login':
      '削除には再認証が必要です。サインアウトして、再度サインインしてください。',
  };
  const element = document.getElementById('error');
  element.textContent =
    messages[error.code] ||
    '操作に失敗しました。しばらくしてから再度お試しください。';
  element.hidden = false;
}
