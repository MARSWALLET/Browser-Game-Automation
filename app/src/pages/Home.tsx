import { useState, useEffect, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Toaster, toast } from "sonner";
import {
  LayoutDashboard,
  BarChart3,
  History,
  BookOpen,
  Terminal,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { api } from "@/services/api";
import type { GameState, Strategies, StatsSummary, RoundRecord } from "@/types/automation";

import ControlPanel from "@/sections/ControlPanel";
import LiveMonitor from "@/sections/LiveMonitor";
import StatsPanel from "@/sections/StatsPanel";
import RoundsHistory from "@/sections/RoundsHistory";
import InfoPanel from "@/sections/InfoPanel";

export default function Home() {
  const [state, setState] = useState<GameState>({
    connected: false,
    in_game: false,
    is_running: false,
    is_paused: false,
    current_strategy: "conservative",
    current_multiplier: 1.0,
    is_holding: false,
    status_message: "Idle - Click Launch Browser to start",
    balance: 0,
  });

  const [strategies, setStrategies] = useState<Strategies>({});
  const [stats, setStats] = useState<StatsSummary | null>(null);
  const [rounds, setRounds] = useState<RoundRecord[]>([]);
  const [loading, setLoading] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = useCallback((msg: string) => {
    setLogs((prev) => [...prev.slice(-99), `[${new Date().toLocaleTimeString()}] ${msg}`]);
  }, []);

  // Fetch strategies on mount
  useEffect(() => {
    api.getStrategies().then((data) => {
      setStrategies(data);
    });

    // Connect WebSocket
    api.connectWebSocket((message) => {
      if (message.type === "state_update") {
        setState((prev) => ({ ...prev, ...message.data }));
      }
    });

    // Poll stats
    const statsInterval = setInterval(async () => {
      try {
        const data = await api.getStats();
        setStats(data);
        if (data.recent_rounds) {
          setRounds(data.recent_rounds);
        }
      } catch (e) {
        // Backend not running
      }
    }, 2000);

    return () => {
      api.disconnectWebSocket();
      clearInterval(statsInterval);
    };
  }, []);

  const handleAction = async (action: string, ...args: any[]) => {
    setLoading(action);
    try {
      let result;
      switch (action) {
        case "launch":
          result = await api.launchBrowser();
          addLog("Browser launched");
          toast.success("Browser launched");
          break;
        case "navigate":
          result = await api.navigateToGame();
          addLog("Navigated to game");
          toast.success("Navigated to game page");
          break;
        case "demo":
          result = await api.enterDemoMode();
          addLog("Entered demo mode");
          toast.success("Demo mode activated");
          break;
        case "start":
          result = await api.startAutomation(args[0]);
          addLog(`Started automation with ${args[0]} strategy`);
          toast.success(`Automation started: ${args[0]}`);
          break;
        case "stop":
          result = await api.stopAutomation();
          addLog("Automation stopped");
          toast.info("Automation stopped");
          break;
        case "pause":
          result = await api.pauseAutomation();
          addLog("Automation paused");
          toast.info("Automation paused");
          break;
        case "resume":
          result = await api.resumeAutomation();
          addLog("Automation resumed");
          toast.success("Automation resumed");
          break;
        case "strategy":
          result = await api.setStrategy(args[0]);
          addLog(`Strategy changed to ${args[0]}`);
          break;
        case "browserMode":
          result = await api.setBrowserMode(args[0]);
          addLog(`Browser mode changed to ${args[0]}`);
          toast.info(`Browser mode: ${args[0]}`);
          break;
        case "reset":
          result = await api.resetStats();
          setStats(null);
          setRounds([]);
          addLog("Statistics reset");
          toast.info("Statistics reset");
          break;
        case "export":
          result = await api.exportStats();
          addLog(`Stats exported to ${result.filepath}`);
          toast.success("Statistics exported");
          break;
        case "close":
          result = await api.closeBrowser();
          addLog("Browser closed");
          toast.info("Browser closed");
          break;
        default:
          break;
      }
    } catch (error: any) {
      const msg = error.message || "Action failed";
      addLog(`Error: ${msg}`);
      toast.error(msg);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#18181b",
            border: "1px solid #27272a",
            color: "#fff",
          },
        }}
      />

      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center">
              <Terminal className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">
                PlayMe Automation Lab
              </h1>
              <p className="text-xs text-zinc-500">
                Educational Browser Automation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Status Indicators */}
            <div className="flex items-center gap-2 text-xs">
              <div
                className={`w-2 h-2 rounded-full ${
                  state.connected ? "bg-emerald-400" : "bg-zinc-600"
                }`}
              />
              <span className="text-zinc-400">Browser</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div
                className={`w-2 h-2 rounded-full ${
                  state.in_game ? "bg-purple-400" : "bg-zinc-600"
                }`}
              />
              <span className="text-zinc-400">Demo Mode</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div
                className={`w-2 h-2 rounded-full ${
                  state.is_running
                    ? state.is_paused
                      ? "bg-amber-400"
                      : "bg-emerald-400"
                    : "bg-zinc-600"
                }`}
              />
              <span className="text-zinc-400">Automation</span>
            </div>

            {loading && (
              <div className="flex items-center gap-2 text-xs text-blue-400">
                <Loader2 className="h-3 w-3 animate-spin" />
                Working...
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Warning Banner */}
      <div className="bg-amber-950/30 border-b border-amber-900/30">
        <div className="max-w-[1600px] mx-auto px-4 py-2 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
          <p className="text-xs text-amber-400">
            <strong>Educational Use Only:</strong> This tool only interacts with
            demo/practice mode. No real-money gambling. For learning browser
            automation and game strategy analysis.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto px-4 py-6">
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger
              value="dashboard"
              className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
            >
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger
              value="statistics"
              className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Statistics
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
            >
              <History className="h-4 w-4 mr-2" />
              History
            </TabsTrigger>
            <TabsTrigger
              value="guide"
              className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
            >
              <BookOpen className="h-4 w-4 mr-2" />
              Guide
            </TabsTrigger>
            <TabsTrigger
              value="logs"
              className="data-[state=active]:bg-zinc-800 data-[state=active]:text-white"
            >
              <Terminal className="h-4 w-4 mr-2" />
              Logs
            </TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Controls */}
              <div className="space-y-6">
                <ControlPanel
                  state={state}
                  strategies={strategies}
                  onLaunch={() => handleAction("launch")}
                  onNavigate={() => handleAction("navigate")}
                  onDemoMode={() => handleAction("demo")}
                  onStart={(s) => handleAction("start", s)}
                  onStop={() => handleAction("stop")}
                  onPause={() => handleAction("pause")}
                  onResume={() => handleAction("resume")}
                  onStrategyChange={(s) => handleAction("strategy", s)}
                  onBrowserModeChange={(m) => handleAction("browserMode", m)}
                />
              </div>

              {/* Center/Right - Live Monitor */}
              <div className="lg:col-span-2">
                <LiveMonitor state={state} />
              </div>
            </div>
          </TabsContent>

          {/* Statistics Tab */}
          <TabsContent value="statistics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <StatsPanel stats={stats} />
              </div>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800">
                  <h3 className="text-sm font-medium text-white mb-3">
                    Actions
                  </h3>
                  <div className="space-y-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full border-zinc-700 hover:bg-zinc-800"
                      onClick={() => handleAction("export")}
                    >
                      Export Data
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full border-red-900 text-red-400 hover:bg-red-950"
                      onClick={() => handleAction("reset")}
                    >
                      Reset Statistics
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <RoundsHistory rounds={rounds} />
              </div>
              <div>
                <StatsPanel stats={stats} />
              </div>
            </div>
          </TabsContent>

          {/* Guide Tab */}
          <TabsContent value="guide" className="space-y-6">
            <div className="max-w-3xl">
              <InfoPanel />
            </div>
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs" className="space-y-6">
            <div className="rounded-lg bg-zinc-900 border border-zinc-800 p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-zinc-400" />
                  Event Logs
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-zinc-500 hover:text-white"
                  onClick={() => setLogs([])}
                >
                  Clear
                </Button>
              </div>
              <div className="bg-zinc-950 rounded-md p-3 border border-zinc-800 h-[500px] overflow-y-auto font-mono text-xs">
                {logs.length === 0 ? (
                  <p className="text-zinc-600">No logs yet...</p>
                ) : (
                  logs.map((log, i) => (
                    <div
                      key={i}
                      className={`py-0.5 ${
                        log.includes("Error")
                          ? "text-red-400"
                          : log.includes("Started") || log.includes("success")
                          ? "text-emerald-400"
                          : log.includes("Stopped") || log.includes("Paused")
                          ? "text-amber-400"
                          : "text-zinc-400"
                      }`}
                    >
                      {log}
                    </div>
                  ))
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
