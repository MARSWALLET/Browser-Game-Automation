import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, Zap, TrendingUp, TrendingDown } from "lucide-react";
import type { RoundRecord } from "@/types/automation";

interface RoundsHistoryProps {
  rounds: RoundRecord[];
}

export default function RoundsHistory({ rounds }: RoundsHistoryProps) {
  const recentRounds = [...rounds].reverse();

  return (
    <Card className="border-zinc-800 bg-zinc-950">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
          <History className="h-5 w-5 text-purple-400" />
          Round History
          <Badge variant="outline" className="ml-2 border-zinc-700 text-zinc-400">
            {rounds.length} rounds
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px]">
          <div className="space-y-2">
            {recentRounds.length === 0 && (
              <div className="text-center py-8 text-zinc-500">
                <History className="h-10 w-10 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No rounds recorded yet</p>
              </div>
            )}

            {recentRounds.map((round) => (
              <RoundRow key={round.round_id} round={round} />
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function RoundRow({ round }: { round: RoundRecord }) {
  const isWin = round.result === "cashout";
  const date = new Date(round.start_time * 1000);
  const timeStr = date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div
      className={`p-3 rounded-md border ${
        isWin
          ? "bg-emerald-950/30 border-emerald-900/50"
          : "bg-red-950/30 border-red-900/50"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isWin ? (
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-400" />
          )}
          <span className="text-white font-medium text-sm">
            #{round.round_id}
          </span>
          <span className="text-zinc-500 text-xs">{timeStr}</span>
        </div>

        <div className="flex items-center gap-3">
          <Badge
            variant="outline"
            className={
              isWin
                ? "border-emerald-600 text-emerald-400"
                : "border-red-600 text-red-400"
            }
          >
            {isWin ? (
              <span className="flex items-center gap-1">
                <Zap className="h-3 w-3" />
                x{round.cashout_multiplier.toFixed(2)}
              </span>
            ) : (
              <span>Crashed</span>
            )}
          </Badge>

          <span
            className={`text-sm font-bold ${
              round.profit >= 0 ? "text-emerald-400" : "text-red-400"
            }`}
          >
            {round.profit >= 0 ? "+" : ""}
            {round.profit.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="mt-1 text-xs text-zinc-500 flex items-center gap-2">
        <span className="capitalize bg-zinc-800 px-1.5 py-0.5 rounded">
          {round.strategy_used}
        </span>
        <span>Held {(round.hold_duration_ms / 1000).toFixed(1)}s</span>
        {round.boost_mode_triggered && (
          <span className="text-amber-400 flex items-center gap-0.5">
            <Zap className="h-3 w-3" />
            Boost
          </span>
        )}
        {round.notes && <span>{round.notes}</span>}
      </div>
    </div>
  );
}
