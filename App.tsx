import React, { useState, useEffect } from 'react';
import { MetricRule, Player, TabView, PlayerType } from './types';
import { 
  generateId, 
  calculateTotalScore, 
  exportToCSV, 
  calculateMean, 
  calculateStandardDeviation, 
  calculateDeviationValue 
} from './utils';
import { 
  TrashIcon, 
  PlusIcon, 
  MinusIcon, 
  TrophyIcon, 
  SettingsIcon, 
  ListIcon,
  DownloadIcon,
  ChartIcon
} from './components/Icons';

// Initial default data
const DEFAULT_RULES: MetricRule[] = [
  // Fielder defaults
  { id: 'f1', name: 'ホームラン (HR)', points: 4, type: 'fielder' },
  { id: 'f2', name: 'ヒット (Hit)', points: 1, type: 'fielder' },
  { id: 'f3', name: '打点 (RBI)', points: 1, type: 'fielder' },
  { id: 'f4', name: '三振 (SO)', points: -1, type: 'fielder' },
  { id: 'f5', name: 'エラー (E)', points: -2, type: 'fielder' },
  // Pitcher defaults
  { id: 'p1', name: '勝利 (Win)', points: 5, type: 'pitcher' },
  { id: 'p2', name: 'セーブ (Save)', points: 3, type: 'pitcher' },
  { id: 'p3', name: '奪三振 (K)', points: 1, type: 'pitcher' },
  { id: 'p4', name: '自責点 (ER)', points: -2, type: 'pitcher' },
  { id: 'p5', name: '与四球 (BB)', points: -1, type: 'pitcher' },
];

const DeleteButton = ({ onDelete, className = "" }: { onDelete: () => void, className?: string }) => {
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    if (isConfirming) {
      const timer = setTimeout(() => setIsConfirming(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [isConfirming]);

  if (isConfirming) {
    return (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600 font-bold animate-pulse whitespace-nowrap"
      >
        削除?
      </button>
    );
  }

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        setIsConfirming(true);
      }}
      className={`text-slate-300 hover:text-red-500 transition-colors flex items-center justify-center ${className}`}
      aria-label="削除"
    >
      <TrashIcon className="w-4 h-4" />
    </button>
  );
};

