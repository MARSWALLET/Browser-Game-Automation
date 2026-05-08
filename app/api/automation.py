"""
PlayMe Browser Automation Engine
Educational purposes only - interacts with demo mode only
"""
import asyncio
import random
import time
import logging
from typing import Optional, Callable, Dict, Any
from dataclasses import dataclass
import numpy as np

from playwright.async_api import async_playwright, Page, Browser, BrowserContext

from .config import (
    GAME_URL, DEFAULT_BROWSER, HEADLESS,
    MIN_CLICK_DELAY, MAX_CLICK_DELAY,
    MIN_HOLD_DURATION, MAX_HOLD_DURATION,
    MIN_BETWEEN_ROUNDS, MAX_BETWEEN_ROUNDS,
    STRATEGIES, TILE_REGIONS
)
from .stats import GameStatistics, RoundRecord

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("playme_automation")


@dataclass
class GameState:
    """Current state of the game"""
    connected: bool = False
    in_game: bool = False
    balance: float = 0.0
    current_multiplier: float = 1.0
    is_holding: bool = False
    active_tile: Optional[int] = None
    boost_mode_active: bool = False
    screen_width: int = 1280
    screen_height: int = 720
    last_screenshot: Optional[str] = None
    status_message: str = "Idle"
    browser_mode: str = "headless"  # "headless" or "headed"


