import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  CircleDot,
  Gauge,
  Wifi,
  WifiOff,
  Hand,
  Music,
} from "lucide-react";
import type { GameState } from "@/types/automation";

interface LiveMonitorProps {
  state: GameState;
}

export default function LiveMonitor({ state }: LiveMonitorProps) {
  return (
    <Card className="border-zinc-800 bg-zinc-950">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
          <Activity className="h-5 w-5 text-cyan-400" />
          Live Monitor
          {state.is_running && !state.is_paused && (
            <span className="relative flex h-3 w-3 ml-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Connection Status */}
        <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900 border border-zinc-800">
          <div className="flex items-center gap-3">
            {state.connected ? (
              <Wifi className="h-5 w-5 text-emerald-400" />
            ) : (
              <WifiOff className="h-5 w-5 text-zinc-500" />
            )}
            <div>
              <p className="text-sm font-medium text-white">Browser</p>
              <p className="text-xs text-zinc-500">
                {state.connected ? "Connected" : "Disconnected"}
              </p>
            </div>
          </div>
          <Badge
            variant="outline"
            className={
              state.connected
                ? "border-emerald-600 text-emerald-400"
                : "border-zinc-600 text-zinc-500"
            }
          >
            {state.connected ? "Online" : "Offline"}
          </Badge>
        </div>

        {/* Game Status */}
        <div className="flex items-center justify-between p-3 rounded-md bg-zinc-900 border border-zinc-800">
          <div className="flex items-center gap-3">
            <Music className="h-5 w-5 text-purple-400" />
            <div>
              <p className="text-sm font-medium text-white">Demo Mode</p>
              <p className="text-xs text-zinc-500">
                {state.in_game ? "Active" : "Not loaded"}
              </p>
            </div>
          </div>
          <Badge
            variant="outline"
            className={
              state.in_game
                ? "border-purple-600 text-purple-400"
                : "border-zinc-600 text-zinc-500"
            }
          >
            {state.in_game ? "Ready" : "Waiting"}
          </Badge>
        </div>

        {/* Multiplier Display */}
        <div
          className={`p-6 rounded-md border text-center ${
            state.is_holding
              ? "bg-amber-950/20 border-amber-700"
              : "bg-zinc-900 border-zinc-800"
          }`}
        >
          <div className="flex items-center justify-center gap-2 mb-2">
            <Gauge className="h-6 w-6 text-amber-400" />
            <span className="text-sm text-zinc-400">Current Multiplier</span>
          </div>
          <p
            className={`text-5xl font-bold tracking-tight ${
              state.is_holding ? "text-amber-400" : "text-zinc-600"
            }`}
          >
            {state.current_multiplier > 1
              ? `x${state.current_multiplier.toFixed(2)}`
              : "x1.00"}
          </p>
          {state.is_holding && (
            <div className="mt-3 flex items-center justify-center gap-2">
              <Hand className="h-4 w-4 text-amber-400 animate-pulse" />
              <span className="text-sm text-amber-400 animate-pulse">
                Holding Tile...
              </span>
            </div>
          )}
        </div>

        {/* Automation Status */}
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 rounded-md bg-zinc-900 border border-zinc-800 text-center">
            <CircleDot
              className={`h-5 w-5 mx-auto mb-1 ${
                state.is_running
                  ? state.is_paused
                    ? "text-amber-400"
                    : "text-emerald-400"
                  : "text-zinc-600"
              }`}
            />
            <p className="text-xs text-zinc-500">Status</p>
            <p
              className={`text-sm font-medium ${
                state.is_running
                  ? state.is_paused
                    ? "text-amber-400"
                    : "text-emerald-400"
                  : "text-zinc-400"
              }`}
            >
              {state.is_running
                ? state.is_paused
                  ? "Paused"
                  : "Running"
                : "Idle"}
            </p>
          </div>

          <div className="p-3 rounded-md bg-zinc-900 border border-zinc-800 text-center">
            <Hand
              className={`h-5 w-5 mx-auto mb-1 ${
                state.is_holding ? "text-amber-400" : "text-zinc-600"
              }`}
            />
            <p className="text-xs text-zinc-500">Holding</p>
            <p
              className={`text-sm font-medium ${
                state.is_holding ? "text-amber-400" : "text-zinc-400"
              }`}
            >
              {state.is_holding ? "Yes" : "No"}
            </p>
          </div>
        </div>

        {/* Strategy Badge */}
        {state.current_strategy && (
          <div className="flex items-center justify-center gap-2 p-2 rounded-md bg-zinc-900 border border-zinc-800">
            <span className="text-xs text-zinc-500">Strategy:</span>
            <Badge
              variant="outline"
              className="border-blue-600 text-blue-400 capitalize"
            >
              {state.current_strategy}
            </Badge>
          </div>
        )}

        {/* Status Message */}
        <div className="p-3 rounded-md bg-zinc-900 border border-zinc-800">
          <p className="text-xs text-zinc-500 mb-1">Last Action</p>
          <p className="text-sm text-zinc-300">{state.status_message}</p>
        </div>

        {/* Browser Screenshot */}
        {state.last_screenshot && (
          <div className="p-3 rounded-md bg-zinc-900 border border-zinc-800">
            <p className="text-xs text-zinc-500 mb-2">Browser View</p>
            <img 
              src={`/${state.last_screenshot}`} 
              alt="Live browser view" 
              className="w-full rounded-md border border-zinc-700"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