export default function App() {
  // --- State ---
  const [activeTab, setActiveTab] = useState<TabView>('ranking');
  const [rules, setRules] = useState<MetricRule[]>(() => {
    const saved = localStorage.getItem('waves_rules');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migration for old data: ensure type exists
      return parsed.map((r: any) => ({ ...r, type: r.type || 'fielder' }));
    }
    return DEFAULT_RULES;
  });
  const [players, setPlayers] = useState<Player[]>(() => {
    const saved = localStorage.getItem('waves_players');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Migration for old data: ensure type exists
      return parsed.map((p: any) => ({ ...p, type: p.type || 'fielder' }));
    }
    return [];
  });
  
  // Local temporary state
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerType, setNewPlayerType] = useState<PlayerType>('fielder');

  const [newRuleName, setNewRuleName] = useState('');
  const [newRulePoints, setNewRulePoints] = useState<number | string>(1);
  const [newRuleType, setNewRuleType] = useState<PlayerType>('fielder');

  // --- Effects ---
  useEffect(() => {
    localStorage.setItem('waves_rules', JSON.stringify(rules));
  }, [rules]);

  useEffect(() => {
    localStorage.setItem('waves_players', JSON.stringify(players));
  }, [players]);

  // --- Handlers ---
  const addRule = () => {
    if (!newRuleName.trim()) return;
    const points = Number(newRulePoints);
    if (isNaN(points)) return;

    setRules([...rules, {
      id: generateId(),
      name: newRuleName.trim(),
      points: points,
      type: newRuleType
    }]);
    setNewRuleName('');
    setNewRulePoints(1);
  };

  const deleteRule = (id: string) => {
    setRules(rules.filter(r => r.id !== id));
  };

  const addPlayer = () => {
    if (!newPlayerName.trim()) return;
    setPlayers([...players, {
      id: generateId(),
      name: newPlayerName.trim(),
      type: newPlayerType,
      stats: {}
    }]);
    setNewPlayerName('');
  };

  const deletePlayer = (id: string) => {
    setPlayers(players.filter(p => p.id !== id));
  };

  const updateStat = (playerId: string, ruleId: string, delta: number) => {
    setPlayers(players.map(p => {
      if (p.id !== playerId) return p;
      const currentVal = p.stats[ruleId] || 0;
      const newVal = currentVal + delta;
      return {
        ...p,
        stats: {
          ...p.stats,
          [ruleId]: newVal < 0 ? 0 : newVal
        }
      };
    }));
  };

  // --- Render Components ---

  const renderHeader = () => (
    <header className="bg-gradient-to-r from-blue-900 to-blue-700 text-white p-4 md:p-6 shadow-lg">
      <div className="max-w-6xl mx-auto flex justify-center items-center">
        <div className="flex flex-wrap justify-center gap-2">
           <button 
            onClick={() => setActiveTab('ranking')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${activeTab === 'ranking' ? 'bg-white text-blue-900' : 'bg-blue-800 text-blue-200 hover:bg-blue-600'}`}
          >
            <TrophyIcon className="w-4 h-4" />
            <span>ランキング</span>
          </button>
           <button 
            onClick={() => setActiveTab('deviation')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${activeTab === 'deviation' ? 'bg-white text-indigo-900' : 'bg-blue-800 text-blue-200 hover:bg-blue-600'}`}
          >
            <ChartIcon className="w-4 h-4" />
            <span>偏差値 (公平比較)</span>
          </button>
          <button 
            onClick={() => setActiveTab('input')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${activeTab === 'input' ? 'bg-white text-blue-900' : 'bg-blue-800 text-blue-200 hover:bg-blue-600'}`}
          >
            <ListIcon className="w-4 h-4" />
            <span>データ入力</span>
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${activeTab === 'settings' ? 'bg-white text-blue-900' : 'bg-blue-800 text-blue-200 hover:bg-blue-600'}`}
          >
            <SettingsIcon className="w-4 h-4" />
            <span>設定</span>
          </button>
        </div>
      </div>
    </header>
  );

  const renderSettingsSection = (type: PlayerType, title: string, colorClass: string) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-1">
      <h3 className={`text-lg font-bold mb-4 border-b pb-2 ${colorClass}`}>{title} 評価項目</h3>
      <div className="space-y-3 mb-6">
        {rules.filter(r => r.type === type).map(rule => (
          <div key={rule.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
            <div className="flex items-center space-x-3">
              <span className="font-medium text-slate-700">{rule.name}</span>
              <span className={`px-2 py-0.5 rounded text-xs font-bold ${rule.points >= 0 ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                {rule.points > 0 ? '+' : ''}{rule.points}
              </span>
            </div>
            <DeleteButton onDelete={() => deleteRule(rule.id)} className="p-2" />
          </div>
        ))}
        {rules.filter(r => r.type === type).length === 0 && <p className="text-center text-slate-400 text-sm py-2">項目なし</p>}
      </div>
      
      {/* Add New Rule Form */}
      {newRuleType === type && (
         <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
             <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">項目名</label>
              <input 
                type="text" 
                value={newRuleName}
                onChange={(e) => setNewRuleName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                placeholder="例: 三振"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">点数</label>
              <input 
                type="number" 
                value={newRulePoints}
                onChange={(e) => setNewRulePoints(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                placeholder="1"
              />
            </div>
          </div>
          <button 
            onClick={addRule}
            className={`w-full text-white font-medium py-2 px-4 rounded-md transition-colors flex items-center justify-center space-x-1 ${type === 'pitcher' ? 'bg-orange-600 hover:bg-orange-700' : 'bg-blue-600 hover:bg-blue-700'}`}
          >
            <PlusIcon className="w-4 h-4" />
            <span>追加</span>
          </button>
         </div>
      )}
      {newRuleType !== type && (
        <button 
          onClick={() => { setNewRuleType(type); setNewRuleName(''); setNewRulePoints(1); }}
          className="w-full py-2 border-2 border-dashed border-slate-200 text-slate-400 hover:border-slate-400 hover:text-slate-600 rounded-lg text-sm transition-colors"
        >
          このカテゴリに追加する
        </button>
      )}
    </div>
  );

  const renderSettings = () => (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-xl font-bold text-slate-800">評価項目の設定</h2>
        <p className="text-sm text-slate-500">投手・野手それぞれの評価基準を設定します</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {renderSettingsSection('pitcher', '投手 (Pitcher)', 'text-orange-700')}
        {renderSettingsSection('fielder', '野手 (Fielder)', 'text-blue-700')}
      </div>
    </div>
  );

  const renderRankingTable = (playerList: Player[], title: string, colorClass: string) => {
    const sorted = [...playerList].sort((a, b) => 
      calculateTotalScore(b, rules) - calculateTotalScore(a, rules)
    );

    return (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex-1">
        <div className={`px-6 py-4 border-b border-slate-100 bg-slate-50 font-bold ${colorClass}`}>
          {title} ランキング
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white border-b border-slate-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 w-12">#</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-slate-500">名前</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-slate-500">点数</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {sorted.map((p, i) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 text-sm text-slate-500">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{p.name}</td>
                  <td className="px-4 py-3 text-right font-bold text-blue-600">{calculateTotalScore(p, rules)}</td>
                </tr>
              ))}
              {sorted.length === 0 && (
                <tr>
                   <td colSpan={3} className="px-4 py-8 text-center text-slate-400 text-sm">データなし</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const renderRanking = () => {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">総合スコアランキング</h2>
            <p className="text-sm text-slate-500">獲得ポイントの合計順位（ポジション別）</p>
          </div>
          <button 
            onClick={() => exportToCSV(players, rules)}
            className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors"
          >
            <DownloadIcon className="w-4 h-4" />
            <span>CSV出力</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {renderRankingTable(players.filter(p => p.type === 'pitcher'), '投手', 'text-orange-600')}
          {renderRankingTable(players.filter(p => p.type === 'fielder'), '野手', 'text-blue-600')}
        </div>
      </div>
    );
  };

  const renderDeviation = () => {
    const pitcherScores = players.filter(p => p.type === 'pitcher').map(p => calculateTotalScore(p, rules));
    const fielderScores = players.filter(p => p.type === 'fielder').map(p => calculateTotalScore(p, rules));

    const pMean = calculateMean(pitcherScores);
    const pStd = calculateStandardDeviation(pitcherScores, pMean);
    const fMean = calculateMean(fielderScores);
    const fStd = calculateStandardDeviation(fielderScores, fMean);

    const sortedByDeviation = [...players].sort((a, b) => {
      const scoreA = calculateTotalScore(a, rules);
      const scoreB = calculateTotalScore(b, rules);
      const devA = calculateDeviationValue(scoreA, a.type === 'pitcher' ? pMean : fMean, a.type === 'pitcher' ? pStd : fStd);
      const devB = calculateDeviationValue(scoreB, b.type === 'pitcher' ? pMean : fMean, b.type === 'pitcher' ? pStd : fStd);
      return devB - devA;
    });

    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
             <h2 className="text-xl font-bold text-slate-900 mb-1">偏差値ランキング</h2>
             <p className="text-sm text-slate-500">投手と野手を同じ基準（集団内での位置）で比較します</p>
          </div>
          <button 
            onClick={() => exportToCSV(players, rules)}
            className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition-colors"
          >
            <DownloadIcon className="w-4 h-4" />
            <span>CSV出力</span>
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-indigo-50 border-b border-indigo-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-indigo-800 uppercase w-16">順位</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-indigo-800 uppercase">選手名</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-indigo-800 uppercase">ポジション</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-indigo-800 uppercase">スコア</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-indigo-800 uppercase">偏差値</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedByDeviation.map((player, index) => {
                const score = calculateTotalScore(player, rules);
                const mean = player.type === 'pitcher' ? pMean : fMean;
                const std = player.type === 'pitcher' ? pStd : fStd;
                const deviation = calculateDeviationValue(score, mean, std);
                
                let rankStyle = "text-slate-500";
                if (index === 0) rankStyle = "text-yellow-500 font-bold text-lg";
                if (index === 1) rankStyle = "text-slate-400 font-bold text-lg";
                if (index === 2) rankStyle = "text-amber-700 font-bold text-lg";

                return (
                  <tr key={player.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={rankStyle}>#{index + 1}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-800">
                      {player.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${player.type === 'pitcher' ? 'bg-orange-100 text-orange-800' : 'bg-blue-100 text-blue-800'}`}>
                        {player.type === 'pitcher' ? '投手' : '野手'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-slate-500">
                      {score}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <span className={`font-bold text-lg ${deviation >= 60 ? 'text-pink-600' : deviation >= 50 ? 'text-indigo-600' : 'text-slate-500'}`}>
                        {deviation.toFixed(1)}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {sortedByDeviation.length === 0 && (
                <tr><td colSpan={5} className="text-center py-8 text-slate-400">データがありません</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Help & Stats Section */}
        <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 text-sm text-slate-600">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <ChartIcon className="w-5 h-5" />
            統計情報と計算方法
          </h3>
          
          <div className="grid md:grid-cols-2 gap-8 mb-6">
            <div className="bg-white p-4 rounded-lg border border-slate-200">
              <h4 className="font-bold text-orange-700 mb-2">投手データ</h4>
              <div className="flex justify-between mb-1"><span>平均点 (Mean):</span> <span className="font-mono">{pMean.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>標準偏差 (SD):</span> <span className="font-mono">{pStd.toFixed(2)}</span></div>
              <div className="text-xs text-slate-400 mt-2">対象人数: {pitcherScores.length}名</div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-slate-200">
              <h4 className="font-bold text-blue-700 mb-2">野手データ</h4>
              <div className="flex justify-between mb-1"><span>平均点 (Mean):</span> <span className="font-mono">{fMean.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>標準偏差 (SD):</span> <span className="font-mono">{fStd.toFixed(2)}</span></div>
              <div className="text-xs text-slate-400 mt-2">対象人数: {fielderScores.length}名</div>
            </div>
          </div>

          <div className="space-y-2">
            <p><span className="font-bold">偏差値の計算式:</span> <code>50 + 10 × (個人のスコア - 平均点) ÷ 標準偏差</code></p>
            <p>※ 平均点ぴったりの人が偏差値50になります。</p>
            <p>※ 標準偏差が0（全員同じ点数）の場合は一律50となります。</p>
            <p>※ 偏差値を見ることで、得点計算の方法が異なる「投手」と「野手」を、「それぞれの集団の中でどれくらい優秀か」という統一の指標で比較することができます。</p>
          </div>
        </div>
      </div>
    );
  };

  const renderInput = () => (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
        <div>
           <h2 className="text-xl font-bold text-slate-900">データ入力</h2>
           <p className="text-sm text-slate-500">選手ごとの成績をカウントしてください</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 w-full lg:w-auto bg-white p-2 rounded-xl shadow-sm border border-slate-200">
          <div className="flex bg-slate-100 p-1 rounded-lg">
             <button 
               onClick={() => setNewPlayerType('pitcher')}
               className={`px-3 py-1 text-sm rounded-md transition-all ${newPlayerType === 'pitcher' ? 'bg-white shadow text-orange-700 font-bold' : 'text-slate-500'}`}
             >
               投手
             </button>
             <button 
               onClick={() => setNewPlayerType('fielder')}
               className={`px-3 py-1 text-sm rounded-md transition-all ${newPlayerType === 'fielder' ? 'bg-white shadow text-blue-700 font-bold' : 'text-slate-500'}`}
             >
               野手
             </button>
          </div>
          <input 
            type="text" 
            value={newPlayerName}
            onChange={(e) => setNewPlayerName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addPlayer()}
            className="w-full sm:w-64 px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            placeholder="選手名を入力..."
          />
          <button 
            onClick={addPlayer}
            disabled={!newPlayerName.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium px-4 py-2 rounded-lg transition-colors whitespace-nowrap text-sm"
          >
            追加
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {players.map(player => {
            const currentScore = calculateTotalScore(player, rules);
            const playerRules = rules.filter(r => r.type === player.type);
            
            return (
              <div key={player.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                <div className={`p-4 border-b border-slate-100 flex justify-between items-center ${player.type === 'pitcher' ? 'bg-orange-50' : 'bg-blue-50'}`}>
                  <div>
                    <div className="flex items-center gap-2">
                       <h3 className="font-bold text-slate-800">{player.name}</h3>
                       <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${player.type === 'pitcher' ? 'bg-orange-200 text-orange-800' : 'bg-blue-200 text-blue-800'}`}>
                         {player.type === 'pitcher' ? 'P' : 'F'}
                       </span>
                    </div>
                    <div className="text-xs font-medium text-slate-500 mt-1">Score: <span className="text-slate-900 font-bold">{currentScore}</span></div>
                  </div>
                  <DeleteButton onDelete={() => deletePlayer(player.id)} className="p-1" />
                </div>
                
                <div className="p-4 flex-1 space-y-3">
                  {playerRules.map(rule => (
                    <div key={rule.id} className="flex items-center justify-between">
                      <div className="text-sm text-slate-600 truncate w-1/3" title={rule.name}>{rule.name}</div>
                      <div className="flex items-center space-x-2 bg-slate-50 rounded-lg p-1">
                        <button 
                          onClick={() => updateStat(player.id, rule.id, -1)}
                          className="w-7 h-7 flex items-center justify-center bg-white border border-slate-200 rounded text-slate-500 hover:border-red-300 hover:text-red-500 active:bg-red-50 transition-colors"
                        >
                          <MinusIcon className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center font-mono font-bold text-slate-700 text-sm">
                          {player.stats[rule.id] || 0}
                        </span>
                        <button 
                          onClick={() => updateStat(player.id, rule.id, 1)}
                          className="w-7 h-7 flex items-center justify-center bg-white border border-slate-200 rounded text-slate-500 hover:border-blue-300 hover:text-blue-600 active:bg-blue-50 transition-colors"
                        >
                          <PlusIcon className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {playerRules.length === 0 && <div className="text-center text-xs text-slate-400 py-4">評価項目が設定されていません</div>}
                </div>
              </div>
            );
        })}
      </div>
      {players.length === 0 && (
         <div className="text-center py-12 border-2 border-dashed border-slate-300 rounded-xl">
           <p className="text-slate-500">選手を登録してください</p>
         </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen pb-20">
      {renderHeader()}
      <main className="p-4 md:p-8">
        {activeTab === 'ranking' && renderRanking()}
        {activeTab === 'deviation' && renderDeviation()}
        {activeTab === 'input' && renderInput()}
        {activeTab === 'settings' && renderSettings()}
      </main>
    </div>
  );
}