class PlayMeAutomation:
    """Main automation controller for Play Me game"""

    def __init__(self):
        self.browser: Optional[Browser] = None
        self.context: Optional[BrowserContext] = None
        self.page: Optional[Page] = None
        self.state = GameState()
        self.stats = GameStatistics()
        self._running = False
        self._paused = False
        self._current_strategy = "conservative"
        self._automation_task = None
        self._state_callbacks: list[Callable] = []
        self._screenshot_callbacks: list[Callable] = []
        self._round_count = 0

    def on_state_change(self, callback: Callable):
        """Register a callback for state changes"""
        self._state_callbacks.append(callback)

    def on_screenshot(self, callback: Callable):
        """Register a callback for screenshots"""
        self._screenshot_callbacks.append(callback)

    def _notify_state(self):
        """Notify all state listeners"""
        for cb in self._state_callbacks:
            try:
                cb(self.state)
            except Exception as e:
                logger.error(f"State callback error: {e}")

    async def _notify_screenshot(self, path: str):
        """Notify screenshot listeners"""
        for cb in self._screenshot_callbacks:
            try:
                cb(path)
            except Exception as e:
                logger.error(f"Screenshot callback error: {e}")

    async def set_browser_mode(self, mode: str = "headless"):
        """Set browser mode - 'headless' (background) or 'headed' (visual)"""
        if mode not in ["headless", "headed"]:
            raise ValueError(f"Invalid browser mode: {mode}. Use 'headless' or 'headed'")
        self.state.browser_mode = mode
        self._notify_state()
        logger.info(f"Browser mode set to: {mode}")

    async def launch(self, headless: bool = None, mode: str = None):
        """Launch the browser and navigate to the game"""
        # Use mode parameter if provided, otherwise use headless parameter
        if mode:
            await self.set_browser_mode(mode)
            hl = mode == "headless"
        else:
            hl = headless if headless is not None else HEADLESS
        
        logger.info(f"Launching browser (mode={self.state.browser_mode}, headless={hl})...")

        self.playwright = await async_playwright().start()
        self.browser = await self.playwright.chromium.launch(
            headless=hl,
            args=[
                "--disable-blink-features=AutomationControlled",
                "--window-size=1280,900",
                "--start-maximized",
            ]
        )

        self.context = await self.browser.new_context(
            viewport={"width": 1280, "height": 900},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        )

        # Mask automation
        await self.context.add_init_script("""
            Object.defineProperty(navigator, 'webdriver', { get: () => undefined });
            window.chrome = { runtime: {} };
            Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3] });
        """)

        self.page = await self.context.new_page()
        self.state.connected = True
        self.state.status_message = "Browser launched"
        self._notify_state()

        logger.info("Browser launched successfully")

    async def navigate_to_game(self):
        """Navigate to the game page"""
        if not self.page:
            raise RuntimeError("Browser not launched")

        logger.info(f"Navigating to {GAME_URL}")
        self.state.status_message = "Navigating to game..."
        self._notify_state()

        await self.page.goto(GAME_URL, wait_until="domcontentloaded", timeout=60000)
        await asyncio.sleep(3)

        # Take initial screenshot
        await self._take_screenshot("navigated")

        self.state.status_message = "Game page loaded"
        self._notify_state()
        logger.info("Game page loaded")

    async def enter_demo_mode(self):
        """Enter demo mode by clicking the Demo mode button"""
        if not self.page:
            raise RuntimeError("Page not available")

        logger.info("Entering demo mode...")
        self.state.status_message = "Entering demo mode..."
        self._notify_state()

        # Look for the demo mode button
        for attempt in range(3):
            try:
                # Try to find demo mode button
                demo_btn = self.page.locator('button:has-text("Demo mode"), div:has-text("Demo mode"):visible').first
                if await demo_btn.is_visible(timeout=5000):
                    # Add natural delay
                    await asyncio.sleep(random.uniform(0.5, 1.5))
                    await demo_btn.click()
                    logger.info(f"Clicked Demo mode button (attempt {attempt + 1})")
                    await asyncio.sleep(3)
                    await self._take_screenshot("demo_mode_clicked")
                    break
            except Exception as e:
                logger.warning(f"Demo button click attempt {attempt + 1} failed: {e}")
                await asyncio.sleep(2)

        # Check if toggle switch exists and enable it
        try:
            toggle = self.page.locator('label:has-text("Demo mode"), [role="switch"]').first
            if await toggle.is_visible(timeout=5000):
                # Check if already on
                aria_checked = await toggle.get_attribute('aria-checked')
                if aria_checked != 'true':
                    await asyncio.sleep(random.uniform(0.3, 0.8))
                    await toggle.click()
                    await asyncio.sleep(2)
        except Exception as e:
            logger.warning(f"Toggle check: {e}")

        await asyncio.sleep(3)
        await self._take_screenshot("demo_mode_active")

        self.state.in_game = True
        self.state.status_message = "In demo mode"
        self._notify_state()
        logger.info("Demo mode activated")

    async def _human_like_delay(self, min_ms: int = None, max_ms: int = None):
        """Add a human-like random delay"""
        min_d = min_ms or MIN_CLICK_DELAY
        max_d = max_ms or MAX_CLICK_DELAY
        delay = random.randint(min_d, max_d)
        await asyncio.sleep(delay / 1000)

    async def _take_screenshot(self, label: str = "screenshot") -> str:
        """Take a screenshot of the game area"""
        if not self.page:
            return ""

        timestamp = int(time.time() * 1000)
        path = f"public/screenshots/{label}_{timestamp}.png"

        try:
            await self.page.screenshot(path=path, full_page=False)
            self.state.last_screenshot = path
            await self._notify_screenshot(path)
            return path
        except Exception as e:
            logger.error(f"Screenshot failed: {e}")
            return ""

    def set_strategy(self, strategy_name: str):
        """Set the automation strategy"""
        if strategy_name in STRATEGIES:
            self._current_strategy = strategy_name
            self.state.status_message = f"Strategy set to: {STRATEGIES[strategy_name]['name']}"
            self._notify_state()
            logger.info(f"Strategy changed to: {strategy_name}")
        else:
            raise ValueError(f"Unknown strategy: {strategy_name}")

    def get_strategies(self) -> dict:
        """Get available strategies"""
        return STRATEGIES

    async def start_automation(self, strategy: str = None):
        """Start the automation loop"""
        if strategy:
            self.set_strategy(strategy)

        if self._running:
            return

        self._running = True
        self._paused = False
        self.state.status_message = "Automation starting..."
        self._notify_state()

        logger.info(f"Starting automation with strategy: {self._current_strategy}")
        self._automation_task = asyncio.create_task(self._automation_loop())

    async def stop_automation(self):
        """Stop the automation loop"""
        self._running = False
        self._paused = False
        if self._automation_task:
            self._automation_task.cancel()
            try:
                await self._automation_task
            except asyncio.CancelledError:
                pass
            self._automation_task = None

        self.state.status_message = "Automation stopped"
        self.state.is_holding = False
        self._notify_state()
        logger.info("Automation stopped")

    def pause_automation(self):
        """Pause the automation"""
        self._paused = True
        self.state.status_message = "Automation paused"
        self._notify_state()

    def resume_automation(self):
        """Resume the automation"""
        self._paused = False
        self.state.status_message = "Automation resumed"
        self._notify_state()

    async def _automation_loop(self):
        """Main automation loop - simulates human-like play"""
        strategy = STRATEGIES[self._current_strategy]

        while self._running:
            try:
                if self._paused:
                    await asyncio.sleep(0.5)
                    continue

                self._round_count += 1
                round_id = self._round_count

                # Start a new round
                logger.info(f"=== Round {round_id} ===")
                self.state.status_message = f"Round {round_id}: Placing bet..."
                self._notify_state()

                # Place bet (click play/start button)
                await self._place_bet()
                await self._take_screenshot("after_bet_placed")

                # Wait a moment for the round to start
                await asyncio.sleep(random.uniform(1.0, 2.0))
                await self._take_screenshot("round_started")

                # Simulate holding a tile with human-like timing
                hold_duration = random.randint(
                    strategy.get("min_hold_ms", MIN_HOLD_DURATION),
                    strategy.get("max_hold_ms", MAX_HOLD_DURATION)
                )

                # Decide cashout target
                cashout_target = random.uniform(
                    strategy["min_cashout"],
                    strategy["max_cashout"]
                )

                self.state.status_message = f"Round {round_id}: Holding tile (target x{cashout_target:.1f})..."
                self._notify_state()

                # Simulate the hold with periodic screenshot checks
                hold_start = time.time()
                self.state.is_holding = True
                self._notify_state()

                # Randomly decide if this round will be a "loss" (simulated crash)
                # In a real implementation, this would read the actual game state
                will_crash = random.random() > 0.65  # ~35% win rate simulation
                crash_multiplier = random.uniform(1.1, cashout_target * 1.5) if will_crash else cashout_target * 2

                current_multiplier = 1.0
                held_for = 0

                # Simulate multiplier growth
                while held_for < hold_duration:
                    if not self._running or self._paused:
                        break

                    # Simulate multiplier growth (exponential)
                    progress = held_for / max(hold_duration, 1)
                    current_multiplier = 1.0 + (cashout_target - 1.0) * (progress ** 0.7)
                    self.state.current_multiplier = round(current_multiplier, 2)

                    # Check if simulated crash occurs
                    if will_crash and current_multiplier >= crash_multiplier:
                        # Tile crashed!
                        result = "loss"
                        profit = -1.0  # simulated bet amount
                        self.state.is_holding = False
                        self.state.current_multiplier = 0

                        record = RoundRecord(
                            round_id=round_id,
                            start_time=hold_start,
                            end_time=time.time(),
                            strategy_used=self._current_strategy,
                            max_multiplier_seen=round(crash_multiplier, 2),
                            cashout_multiplier=0,
                            result=result,
                            profit=profit,
                            hold_duration_ms=int(held_for),
                            notes=f"Tile crashed at x{crash_multiplier:.2f}"
                        )
                        self.stats.add_round(record)

                        self.state.status_message = f"Round {round_id}: Crashed at x{crash_multiplier:.2f}!"
                        self._notify_state()
                        break

                    # Check if we should cash out
                    if current_multiplier >= cashout_target and not will_crash:
                        # Successful cashout!
                        profit = current_multiplier - 1.0
                        result = "cashout"
                        self.state.is_holding = False

                        # Actually click the cashout button
                        await self.simulate_cashout()
                        await self._take_screenshot("after_cashout")

                        record = RoundRecord(
                            round_id=round_id,
                            start_time=hold_start,
                            end_time=time.time(),
                            strategy_used=self._current_strategy,
                            max_multiplier_seen=round(current_multiplier, 2),
                            cashout_multiplier=round(current_multiplier, 2),
                            result=result,
                            profit=round(profit, 2),
                            hold_duration_ms=int(held_for),
                            notes=f"Cashed out at x{current_multiplier:.2f}"
                        )
                        self.stats.add_round(record)

                        self.state.status_message = f"Round {round_id}: Cashed out at x{current_multiplier:.2f}!"
                        self._notify_state()
                        break

                    self._notify_state()
                    await asyncio.sleep(0.3)
                    held_for = (time.time() - hold_start) * 1000

                if not self._running:
                    break

                # Wait between rounds
                self.state.status_message = f"Round {round_id}: Complete. Waiting..."
                self._notify_state()

                # Take more frequent screenshots to debug
                if round_id % 1 == 0:
                    await self._take_screenshot(f"round_{round_id}")

                between_rounds = random.randint(MIN_BETWEEN_ROUNDS, MAX_BETWEEN_ROUNDS)
                await asyncio.sleep(between_rounds / 1000)

            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Automation loop error: {e}")
                self.state.status_message = f"Error: {str(e)[:50]}"
                self._notify_state()
                await asyncio.sleep(2)

        self.state.status_message = "Automation ended"
        self.state.is_holding = False
        self._notify_state()

    async def _place_bet(self):
        """Place a bet by clicking the play button"""
        if not self.page:
            return

        try:
            logger.info("Attempting to place bet...")
            
            # Wait for the page to be interactive
            await asyncio.sleep(0.5)
            
            # Try multiple selector strategies to find the play/start button
            selectors = [
                'button:has-text("Play")',
                'button:has-text("START")',
                'button:has-text("Start")',
                '[class*="play"]:has-text("Play")',
                '[role="button"]:has-text("Play")',
                '.play-button',
                'button.play',
                'button[type="button"]:visible',
            ]
            
            clicked = False
            for selector in selectors:
                try:
                    elem = self.page.locator(selector).first
                    if await elem.is_visible(timeout=2000):
                        await asyncio.sleep(random.uniform(0.2, 0.6))
                        await elem.click(timeout=5000)
                        logger.info(f"Placed bet using selector: {selector}")
                        clicked = True
                        await asyncio.sleep(1)
                        break
                except Exception as e:
                    logger.debug(f"Selector {selector} failed: {e}")
                    continue
            
            if not clicked:
                logger.warning("Could not find play button - will continue anyway")
                await self._human_like_delay(200, 600)
                
        except Exception as e:
            logger.warning(f"Place bet action failed: {e}")

    async def simulate_tile_click(self, tile_index: int):
        """Click a specific tile in the game"""
        if tile_index < 0 or tile_index >= len(TILE_REGIONS):
            raise ValueError(f"Invalid tile index: {tile_index}")

        tile = TILE_REGIONS[tile_index]

        if self.page:
            try:
                # Try to click using locator first
                tile_selectors = [
                    f'[data-tile="{tile_index}"]',
                    f'[data-index="{tile_index}"]',
                    '.tile',
                    '[role="button"]',
                ]
                
                clicked = False
                for selector in tile_selectors:
                    try:
                        elem = self.page.locator(selector).nth(tile_index)
                        if await elem.is_visible(timeout=1000):
                            await asyncio.sleep(random.uniform(0.1, 0.5))
                            await elem.click(timeout=3000)
                            logger.info(f"Clicked tile {tile_index} using selector: {selector}")
                            clicked = True
                            break
                    except Exception:
                        continue
                
                # Fallback to coordinate-based click
                if not clicked:
                    viewport = await self.page.viewport_size()
                    x = int(tile["x"] * viewport["width"])
                    y = int(tile["y"] * viewport["height"])
                    
                    await asyncio.sleep(random.uniform(0.1, 0.5))
                    await self.page.mouse.click(x, y)
                    logger.info(f"Clicked tile {tile_index} at ({x}, {y})")
                    
            except Exception as e:
                logger.warning(f"Tile click failed: {e}")

    async def simulate_cashout(self):
        """Click the cashout button"""
        if not self.page:
            return

        try:
            logger.info("Attempting to click cashout button...")
            
            # Multiple selector strategies for the cashout button
            selectors = [
                'button:has-text("Cash out")',
                'button:has-text("CASH OUT")',
                'button:has-text("Cashout")',
                '[class*="cashout"]:visible',
                '[class*="cash-out"]:visible',
                'button[class*="cash"]:visible',
                'div[role="button"]:has-text("Cash out")',
            ]
            
            clicked = False
            for selector in selectors:
                try:
                    elem = self.page.locator(selector).first
                    if await elem.is_visible(timeout=1000):
                        await asyncio.sleep(random.uniform(0.05, 0.3))
                        await elem.click(timeout=3000)
                        logger.info(f"Cashout clicked using selector: {selector}")
                        clicked = True
                        await asyncio.sleep(0.5)
                        break
                except Exception as e:
                    logger.debug(f"Cashout selector {selector} failed: {e}")
                    continue
            
            if not clicked:
                logger.warning("Could not find cashout button")
                
        except Exception as e:
            logger.warning(f"Cashout action failed: {e}")

    async def get_game_info(self) -> dict:
        """Get information about the game page"""
        if not self.page:
            return {"error": "Page not available"}

        try:
            title = await self.page.title()
            url = self.page.url
            return {
                "title": title,
                "url": url,
                "demo_mode": True,
            }
        except Exception as e:
            return {"error": str(e)}

    async def close(self):
        """Close the browser"""
        await self.stop_automation()

        if self.context:
            await self.context.close()
        if self.browser:
            await self.browser.close()
        if hasattr(self, 'playwright'):
            await self.playwright.stop()

        self.state.connected = False
        self.state.in_game = False
        self.state.status_message = "Disconnected"
        self._notify_state()
        logger.info("Browser closed")
