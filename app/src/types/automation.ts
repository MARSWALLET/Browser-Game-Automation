export interface GameState {
  connected: boolean;
  in_game: boolean;
  is_running: boolean;
  is_paused: boolean;
  current_strategy: string;
  current_multiplier: number;
  is_holding: boolean;
  status_message: string;
  balance: number;
}

export interface Strategy {
  name: string;
  description: string;
  min_cashout: number;
  max_cashout: number;
  bet_size_percent: number;
  max_holds: number;
  wait_for_boost?: boolean;
}

export interface Strategies {
  [key: string]: Strategy;
}

export interface RoundRecord {
  round_id: number;
  start_time: number;
  end_time: number;
  strategy_used: string;
  max_multiplier_seen: number;
  cashout_multiplier: number;
  result: string;
  profit: number;
  balance_after: number;
  bet_amount: number;
  tiles_held: number;
  boost_mode_triggered: boolean;
  hold_duration_ms: number;
  notes: string;
}

export interface StrategyPerformance {
  rounds: number;
  wins: number;
  losses: number;
  total_profit: number;
  win_rate: number;
  avg_profit: number;
}

export interface StatsSummary {
  status: string;
  message?: string;
  runtime_seconds: number;
  total_rounds: number;
  total_bets: number;
  total_cashouts: number;
  total_losses: number;
  cashout_rate: number;
  starting_balance: number;
  current_balance: number;
  peak_balance: number;
  total_profit: number;
  roi_percent: number;
  avg_multiplier: number;
  avg_hold_time_ms: number;
  longest_win_streak: number;
  longest_loss_streak: number;
  current_streak: number;
  multiplier_distribution: {
    count: number;
    mean: number;
    median: number;
    std: number;
    min: number;
    max: number;
    percentile_25: number;
    percentile_75: number;
    percentile_90: number;
  } | Record<string, never>;
  strategy_performance: Record<string, StrategyPerformance>;
  recent_rounds: RoundRecord[];
}
