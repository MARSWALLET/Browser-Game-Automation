"""
Configuration for PlayMe Automation
Educational automation for demo mode only
"""
import os

# Game URL - demo mode only
GAME_URL = "https://1win.ng/casino/play/v_galaxsysgames:playme?p=d2qb"

# Automation settings
DEFAULT_BROWSER = "chromium"
# Use actual browser (headed) for visual debugging, headless for background automation
HEADLESS = os.getenv("HEADLESS", "true").lower() == "true"
BROWSER_MODES = {
    "headless": {"headless": True, "name": "Headless (Background)", "description": "Run without visible browser window"},
    "headed": {"headless": False, "name": "Headed (Visual)", "description": "Show actual browser with interactions"},
}

# Timing settings (human-like delays, in milliseconds)
MIN_CLICK_DELAY = 300
MAX_CLICK_DELAY = 1200
MIN_HOLD_DURATION = 1500
MAX_HOLD_DURATION = 5000
MIN_BETWEEN_ROUNDS = 2000
MAX_BETWEEN_ROUNDS = 5000

# Strategy presets
STRATEGIES = {
    "conservative": {
        "name": "Conservative",
        "description": "Low risk - Cash out at x2-x5 multipliers",
        "min_cashout": 2.0,
        "max_cashout": 5.0,
        "bet_size_percent": 5,
        "max_holds": 3,
    },
    "moderate": {
        "name": "Moderate",
        "description": "Balanced - Cash out at x5-x10 multipliers",
        "min_cashout": 5.0,
        "max_cashout": 10.0,
        "bet_size_percent": 10,
        "max_holds": 5,
    },
    "aggressive": {
        "name": "Aggressive",
        "description": "High risk - Wait for x10+ multipliers",
        "min_cashout": 10.0,
        "max_cashout": 50.0,
        "bet_size_percent": 20,
        "max_holds": 8,
    },
    "boost_hunter": {
        "name": "Boost Hunter",
        "description": "Wait for golden Boost Mode tiles",
        "min_cashout": 3.0,
        "max_cashout": 15.0,
        "bet_size_percent": 15,
        "max_holds": 10,
        "wait_for_boost": True,
    },
}

# Game region of interest (relative coordinates within game canvas)
TILE_REGIONS = [
    {"name": "tile_1", "x": 0.20, "y": 0.60, "width": 0.15, "height": 0.20},
    {"name": "tile_2", "x": 0.40, "y": 0.60, "width": 0.15, "height": 0.20},
    {"name": "tile_3", "x": 0.60, "y": 0.60, "width": 0.15, "height": 0.20},
    {"name": "tile_4", "x": 0.80, "y": 0.60, "width": 0.15, "height": 0.20},
]
