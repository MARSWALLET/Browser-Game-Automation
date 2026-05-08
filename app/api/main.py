"""
PlayMe Automation API
Educational browser automation for demo mode
FastAPI backend with REST + WebSocket
"""
import os
import sys
import asyncio
import json
import time
from contextlib import asynccontextmanager
from typing import Optional

# Ensure api module can be imported
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from api.automation import PlayMeAutomation
from api.stats import GameStatistics
from api.config import STRATEGIES

# Global automation instance
automation = PlayMeAutomation()
connected_websockets: set = set()


# Pydantic models
class StrategyRequest(BaseModel):
    strategy: str


class BrowserModeRequest(BaseModel):
    mode: str  # "headless" or "headed"


class HoldRequest(BaseModel):
    tile_index: int


class StatusResponse(BaseModel):
    connected: bool
    in_game: bool
    is_running: bool
    is_paused: bool
    current_strategy: str
    current_multiplier: float
    is_holding: bool
    status_message: str
    balance: float


class StatsResponse(BaseModel):
    summary: dict


# WebSocket manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                disconnected.append(connection)

        for conn in disconnected:
            self.disconnect(conn)


manager = ConnectionManager()


async def state_change_callback(state):
    """Called when automation state changes"""
    await manager.broadcast({
        "type": "state_update",
        "data": {
            "connected": state.connected,
            "in_game": state.in_game,
            "is_running": automation._running,
            "is_paused": automation._paused,
            "current_strategy": automation._current_strategy,
            "current_multiplier": state.current_multiplier,
            "is_holding": state.is_holding,
            "status_message": state.status_message,
            "balance": state.balance,
        }
    })


async def screenshot_callback(path: str):
    """Called when a new screenshot is taken"""
    await manager.broadcast({
        "type": "screenshot",
        "data": {"path": path}
    })


# Register callbacks
automation.on_state_change(lambda state: asyncio.create_task(state_change_callback(state)))
automation.on_screenshot(lambda path: asyncio.create_task(screenshot_callback(path)))


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager"""
    # Startup
    os.makedirs("public/screenshots", exist_ok=True)
    yield
    # Shutdown
    await automation.close()


app = FastAPI(
    title="PlayMe Automation API",
    description="Educational browser automation for Play Me demo mode",
    version="1.0.0",
    lifespan=lifespan
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Static files for screenshots
os.makedirs("public/screenshots", exist_ok=True)
app.mount("/screenshots", StaticFiles(directory="public/screenshots"), name="screenshots")


@app.get("/api/status")
async def get_status():
    """Get current automation status"""
    return {
        "connected": automation.state.connected,
        "in_game": automation.state.in_game,
        "is_running": automation._running,
        "is_paused": automation._paused,
        "current_strategy": automation._current_strategy,
        "current_multiplier": automation.state.current_multiplier,
        "is_holding": automation.state.is_holding,
        "status_message": automation.state.status_message,
        "balance": automation.state.balance,
    }


@app.post("/api/launch")
async def launch_browser():
    """Launch the browser"""
    try:
        await automation.launch(headless=False)
        return {"success": True, "message": "Browser launched"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/navigate")
async def navigate_to_game():
    """Navigate to the game"""
    try:
        await automation.navigate_to_game()
        return {"success": True, "message": "Navigated to game"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/demo-mode")
async def enter_demo_mode():
    """Enter demo mode"""
    try:
        await automation.enter_demo_mode()
        return {"success": True, "message": "Demo mode activated"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/start")
async def start_automation(request: StrategyRequest):
    """Start automation with given strategy"""
    try:
        await automation.start_automation(request.strategy)
        return {"success": True, "message": f"Automation started with {request.strategy}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/stop")
async def stop_automation():
    """Stop automation"""
    try:
        await automation.stop_automation()
        return {"success": True, "message": "Automation stopped"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/pause")
async def pause_automation():
    """Pause automation"""
    try:
        automation.pause_automation()
        return {"success": True, "message": "Automation paused"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/resume")
async def resume_automation():
    """Resume automation"""
    try:
        automation.resume_automation()
        return {"success": True, "message": "Automation resumed"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/strategies")
async def get_strategies():
    """Get available strategies"""
    return STRATEGIES


@app.post("/api/strategy")
async def set_strategy(request: StrategyRequest):
    """Set the automation strategy"""
    try:
        automation.set_strategy(request.strategy)
        return {"success": True, "message": f"Strategy set to {request.strategy}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/browser-mode")
async def set_browser_mode(request: BrowserModeRequest):
    """Set browser mode (headless or headed)"""
    try:
        await automation.set_browser_mode(request.mode)
        return {"success": True, "message": f"Browser mode set to {request.mode}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/stats")
async def get_stats():
    """Get game statistics"""
    return automation.stats.get_summary()


@app.post("/api/stats/reset")
async def reset_stats():
    """Reset statistics"""
    automation.stats.reset()
    return {"success": True, "message": "Statistics reset"}


@app.get("/api/export")
async def export_stats():
    """Export statistics to file"""
    filepath = f"public/screenshots/stats_export_{int(time.time())}.json"
    automation.stats.export_data(filepath)
    return {"success": True, "filepath": filepath}


@app.get("/api/game-info")
async def get_game_info():
    """Get game page info"""
    return await automation.get_game_info()


@app.post("/api/tile/{tile_index}")
async def click_tile(tile_index: int):
    """Manually click a tile"""
    try:
        await automation.simulate_tile_click(tile_index)
        return {"success": True, "message": f"Clicked tile {tile_index}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/cashout")
async def click_cashout():
    """Manually click cashout"""
    try:
        await automation.simulate_cashout()
        return {"success": True, "message": "Cashout clicked"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/close")
async def close_browser():
    """Close the browser"""
    try:
        await automation.close()
        return {"success": True, "message": "Browser closed"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time updates"""
    await manager.connect(websocket)
    try:
        # Send initial state
        await websocket.send_json({
            "type": "state_update",
            "data": {
                "connected": automation.state.connected,
                "in_game": automation.state.in_game,
                "is_running": automation._running,
                "is_paused": automation._paused,
                "current_strategy": automation._current_strategy,
                "current_multiplier": automation.state.current_multiplier,
                "is_holding": automation.state.is_holding,
                "status_message": automation.state.status_message,
                "balance": automation.state.balance,
            }
        })

        while True:
            data = await websocket.receive_text()
            try:
                message = json.loads(data)
                action = message.get("action")

                if action == "get_stats":
                    stats = automation.stats.get_summary()
                    await websocket.send_json({"type": "stats", "data": stats})

                elif action == "ping":
                    await websocket.send_json({"type": "pong"})

            except json.JSONDecodeError:
                await websocket.send_json({"type": "error", "message": "Invalid JSON"})
            except Exception as e:
                await websocket.send_json({"type": "error", "message": str(e)})

    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        manager.disconnect(websocket)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
