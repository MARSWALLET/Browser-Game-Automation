"""
Statistics tracking module for PlayMe Automation
Educational purposes only - demo mode analysis
"""
import json
import time
import numpy as np
from dataclasses import dataclass, field, asdict
from typing import List, Dict, Optional
from collections import deque
import statistics as stats_module


@dataclass
class RoundRecord:
    """Records a single game round"""
    round_id: int
    start_time: float
    end_time: float = 0.0
    strategy_used: str = ""
    max_multiplier_seen: float = 1.0
    cashout_multiplier: float = 1.0
    result: str = ""  # "win", "loss", "cashout"
    profit: float = 0.0
    balance_after: float = 0.0
    bet_amount: float = 0.0
    tiles_held: int = 0
    boost_mode_triggered: bool = False
    hold_duration_ms: int = 0
    notes: str = ""


class GameStatistics:
    """Tracks and analyzes game statistics"""

    def __init__(self, max_history: int = 1000):
        self.rounds: deque = deque(maxlen=max_history)
        self.start_time = time.time()
        self.total_bets = 0
        self.total_cashouts = 0
        self.total_losses = 0
        self.current_balance = 0.0
        self.starting_balance = 0.0
        self.peak_balance = 0.0
        self.current_streak = 0
        self.longest_win_streak = 0
        self.longest_loss_streak = 0
        self._lock = False

    def add_round(self, record: RoundRecord):
        """Add a round record to history"""
        self.rounds.append(record)

        if record.result == "cashout":
            self.total_cashouts += 1
            self.current_streak = max(0, self.current_streak) + 1
            self.longest_win_streak = max(self.longest_win_streak, self.current_streak)
        elif record.result == "loss":
            self.total_losses += 1
            self.current_streak = min(0, self.current_streak) - 1
            self.longest_loss_streak = max(self.longest_loss_streak, abs(self.current_streak))

        self.total_bets += 1
        self.current_balance = record.balance_after
        self.peak_balance = max(self.peak_balance, self.current_balance)

    def get_multiplier_distribution(self) -> Dict:
        """Get distribution of cashout multipliers"""
        cashouts = [r.cashout_multiplier for r in self.rounds if r.result == "cashout"]
        if not cashouts:
            return {}

        return {
            "count": len(cashouts),
            "mean": round(np.mean(cashouts), 2),
            "median": round(np.median(cashouts), 2),
            "std": round(np.std(cashouts), 2),
            "min": round(min(cashouts), 2),
            "max": round(max(cashouts), 2),
            "percentile_25": round(np.percentile(cashouts, 25), 2),
            "percentile_75": round(np.percentile(cashouts, 75), 2),
            "percentile_90": round(np.percentile(cashouts, 90), 2),
        }

    def get_strategy_performance(self) -> Dict:
        """Get performance breakdown by strategy"""
        strategies = {}
        for r in self.rounds:
            s = r.strategy_used
            if s not in strategies:
                strategies[s] = {"rounds": 0, "wins": 0, "losses": 0, "total_profit": 0.0}
            strategies[s]["rounds"] += 1
            if r.result == "cashout":
                strategies[s]["wins"] += 1
            elif r.result == "loss":
                strategies[s]["losses"] += 1
            strategies[s]["total_profit"] += r.profit

        for s in strategies:
            data = strategies[s]
            data["win_rate"] = round(data["wins"] / max(data["rounds"], 1) * 100, 1)
            data["avg_profit"] = round(data["total_profit"] / max(data["rounds"], 1), 2)

        return strategies

    def get_recent_rounds(self, count: int = 20) -> List[dict]:
        """Get recent round records"""
        recent = list(self.rounds)[-count:]
        return [asdict(r) for r in recent]

    def get_summary(self) -> dict:
        """Get overall summary statistics"""
        if not self.rounds:
            return {
                "status": "waiting",
                "message": "No rounds recorded yet. Start automation to collect data.",
                "runtime_seconds": int(time.time() - self.start_time),
            }

        all_profits = [r.profit for r in self.rounds]
        cashouts = [r for r in self.rounds if r.result == "cashout"]
        losses = [r for r in self.rounds if r.result == "loss"]

        roi = ((self.current_balance - self.starting_balance) / max(self.starting_balance, 1)) * 100

        return {
            "status": "active",
            "runtime_seconds": int(time.time() - self.start_time),
            "total_rounds": len(self.rounds),
            "total_bets": self.total_bets,
            "total_cashouts": self.total_cashouts,
            "total_losses": self.total_losses,
            "cashout_rate": round(self.total_cashouts / max(self.total_bets, 1) * 100, 1),
            "starting_balance": round(self.starting_balance, 2),
            "current_balance": round(self.current_balance, 2),
            "peak_balance": round(self.peak_balance, 2),
            "total_profit": round(sum(all_profits), 2),
            "roi_percent": round(roi, 2),
            "avg_multiplier": round(np.mean([r.cashout_multiplier for r in cashouts]), 2) if cashouts else 0,
            "avg_hold_time_ms": round(np.mean([r.hold_duration_ms for r in self.rounds if r.hold_duration_ms > 0]), 0) if self.rounds else 0,
            "longest_win_streak": self.longest_win_streak,
            "longest_loss_streak": self.longest_loss_streak,
            "current_streak": self.current_streak,
            "multiplier_distribution": self.get_multiplier_distribution(),
            "strategy_performance": self.get_strategy_performance(),
            "recent_rounds": self.get_recent_rounds(10),
        }

    def export_data(self, filepath: str):
        """Export round data to JSON"""
        data = {
            "summary": self.get_summary(),
            "all_rounds": [asdict(r) for r in self.rounds],
            "export_time": time.time(),
        }
        with open(filepath, 'w') as f:
            json.dump(data, f, indent=2)

    def reset(self):
        """Reset all statistics"""
        self.rounds.clear()
        self.start_time = time.time()
        self.total_bets = 0
        self.total_cashouts = 0
        self.total_losses = 0
        self.current_streak = 0
        self.longest_win_streak = 0
        self.longest_loss_streak = 0
