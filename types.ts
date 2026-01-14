export type PlayerType = 'pitcher' | 'fielder';

export interface MetricRule {
  id: string;
  name: string;
  points: number;
  type: PlayerType;
}

export interface Player {
  id: string;
  name: string;
  type: PlayerType;
  // stats maps metricRule.id to the count of times it happened
  stats: Record<string, number>; 
}

export type TabView = 'ranking' | 'input' | 'settings' | 'deviation';
