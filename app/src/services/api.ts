const API_URL = "http://localhost:8000";

class AutomationAPI {
  private ws: WebSocket | null = null;
  private wsCallbacks: ((data: any) => void)[] = [];

  async getStatus() {
    const res = await fetch(`${API_URL}/api/status`);
    return res.json();
  }

  async launchBrowser() {
    const res = await fetch(`${API_URL}/api/launch`, { method: "POST" });
    return res.json();
  }

  async navigateToGame() {
    const res = await fetch(`${API_URL}/api/navigate`, { method: "POST" });
    return res.json();
  }

  async enterDemoMode() {
    const res = await fetch(`${API_URL}/api/demo-mode`, { method: "POST" });
    return res.json();
  }

  async startAutomation(strategy: string) {
    const res = await fetch(`${API_URL}/api/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ strategy }),
    });
    return res.json();
  }

  async stopAutomation() {
    const res = await fetch(`${API_URL}/api/stop`, { method: "POST" });
    return res.json();
  }

  async pauseAutomation() {
    const res = await fetch(`${API_URL}/api/pause`, { method: "POST" });
    return res.json();
  }

  async resumeAutomation() {
    const res = await fetch(`${API_URL}/api/resume`, { method: "POST" });
    return res.json();
  }

  async getStrategies() {
    const res = await fetch(`${API_URL}/api/strategies`);
    return res.json();
  }

  async setStrategy(strategy: string) {
    const res = await fetch(`${API_URL}/api/strategy`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ strategy }),
    });
    return res.json();
  }

  async setBrowserMode(mode: string) {
    const res = await fetch(`${API_URL}/api/browser-mode`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode }),
    });
    return res.json();
  }

  async getStats() {
    const res = await fetch(`${API_URL}/api/stats`);
    return res.json();
  }

  async resetStats() {
    const res = await fetch(`${API_URL}/api/stats/reset`, { method: "POST" });
    return res.json();
  }

  async exportStats() {
    const res = await fetch(`${API_URL}/api/export`);
    return res.json();
  }

  async closeBrowser() {
    const res = await fetch(`${API_URL}/api/close`, { method: "POST" });
    return res.json();
  }

  connectWebSocket(onMessage: (data: any) => void) {
    if (this.ws) return;

    this.wsCallbacks.push(onMessage);
    this.ws = new WebSocket(`ws://localhost:8000/ws`);

    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.wsCallbacks.forEach((cb) => cb(data));
    };

    this.ws.onclose = () => {
      this.ws = null;
      // Auto-reconnect after 3s
      setTimeout(() => {
        if (this.wsCallbacks.length > 0) {
          this.connectWebSocket(onMessage);
        }
      }, 3000);
    };

    this.ws.onerror = () => {
      this.ws?.close();
    };
  }

  disconnectWebSocket() {
    this.wsCallbacks = [];
    this.ws?.close();
    this.ws = null;
  }

  sendWS(message: any) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }
}

export const api = new AutomationAPI();
