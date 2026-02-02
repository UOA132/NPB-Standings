import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: ''
  });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (isLogin) {
      // ログイン処理
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const user = users.find(u => u.email === formData.email && u.password === formData.password);
      
      if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        alert(`ようこそ、${user.username}さん！`);
        navigate('/prediction');
      } else {
        alert('メールアドレスまたはパスワードが間違っています');
      }
    } else {
      // 新規登録処理
      if (!formData.username || !formData.email || !formData.password) {
        alert('すべての項目を入力してください');
        return;
      }
      
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      
      // メールアドレスの重複チェック
      if (users.some(u => u.email === formData.email)) {
        alert('このメールアドレスは既に登録されています');
        return;
      }
      
      const newUser = {
        id: Date.now(),
        username: formData.username,
        email: formData.email,
        password: formData.password, // 本番環境では暗号化が必要
        createdAt: new Date().toISOString()
      };
      
      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      localStorage.setItem('currentUser', JSON.stringify(newUser));
      
      alert(`登録完了！ようこそ、${newUser.username}さん！`);
      navigate('/prediction');
    }
  };

  const handleGuestLogin = () => {
    const guestUser = {
      id: 'guest',
      username: 'ゲスト',
      email: 'guest@example.com',
      isGuest: true
    };
    
    localStorage.setItem('currentUser', JSON.stringify(guestUser));
    navigate('/prediction');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-npb-blue to-blue-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        {/* ヘッダー */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">⚾</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            NPB順位予想
          </h1>
          <p className="text-gray-600">
            {isLogin ? 'ログイン' : '新規登録'}
          </p>
        </div>

        {/* フォーム */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ユーザー名
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-npb-blue focus:border-transparent outline-none"
                placeholder="野球太郎"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              メールアドレス
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-npb-blue focus:border-transparent outline-none"
              placeholder="taro@example.com"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              パスワード
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-npb-blue focus:border-transparent outline-none"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-npb-blue text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-md"
          >
            {isLogin ? 'ログイン' : '登録する'}
          </button>
        </form>

        {/* ゲストログイン */}
        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">または</span>
            </div>
          </div>

          <button
            onClick={handleGuestLogin}
            className="w-full mt-4 bg-gray-100 text-gray-700 py-3 rounded-lg font-bold hover:bg-gray-200 transition-colors border border-gray-300"
          >
            ゲストとして利用する
          </button>
        </div>

        {/* 切り替え */}
        <div className="mt-6 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-npb-blue hover:underline text-sm"
          >
            {isLogin ? 'アカウントをお持ちでない方はこちら' : '既にアカウントをお持ちの方はこちら'}
          </button>
        </div>

        {/* 注意書き */}
        <div className="mt-6 text-xs text-gray-500 text-center">
          ※このアプリは学習用です。実際のデータは保存されません。
        </div>
      </div>
    </div>
  );
}

export default AuthPage;