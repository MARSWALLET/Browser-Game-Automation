import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Play,
  Pause,
  Square,
  Chrome,
  Gamepad2,
  LogIn,
  RotateCcw,
  SkipForward,
} from "lucide-react";
import type { GameState, Strategies } from "@/types/automation";

interface ControlPanelProps {
  state: GameState;
  strategies: Strategies;
  onLaunch: () => void;
  onNavigate: () => void;
  onDemoMode: () => void;
  onStart: (strategy: string) => void;
  onStop: () => void;
  onPause: () => void;
  onResume: () => void;
  onStrategyChange: (strategy: string) => void;
  onBrowserModeChange: (mode: string) => void;
}

export default function ControlPanel({
  state,
  strategies,
  onLaunch,
  onNavigate,
  onDemoMode,
  onStart,
  onStop,
  onPause,
  onResume,
  onStrategyChange,
  onBrowserModeChange,
}: ControlPanelProps) {
  const [selectedStrategy, setSelectedStrategy] = useState("conservative");
  const [browserMode, setBrowserMode] = useState(state.browser_mode || "headless");

  const handleStrategyChange = (value: string) => {
    setSelectedStrategy(value);
    onStrategyChange(value);
  };

  return (
    <Card className="border-zinc-800 bg-zinc-950">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
          <Gamepad2 className="h-5 w-5 text-emerald-400" />
          Control Panel
        </CardTitle>
        <CardDescription>
          Manage browser automation and gameplay
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Browser Mode Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">
            Browser Mode
          </label>
          <Select
            value={browserMode}
            onValueChange={(value) => {
              setBrowserMode(value);
              onBrowserModeChange(value);
            }}
            disabled={state.connected}
          >
            <SelectTrigger className="w-full bg-zinc-900 border-zinc-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700">
              <SelectItem value="headless">
                <span>Headless (Background)</span>
              </SelectItem>
              <SelectItem value="headed">
                <span>Headed (Visual)</span>
              </SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-zinc-500">
            {browserMode === "headed" 
              ? "Shows actual browser window with visible interactions" 
              : "Runs in background without visible browser"}
          </p>
        </div>

        {/* Browser Controls */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onLaunch}
            disabled={state.connected}
            className="border-zinc-700 hover:bg-zinc-800"
          >
            <Chrome className="mr-2 h-4 w-4" />
            Launch Browser
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onNavigate}
            disabled={!state.connected || state.in_game}
            className="border-zinc-700 hover:bg-zinc-800"
          >
            <LogIn className="mr-2 h-4 w-4" />
            Navigate to Game
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={onDemoMode}
            disabled={!state.connected || state.in_game}
            className="border-zinc-700 hover:bg-zinc-800"
          >
            <SkipForward className="mr-2 h-4 w-4" />
            Enter Demo Mode
          </Button>
        </div>

        {/* Strategy Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-zinc-300">
            Automation Strategy
          </label>
          <Select
            value={selectedStrategy}
            onValueChange={handleStrategyChange}
            disabled={state.is_running}
          >
            <SelectTrigger className="w-full bg-zinc-900 border-zinc-700">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700">
              {Object.entries(strategies).map(([key, strat]) => (
                <SelectItem key={key} value={key}>
                  <div className="flex flex-col">
                    <span>{strat.name}</span>
                    <span className="text-xs text-zinc-500">
                      {strat.description}
                    </span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap gap-2">
          {!state.is_running ? (
            <Button
              variant="default"
              size="sm"
              onClick={() => onStart(selectedStrategy)}
              disabled={!state.in_game}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Play className="mr-2 h-4 w-4" />
              Start Automation
            </Button>
          ) : (
            <>
              {state.is_paused ? (
                <Button
                  variant="default"
                  size="sm"
                  onClick={onResume}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Play className="mr-2 h-4 w-4" />
                  Resume
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onPause}
                  className="border-amber-600 text-amber-400 hover:bg-amber-950"
                >
                  <Pause className="mr-2 h-4 w-4" />
                  Pause
                </Button>
              )}
              <Button
                variant="destructive"
                size="sm"
                onClick={onStop}
              >
                <Square className="mr-2 h-4 w-4" />
                Stop
              </Button>
            </>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => onStart(selectedStrategy)}
            disabled={!state.in_game || state.is_running}
            className="border-zinc-700 hover:bg-zinc-800"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Restart
          </Button>
        </div>

        {/* Status Display */}
        <div className="rounded-md bg-zinc-900 p-3 border border-zinc-800">
          <div className="flex items-center gap-2 mb-2">
            <div
              className={`w-2.5 h-2.5 rounded-full ${
                state.is_running
                  ? state.is_paused
                    ? "bg-amber-400 animate-pulse"
                    : "bg-emerald-400 animate-pulse"
                  : state.connected
                  ? "bg-blue-400"
                  : "bg-zinc-500"
              }`}
            />
            <span className="text-sm font-medium text-zinc-200">
              {state.is_running
                ? state.is_paused
                  ? "Paused"
                  : "Running"
                : state.connected
                ? "Connected"
                : "Disconnected"}
            </span>
          </div>
          <p className="text-xs text-zinc-400 truncate">
            {state.status_message}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
