import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Alert,
  AlertDescription,
} from "@/components/ui/alert";
import {
  BookOpen,
  Shield,
  Info,
  Music,
  Zap,
  MousePointer,
  BarChart3,
  GraduationCap,
} from "lucide-react";

export default function InfoPanel() {
  return (
    <Card className="border-zinc-800 bg-zinc-950">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-white flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-orange-400" />
          About & Guide
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Educational Notice */}
        <Alert className="bg-blue-950/30 border-blue-900/50">
          <GraduationCap className="h-4 w-4 text-blue-400" />
          <AlertDescription className="text-blue-300 text-xs">
            This tool is for <strong>educational purposes only</strong>. It
            automates interactions with the demo/practice mode of Play Me to
            study game mechanics, test strategies, and learn browser automation
            techniques. No real money is involved.
          </AlertDescription>
        </Alert>

        {/* Game Description */}
        <Alert className="bg-zinc-900 border-zinc-800">
          <Info className="h-4 w-4 text-zinc-400" />
          <AlertDescription className="text-zinc-400 text-xs">
            <strong>Play Me</strong> by Galaxsys is a music-rhythm crash game.
            Tiles scroll down in sync with music. Hold them to build multipliers
            (up to x10,000), but cash out before they crash! Features Boost Mode
            (golden tiles) with guaranteed wins. RTP: 97%.
          </AlertDescription>
        </Alert>

        {/* FAQ Accordion */}
        <Accordion type="single" collapsible className="w-full">
          <AccordionItem value="controls" className="border-zinc-800">
            <AccordionTrigger className="text-sm text-zinc-300 hover:text-white">
              <div className="flex items-center gap-2">
                <MousePointer className="h-4 w-4 text-zinc-500" />
                How to Use
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-xs text-zinc-400 space-y-2">
              <ol className="list-decimal list-inside space-y-1">
                <li>
                  Click <strong>Launch Browser</strong> to start Chromium
                </li>
                <li>
                  Click <strong>Navigate to Game</strong> to load the game page
                </li>
                <li>
                  Click <strong>Enter Demo Mode</strong> to access free play
                </li>
                <li>
                  Select a <strong>Strategy</strong> from the dropdown
                </li>
                <li>
                  Click <strong>Start Automation</strong> to begin
                </li>
                <li>
                  Watch the Live Monitor and Statistics panels for real-time
                  data
                </li>
              </ol>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="strategies" className="border-zinc-800">
            <AccordionTrigger className="text-sm text-zinc-300 hover:text-white">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-zinc-500" />
                Strategy Guide
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-xs text-zinc-400 space-y-2">
              <div className="space-y-2">
                <div className="p-2 rounded bg-emerald-950/20 border border-emerald-900/30">
                  <p className="text-emerald-400 font-medium">Conservative</p>
                  <p>
                    Cashes out at x2-x5. Low risk, steady small wins. Best for
                    learning.
                  </p>
                </div>
                <div className="p-2 rounded bg-blue-950/20 border border-blue-900/30">
                  <p className="text-blue-400 font-medium">Moderate</p>
                  <p>
                    Cashes out at x5-x10. Balanced risk/reward. Good for
                    experienced players.
                  </p>
                </div>
                <div className="p-2 rounded bg-red-950/20 border border-red-900/30">
                  <p className="text-red-400 font-medium">Aggressive</p>
                  <p>
                    Waits for x10+. High risk, high reward. For large bankrolls
                    only.
                  </p>
                </div>
                <div className="p-2 rounded bg-amber-950/20 border border-amber-900/30">
                  <p className="text-amber-400 font-medium">Boost Hunter</p>
                  <p>
                    Waits for golden Boost Mode tiles that guarantee wins.
                  </p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="gameplay" className="border-zinc-800">
            <AccordionTrigger className="text-sm text-zinc-300 hover:text-white">
              <div className="flex items-center gap-2">
                <Music className="h-4 w-4 text-zinc-500" />
                Game Mechanics
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-xs text-zinc-400 space-y-2">
              <ul className="space-y-1">
                <li>
                  <strong>Multipliers:</strong> Start at x1.00, grow randomly up
                  to x10,000
                </li>
                <li>
                  <strong>Cashout:</strong> Lock in your multiplier before the
                  tile crashes
                </li>
                <li>
                  <strong>Crashing:</strong> Multipliers can stop randomly at
                  any moment
                </li>
                <li>
                  <strong>Boost Mode:</strong> Golden tiles that grow
                  multipliers faster and cannot crash
                </li>
                <li>
                  <strong>Tile Switching:</strong> Switch between tiles without
                  resetting your multiplier
                </li>
              </ul>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="automation" className="border-zinc-800">
            <AccordionTrigger className="text-sm text-zinc-300 hover:text-white">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-zinc-500" />
                How Automation Works
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-xs text-zinc-400 space-y-2">
              <ul className="space-y-1">
                <li>
                  Uses <strong>Playwright</strong> to control a real Chromium
                  browser
                </li>
                <li>
                  Adds <strong>human-like delays</strong> (300ms-1.2s between
                  actions)
                </li>
                <li>
                  <strong>Randomization</strong> prevents predictable patterns
                </li>
                <li>
                  <strong>Demo mode only</strong> - no real money involved
                </li>
                <li>
                  Tracks <strong>statistics</strong> for strategy analysis
                </li>
                <li>
                  WebSocket provides <strong>real-time updates</strong>
                </li>
              </ul>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="safety" className="border-zinc-800">
            <AccordionTrigger className="text-sm text-zinc-300 hover:text-white">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-zinc-500" />
                Safety & Ethics
              </div>
            </AccordionTrigger>
            <AccordionContent className="text-xs text-zinc-400 space-y-2">
              <ul className="space-y-1">
                <li>
                  This tool only interacts with <strong>demo/practice mode</strong>
                </li>
                <li>
                  No real-money gambling functionality is included
                </li>
                <li>
                  Automation includes delays to mimic human behavior
                </li>
                <li>
                  For <strong>educational and research purposes only</strong>
                </li>
                <li>
                  Respect the platform's Terms of Service
                </li>
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </CardContent>
    </Card>
  );
}
