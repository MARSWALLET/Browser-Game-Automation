# PlayMe Automation Lab

> **Educational Browser Automation Project**  
> For studying game mechanics, testing strategies, and learning automation techniques in demo/practice mode only.

## Overview

This project provides an educational automation framework for analyzing the **"Play Me"** game by Galaxsys (available on 1win's demo mode). It combines browser automation with statistical analysis to help understand:

- Game mechanics and multiplier patterns
- Strategy effectiveness comparison
- Browser automation techniques
- Statistical data collection and visualization

### What is Play Me?

Play Me is a music-rhythm crash game where:
- Tiles scroll down the screen in sync with background music
- Players hold tiles to accumulate multipliers (from x1 up to x10,000)
- The goal is to cash out before the tile "crashes" (multiplier stops)
- **Boost Mode**: Golden tiles that grow multipliers faster and guarantee no crash
- RTP: 97% | Max Win: x10,000

## Architecture

```
PlayMe Automation Lab
├── React Dashboard (Frontend)
│   ├── Control Panel (Launch, Navigate, Start/Stop)
│   ├── Live Monitor (Real-time game state)
│   ├── Statistics Panel (Charts & analytics)
│   ├── Round History (Detailed round logs)
│   └── Educational Guide
│
├── FastAPI Server (Backend)
│   ├── REST API (Game control endpoints)
│   ├── WebSocket (Real-time state streaming)
│   └── Statistics Engine
│
└── Playwright Engine (Automation)
    ├── Browser Controller
    ├── Game State Reader
    ├── Human-like Interaction Simulator
    └── Statistics Tracker
```

## Project Structure

```
.
├── api/
│   ├── main.py              # FastAPI application
│   ├── automation.py        # Playwright automation engine
│   ├── stats.py             # Statistics tracking
│   └── config.py            # Configuration & strategies
├── src/
│   ├── pages/Home.tsx       # Main dashboard
│   ├── sections/            # UI components
│   ├── services/api.ts      # API client
│   └── types/automation.ts  # TypeScript types
├── start.py                 # Startup script
├── package.json
└── README.md
```

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend**: FastAPI + WebSocket + Playwright
- **Automation**: Playwright (Chromium)
- **Data**: NumPy for statistical analysis

## Features

### 1. Browser Automation
- Launch and control Chromium browser
- Navigate to game page automatically
- Enter demo mode with one click
- Human-like delays (300ms - 1.2s between actions)
- Randomization to mimic natural behavior

### 2. Strategy Engine
- **Conservative**: Cash out at x2-x5 (low risk)
- **Moderate**: Cash out at x5-x10 (balanced)
- **Aggressive**: Wait for x10+ (high risk)
- **Boost Hunter**: Wait for golden Boost Mode tiles
- Custom strategies can be added in `api/config.py`

### 3. Real-time Monitoring
- Live multiplier display with animations
- Current game state visualization
- Connection status indicators
- WebSocket-powered real-time updates

### 4. Statistics & Analytics
- Total rounds, cashout rate, ROI calculation
- Multiplier distribution (mean, median, percentiles)
- Strategy performance comparison
- Win/loss streak tracking
- Detailed round history with timestamps
- Data export to JSON

### 5. Educational Components
- Interactive game mechanics guide
- Strategy explanations with pros/cons
- Safety and ethics information
- Step-by-step usage tutorial

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 20+
- Playwright browsers installed

### Installation

1. **Install Python dependencies**:
```bash
pip install playwright fastapi uvicorn pillow numpy websockets python-multipart
playwright install chromium
```

2. **Install Node.js dependencies**:
```bash
npm install
```

3. **Build the frontend**:
```bash
npm run build
```

### Running the Application

**Start both services**:
```bash
python3 start.py
```

Or start them separately:

```bash
# Terminal 1 - Backend
python3 -m uvicorn api.main:app --host 0.0.0.0 --port 8000 --reload

# Terminal 2 - Frontend
npm run dev
```

### Access Points

| Service | URL |
|---------|-----|
| Dashboard | http://localhost:5173 |
| API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |
| WebSocket | ws://localhost:8000/ws |

## Usage Guide

1. **Launch Browser**: Click "Launch Browser" to start Chromium
2. **Navigate**: Click "Navigate to Game" to load the game page
3. **Enter Demo Mode**: Click "Enter Demo Mode" to access free play
4. **Select Strategy**: Choose from the dropdown (Conservative recommended for learning)
5. **Start**: Click "Start Automation" to begin
6. **Monitor**: Watch the Live Monitor and Statistics tabs
7. **Analyze**: Review data in Statistics and History tabs

## API Endpoints

### Browser Control
- `POST /api/launch` - Launch browser
- `POST /api/navigate` - Navigate to game
- `POST /api/demo-mode` - Enter demo mode
- `POST /api/close` - Close browser

### Automation
- `POST /api/start` - Start automation (body: `{strategy: "conservative"}`)
- `POST /api/stop` - Stop automation
- `POST /api/pause` - Pause automation
- `POST /api/resume` - Resume automation

### Strategy
- `GET /api/strategies` - Get available strategies
- `POST /api/strategy` - Set strategy

### Statistics
- `GET /api/stats` - Get current statistics
- `POST /api/stats/reset` - Reset statistics
- `GET /api/export` - Export data to JSON

### WebSocket
- `WS /ws` - Real-time state updates

## Demo Mode Only

This tool **only** interacts with the demo/practice mode of the game:
- No login credentials required
- No real money involved
- Uses virtual credits
- Identical mechanics to real mode
- Educational purpose only

## Safety & Ethics

- This tool is for **educational and research purposes only**
- Only automates demo/practice mode
- No real-money gambling functionality
- Includes human-like delays to respect platform resources
- Users are responsible for complying with platform Terms of Service

## License

MIT License - Educational use only.

## Disclaimer

This is an independent educational project. Not affiliated with Galaxsys, 1win, or any gambling platform. The authors do not encourage gambling. If you choose to play with real money, please gamble responsibly and be aware of the risks.
