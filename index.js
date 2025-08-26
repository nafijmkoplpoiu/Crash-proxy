const express = require("express");
const WebSocket = require("ws");
const cors = require("cors");   // <-- নতুন লাইন

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());  // <-- CORS allow

// 👉 আপনার WebSocket URL
const WS_URL = 'wss://5y7xvr1pm3q.com/games-frame/sockets/crash?whence=22&fcountry=19&ref=1&gr=1357&appGuid=games-web-app-unknown&lng=en_GB&access_token=eyJhbGciOiJFUzI1NiIsImtpZCI6IjEiLCJ0eXAiOiJKV1QifQ.eyJzdWIiOiI1MC8xMzM4MzcyNjkxIiwicGlkIjoiMSIsImp0aSI6IjAvMzlhMzYxYzllZTgxYTc3ODYwNzM0ZjUxZGQ0NTYwZGRlZTRiYzhhMzBlNzczMjhhNmU1ODZiMDI1NTJhMGIwNyIsImFwcCI6IjgzZmQ0NjQ4M2QzNTNmOWZfMiIsInhwaiI6IjAiLCJ4Z3IiOiIxMzU3IiwibmJmIjoxNzU2MTgzMDg5LCJleHAiOjE3NTYxODQyODksImlhdCI6MTc1NjE4MzA4OX0.nTlXgpJQ9ZtazccA7sYI9id00X_upfmeH9AISFqOycMSaAYlm0-NfiPvBzHhBX4Jgpv_tia30hUb5upeiP7M-A'

let latestCrashPoint = null;

// WebSocket কানেকশন
function connectWS() {
  const ws = new WebSocket(WS_URL, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36",
      "Origin": "https://5y7xvr1pm3q.com
      "Referer": "https://5y7xvr1pm3q.com/games-frame/games/371?view=Mobile&wh=22&ut=eyJhbGciOiJFUzI1NiIsImtpZCI6IjEiLCJ0eXAiOiJKV1QifQ.eyJzdWIiOiI1MC8xMzM4MzcyNjkxIiwicGlkIjoiMSIsImp0aSI6IjAvMzlhMzYxYzllZTgxYTc3ODYwNzM0ZjUxZGQ0NTYwZGRlZTRiYzhhMzBlNzczMjhhNmU1ODZiMDI1NTJhMGIwNyIsImFwcCI6IjgzZmQ0NjQ4M2QzNTNmOWZfMiIsInhwaiI6IjAiLCJ4Z3IiOiIxMzU3IiwibmJmIjoxNzU2MTgzMDg5LCJleHAiOjE3NTYxODQyODksImlhdCI6MTc1NjE4MzA4OX0.nTlXgpJQ9ZtazccA7sYI9id00X_upfmeH9AISFqOycMSaAYlm0-NfiPvBzHhBX4Jgpv_tia30hUb5upeiP7M-A&ai=1338372691&lg=en_GB&mpi=1357
    }
  });

  ws.on("open", () => console.log("✅ WebSocket connected to crash server"));

  ws.on("message", (data) => {
    const msg = data.toString();
    if (!msg.startsWith("{") && !msg.startsWith("[")) return;
    try {
      const json = JSON.parse(msg);
      if (json?.type === "crash" && json?.data?.crashPoint) {
        latestCrashPoint = json.data.crashPoint;
        console.log("🎯 Crash Point:", latestCrashPoint);
      }
    } catch (err) {
      console.error("Parse error:", err.message);
    }
  });

  ws.on("close", () => {
    console.log("⚠️ WebSocket closed. Reconnecting...");
    setTimeout(connectWS, 5000);
  });

  ws.on("error", (err) => {
    console.error("❌ WebSocket error:", err);
    ws.close();
  });
}
connectWS();

// Root route
app.get("/", (req, res) => {
  res.send("✅ Proxy is running 🚀 Use /signal to get crash point");
});

// Signal route
app.get("/signal", (req, res) => {
  if (latestCrashPoint) res.send(latestCrashPoint.toString());
  else res.send("No crash point yet");
});

app.listen(PORT, () => {
  console.log(`Proxy running on port ${PORT}`);
});