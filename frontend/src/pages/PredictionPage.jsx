import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TeamCard from '../components/TeamCard';
import { teams } from '../data/teams';
import { savePrediction as savePredictionAPI, getLatestPrediction } from '../api/predictions';

function PredictionPage() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [centralTeams, setCentralTeams] = useState(teams.central);
  const [pacificTeams, setPacificTeams] = useState(teams.pacific);
  const [activeLeague, setActiveLeague] = useState('central');
  const [savedMessage, setSavedMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const displayTeams = activeLeague === 'central' ? centralTeams : pacificTeams;
  const setDisplayTeams = activeLeague === 'central' ? setCentralTeams : setPacificTeams;

  // 初期化: ログインチェック & 最新予想を取得
  useEffect(() => {
    const initializePage = async () => {
      const user = JSON.parse(localStorage.getItem('currentUser'));
      const token = localStorage.getItem('token');
      
      if (!user || !token) {
        navigate('/');
        return;
      }
      
      setCurrentUser(user);

      // ゲストユーザーの場合はAPIを呼ばない
      if (user.isGuest) {
        setLoading(false);
        return;
      }

      // 最新の予想を取得
      try {
        const data = await getLatestPrediction(2025);
        
        if (data.prediction) {
          // サーバーから取得した予想で上書き
          const central = data.prediction.centralTeams.map(t => ({
            id: t.id,
            name: t.name,
            shortName: t.shortName,
            color: t.color,
            logo: t.logo
          }));
          
          const pacific = data.prediction.pacificTeams.map(t => ({
            id: t.id,
            name: t.name,
            shortName: t.shortName,
            color: t.color,
            logo: t.logo
          }));
          
          setCentralTeams(central);
          setPacificTeams(pacific);
          
          console.log('サーバーから予想を取得しました:', data.prediction);
        }
      } catch (error) {
        console.error('予想取得エラー:', error);
        // エラーでもデフォルトの順位で表示
      } finally {
        setLoading(false);
      }
    };

    initializePage();
  }, [navigate]);

  const moveUp = (index) => {
    if (index === 0) return;
    const newTeams = [...displayTeams];
    [newTeams[index], newTeams[index - 1]] = [newTeams[index - 1], newTeams[index]];
    setDisplayTeams(newTeams);
  };

  const moveDown = (index) => {
    if (index === displayTeams.length - 1) return;
    const newTeams = [...displayTeams];
    [newTeams[index], newTeams[index + 1]] = [newTeams[index + 1], newTeams[index]];
    setDisplayTeams(newTeams);
  };

  const savePrediction = async () => {
    if (currentUser?.isGuest) {
      // ゲストユーザーはローカルストレージに保存
      localStorage.setItem('centralTeams', JSON.stringify(centralTeams));
      localStorage.setItem('pacificTeams', JSON.stringify(pacificTeams));
      setSavedMessage('予想をローカルに保存しました（ゲストモード）');
      setTimeout(() => setSavedMessage(''), 3000);
      return;
    }

    try {
      // バックエンドに保存
      const centralData = centralTeams.map((team, index) => ({
        id: team.id,
        rank: index + 1
      }));
      
      const pacificData = pacificTeams.map((team, index) => ({
        id: team.id,
        rank: index + 1
      }));

      await savePredictionAPI(2025, centralData, pacificData);
      
      setSavedMessage('予想をサーバーに保存しました！');
      setTimeout(() => setSavedMessage(''), 3000);
      
      console.log('予想を保存しました');
    } catch (error) {
      console.error('保存エラー:', error);
      setSavedMessage('保存に失敗しました');
      setTimeout(() => setSavedMessage(''), 3000);
    }
  };

  const resetPrediction = () => {
    if (confirm('予想をリセットしますか？')) {
      setCentralTeams(teams.central);
      setPacificTeams(teams.pacific);
      setSavedMessage('予想をリセットしました');
      setTimeout(() => setSavedMessage(''), 3000);
    }
  };

  const handleLogout = () => {
    if (confirm('ログアウトしますか？')) {
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      navigate('/');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-5xl mb-4">⚾</div>
          <p className="text-gray-600">読み込み中...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-npb-blue text-white p-4 shadow-md">
        <div className="container mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">⚾ NPB順位予想</h1>
            <p className="text-sm text-blue-100">
              {currentUser.isGuest ? 'ゲスト' : currentUser.username}さん
              {currentUser.isGuest && ' (データはサーバーに保存されません)'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={resetPrediction}
              className="text-sm bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-1 rounded transition-colors"
            >
              リセット
            </button>
            <button
              onClick={handleLogout}
              className="text-sm bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-1 rounded transition-colors"
            >
              ログアウト
            </button>
          </div>
        </div>
      </header>
      
      <main className="container mx-auto p-4 max-w-2xl">
        {savedMessage && (
          <div className={`px-4 py-2 rounded-lg mb-4 text-center animate-pulse ${
            savedMessage.includes('失敗') 
              ? 'bg-red-500 text-white' 
              : 'bg-green-500 text-white'
          }`}>
            {savedMessage}
          </div>
        )}

        <div className="bg-white rounded-lg shadow p-6 mt-4">
          <h2 className="text-xl font-bold mb-4">2025年シーズン 順位予想</h2>
          
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setActiveLeague('central')}
              className={`flex-1 py-2 px-4 rounded-lg font-bold transition-colors ${
                activeLeague === 'central'
                  ? 'bg-npb-blue text-white'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            >
              セ・リーグ
            </button>
            <button
              onClick={() => setActiveLeague('pacific')}
              className={`flex-1 py-2 px-4 rounded-lg font-bold transition-colors ${
                activeLeague === 'pacific'
                  ? 'bg-npb-blue text-white'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
            >
              パ・リーグ
            </button>
          </div>

          <div className="mb-4">
            <p className="text-sm text-gray-500 mb-2">
              ⬆️⬇️ボタンで順位を入れ替えよう
            </p>
            {displayTeams.map((team, index) => (
              <TeamCard 
                key={team.id} 
                team={team} 
                rank={index + 1}
                onMoveUp={() => moveUp(index)}
                onMoveDown={() => moveDown(index)}
                isFirst={index === 0}
                isLast={index === displayTeams.length - 1}
              />
            ))}
          </div>

          <button 
            onClick={savePrediction}
            className="w-full bg-npb-orange text-white py-3 rounded-lg font-bold hover:bg-orange-600 transition-colors shadow-md"
          >
            {currentUser.isGuest ? 'ローカルに保存' : 'サーバーに保存'}
          </button>
        </div>
      </main>
    </div>
  );
}

export default PredictionPage;