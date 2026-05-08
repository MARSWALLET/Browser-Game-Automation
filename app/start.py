#!/usr/bin/env python3
"""
PlayMe Automation - Startup Script
Launches both the FastAPI backend and serves the frontend
"""
import subprocess
import sys
import os
import time
import signal
from pathlib import Path

def main():
    """Start the application"""
    os.makedirs("public/screenshots", exist_ok=True)

    # Start FastAPI backend
    print("=" * 60)
    print("PlayMe Automation Lab - Starting...")
    print("=" * 60)
    print("\n[1] Starting FastAPI backend on port 8000...")

    api_process = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )

    # Wait for API to start
    time.sleep(3)
    print("[+] Backend started at http://localhost:8000")

    print("\n[2] Starting Vite dev server...")
    vite_process = subprocess.Popen(
        ["npm", "run", "dev"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )

    time.sleep(4)
    print("[+] Frontend started at http://localhost:5173")

    print("\n" + "=" * 60)
    print("PlayMe Automation Lab is running!")
    print("- Dashboard: http://localhost:5173")
    print("- API Docs: http://localhost:8000/docs")
    print("- WebSocket: ws://localhost:8000/ws")
    print("=" * 60)
    print("\nPress Ctrl+C to stop all services\n")

    def shutdown(sig, frame):
        print("\n\n[!] Shutting down...")
        api_process.terminate()
        vite_process.terminate()
        time.sleep(1)
        api_process.kill()
        vite_process.kill()
        print("[+] All services stopped")
        sys.exit(0)

    signal.signal(signal.SIGINT, shutdown)
    signal.signal(signal.SIGTERM, shutdown)

    # Stream output from both processes
    try:
        while True:
            # Read from API
            if api_process.poll() is None:
                line = api_process.stdout.readline()
                if line:
                    print(f"[API] {line.rstrip()}")

            # Read from Vite
            if vite_process.poll() is None:
                line = vite_process.stdout.readline()
                if line:
                    print(f"[Vite] {line.rstrip()}")

            if api_process.poll() is not None and vite_process.poll() is not None:
                break

            time.sleep(0.05)
    except KeyboardInterrupt:
        shutdown(None, None)

if __name__ == "__main__":
    main()
