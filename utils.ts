import { Player, MetricRule, PlayerType } from './types';

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 9);
};

export const calculateTotalScore = (player: Player, rules: MetricRule[]): number => {
  return rules
    .filter(rule => rule.type === player.type)
    .reduce((total, rule) => {
      const count = player.stats[rule.id] || 0;
      return total + (count * rule.points);
    }, 0);
};

// Statistics Helpers
export const calculateMean = (scores: number[]): number => {
  if (scores.length === 0) return 0;
  const sum = scores.reduce((a, b) => a + b, 0);
  return sum / scores.length;
};

export const calculateStandardDeviation = (scores: number[], mean: number): number => {
  if (scores.length === 0) return 0;
  const variance = scores.reduce((total, score) => total + Math.pow(score - mean, 2), 0) / scores.length;
  return Math.sqrt(variance);
};

export const calculateDeviationValue = (score: number, mean: number, stdDev: number): number => {
  if (stdDev === 0) return 50; // If all scores are identical, deviation is 50
  return 50 + 10 * ((score - mean) / stdDev);
};

export const exportToCSV = (players: Player[], rules: MetricRule[]) => {
  // Calculate stats for deviation
  const pitcherScores = players.filter(p => p.type === 'pitcher').map(p => calculateTotalScore(p, rules));
  const fielderScores = players.filter(p => p.type === 'fielder').map(p => calculateTotalScore(p, rules));

  const pMean = calculateMean(pitcherScores);
  const pStd = calculateStandardDeviation(pitcherScores, pMean);
  const fMean = calculateMean(fielderScores);
  const fStd = calculateStandardDeviation(fielderScores, fMean);

  // Sort players by deviation score descending
  const sortedPlayers = [...players].sort((a, b) => {
    const scoreA = calculateTotalScore(a, rules);
    const scoreB = calculateTotalScore(b, rules);
    const devA = calculateDeviationValue(scoreA, a.type === 'pitcher' ? pMean : fMean, a.type === 'pitcher' ? pStd : fStd);
    const devB = calculateDeviationValue(scoreB, b.type === 'pitcher' ? pMean : fMean, b.type === 'pitcher' ? pStd : fStd);
    return devB - devA;
  });

  // create header row
  const allRuleIds = rules.map(r => r.id);
  const headers = [
    'Overall Rank', 
    'Player Name', 
    'Type', 
    'Total Score', 
    'Deviation (偏差値)',
    ...rules.map(r => `[${r.type === 'pitcher' ? 'P' : 'F'}] ${r.name} (${r.points}pts)`)
  ];
  
  // create data rows
  const rows = sortedPlayers.map((p, index) => {
    const score = calculateTotalScore(p, rules);
    const mean = p.type === 'pitcher' ? pMean : fMean;
    const std = p.type === 'pitcher' ? pStd : fStd;
    const deviation = calculateDeviationValue(score, mean, std).toFixed(2);
    
    // Fill stats, leaving blank if the rule type doesn't match player type
    const ruleCounts = rules.map(r => {
      if (r.type !== p.type) return '-';
      return p.stats[r.id] || 0;
    });

    return [
      index + 1, 
      p.name, 
      p.type === 'pitcher' ? '投手' : '野手',
      score, 
      deviation, 
      ...ruleCounts
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  // Add BOM for Excel Japanese compatibility
  const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
  const blob = new Blob([bom, csvContent], { type: 'text/csv;charset=utf-8;' });
  
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `waves_metrics_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
