# Browser Mode Configuration Guide

## Overview
You can now choose between two browser modes for running the PlayMe automation:

### 1. **Headless Mode** (Default - Background Automation)
- Browser runs in the background without a visible window
- Faster execution, less resource usage
- Best for: Continuous automated runs, server deployments, headless environments
- Set to: `headless`

### 2. **Headed Mode** (Visual Debugging)
- Shows the actual browser window with visible interactions
- See clicks, button presses, and game state in real-time
- Best for: Debugging, learning, understanding game flow
- Set to: `headed`

## How to Use

### Via UI (Recommended)
1. Open the **Dashboard** tab
2. In the **Control Panel**, find the **Browser Mode** dropdown
3. Select either:
   - **Headless (Background)** - Run without visible browser
   - **Headed (Visual)** - Show actual browser window
4. Click **Launch Browser** to start with the selected mode

### Via API
Make a POST request to set the browser mode before launching:
```bash
curl -X POST http://localhost:8000/api/browser-mode \
  -H "Content-Type: application/json" \
  -d '{"mode": "headed"}'
```

Valid modes:
- `"headless"` - Run without visible window
- `"headed"` - Show actual browser with interactions

### Via Environment Variable
Set before starting the backend:
```bash
export HEADLESS=false  # For headed mode (shows browser)
export HEADLESS=true   # For headless mode (background only)
python app/start.py
```

## Configuration Details

### Files Modified
- `app/api/config.py` - Added BROWSER_MODES configuration
- `app/api/automation.py` - Added `set_browser_mode()` and updated `launch()` method
- `app/src/sections/ControlPanel.tsx` - Added browser mode selector
- `app/src/services/api.ts` - Added `setBrowserMode()` API call
- `app/api/main.py` - Added `/api/browser-mode` endpoint

### GameState
The `GameState` dataclass now includes:
```python
browser_mode: str = "headless"  # "headless" or "headed"
```

### Default Settings
- Default mode: `"headless"` (background automation)
- Can be changed anytime before launching the browser
- Mode applies to the next browser session

## Workflow Examples

### Example 1: Debug with Visual Browser
1. Select **Headed (Visual)** mode in the UI
2. Click **Launch Browser**
3. You'll see the actual browser with game interactions visible
4. Perfect for understanding what the automation is doing

### Example 2: Continuous Headless Automation
1. Select **Headless (Background)** mode (default)
2. Click **Launch Browser**
3. Run automation in the background
4. Monitor stats and logs without browser window

### Example 3: Switching Modes
1. Stop the automation if running
2. Close the current browser
3. Change the browser mode in the UI
4. Launch a new browser session with the new mode

## Troubleshooting

### Browser isn't showing up
- Make sure you selected **Headed (Visual)** mode before launching
- Check that the mode change was successful (check UI feedback)

### Performance is slow
- Switch to **Headless** mode for faster execution
- Headless mode uses fewer system resources

### Can't see what the automation is doing
- Switch to **Headed** mode to see the browser and interactions
- This helps debug click actions and game state changes

## Technical Details

### Launch Method Signature
```python
async def launch(self, headless: bool = None, mode: str = None):
    # Accepts either legacy 'headless' bool or new 'mode' string parameter
    # mode: "headless" or "headed"
```

### Browser Modes Configuration
```python
BROWSER_MODES = {
    "headless": {"headless": True, "name": "Headless (Background)", "description": "..."},
    "headed": {"headless": False, "name": "Headed (Visual)", "description": "..."},
}
```

The mode is passed to Playwright's `browser.launch()` as the `headless` parameter.
