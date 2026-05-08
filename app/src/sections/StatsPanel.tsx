import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Trophy,
  Timer,
  DollarSign,
  Activity,
} from "lucide-react";
import type { StatsSummary } from "@/types/automation";

interface StatsPanelProps {
  stats: StatsSummary | null;
}

export default function StatsPanel({ stats }: StatsPanelProps) {
  if (!stats || stats.status === "waiting") {
    return (
      <Card className="border-zinc-800 bg-zinc-950">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-400" />
            Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-zinc-500">
            <Activity className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p className="text-sm">No data yet. Start automation to collect statistics.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isProfit = stats.total_profit >= 0;
  const isRoiPositive = stats.roi_percent >= 0;

  return (
    <div className="space-y-4">
      {/* Main Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="border-zinc-800 bg-zinc-950">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-500 mb-1">Total Rounds</p>
                <p className="text-2xl font-bold text-white">{stats.total_rounds}</p>
              </div>
              <Activity className="h-8 w-8 text-zinc-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-950">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-500 mb-1">Cashout Rate</p>
                <p className="text-2xl font-bold text-emerald-400">
                  {stats.cashout_rate}%
                </p>
              </div>
              <Trophy className="h-8 w-8 text-emerald-600" />
            </div>
            <Progress
              value={stats.cashout_rate}
              className="mt-2 h-1.5 bg-zinc-800"
            />
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-950">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-500 mb-1">Total Profit</p>
                <p
                  className={`text-2xl font-bold ${
                    isProfit ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {isProfit ? "+" : ""}
                  {stats.total_profit.toFixed(2)}
                </p>
              </div>
              {isProfit ? (
                <TrendingUp className="h-8 w-8 text-emerald-600" />
              ) : (
                <TrendingDown className="h-8 w-8 text-red-600" />
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-zinc-800 bg-zinc-950">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-500 mb-1">ROI</p>
                <p
                  className={`text-2xl font-bold ${
                    isRoiPositive ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {isRoiPositive ? "+" : ""}
                  {stats.roi_percent.toFixed(1)}%
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <Card className="border-zinc-800 bg-zinc-950">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-white">
            Performance Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500">Wins (Cashouts)</span>
              <span className="text-emerald-400 font-medium">
                {stats.total_cashouts}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Losses (Crashes)</span>
              <span className="text-red-400 font-medium">
                {stats.total_losses}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Avg Multiplier</span>
              <span className="text-white font-medium">
                x{stats.avg_multiplier.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Avg Hold Time</span>
              <span className="text-white font-medium">
                {(stats.avg_hold_time_ms / 1000).toFixed(1)}s
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Longest Win Streak</span>
              <span className="text-emerald-400 font-medium">
                {stats.longest_win_streak}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Longest Loss Streak</span>
              <span className="text-red-400 font-medium">
                {stats.longest_loss_streak}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Current Streak</span>
              <span
                className={`font-medium ${
                  stats.current_streak >= 0
                    ? "text-emerald-400"
                    : "text-red-400"
                }`}
              >
                {stats.current_streak >= 0 ? "+" : ""}
                {stats.current_streak}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">Runtime</span>
              <span className="text-white font-medium flex items-center gap-1">
                <Timer className="h-3 w-3" />
                {formatRuntime(stats.runtime_seconds)}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Multiplier Distribution */}
      {stats.multiplier_distribution &&
        stats.multiplier_distribution.count > 0 && (
          <Card className="border-zinc-800 bg-zinc-950">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-white">
                Cashout Multiplier Distribution
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Mean</span>
                  <span className="text-white">
                    x{stats.multiplier_distribution.mean}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Median</span>
                  <span className="text-white">
                    x{stats.multiplier_distribution.median}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Std Dev</span>
                  <span className="text-white">
                    x{stats.multiplier_distribution.std}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">Range</span>
                  <span className="text-white">
                    x{stats.multiplier_distribution.min} - x
                    {stats.multiplier_distribution.max}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">P25</span>
                  <span className="text-blue-400">
                    x{stats.multiplier_distribution.percentile_25}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500">P75</span>
                  <span className="text-blue-400">
                    x{stats.multiplier_distribution.percentile_75}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

      {/* Strategy Performance */}
      {Object.keys(stats.strategy_performance).length > 0 && (
        <Card className="border-zinc-800 bg-zinc-950">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-white">
              Strategy Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(stats.strategy_performance).map(
              ([name, perf]) => (
                <div
                  key={name}
                  className="p-3 rounded-md bg-zinc-900 border border-zinc-800"
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white font-medium capitalize">
                      {name}
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        perf.total_profit >= 0
                          ? "text-emerald-400"
                          : "text-red-400"
                      }`}
                    >
                      {perf.total_profit >= 0 ? "+" : ""}
                      {perf.total_profit.toFixed(2)}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-zinc-500">Rounds</span>
                      <p className="text-white">{perf.rounds}</p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Win Rate</span>
                      <p className="text-emerald-400">{perf.win_rate}%</p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Avg Profit</span>
                      <p
                        className={
                          perf.avg_profit >= 0
                            ? "text-emerald-400"
                            : "text-red-400"
                        }
                      >
                        {perf.avg_profit >= 0 ? "+" : ""}
                        {perf.avg_profit.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </div>
              )
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function formatRuntime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}
