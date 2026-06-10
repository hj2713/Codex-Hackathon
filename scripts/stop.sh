#!/bin/bash

# Determine directory script is in
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_DIR="$( dirname "$SCRIPT_DIR" )"

cd "$PROJECT_DIR"

PID_FILE=".server.pid"
PORT=5173
STOPPED=false

# 1. Try stopping using PID file
if [ -f "$PID_FILE" ]; then
  PID=$(cat "$PID_FILE")
  if ps -p $PID > /dev/null 2>&1; then
    echo "🛑 Stopping server with PID $PID..."
    kill $PID
    STOPPED=true
  fi
  rm "$PID_FILE"
fi

# 2. Fallback: Search for processes running on port 5173
PORT_PIDS=$(lsof -t -i :$PORT -sTCP:LISTEN)
if [ ! -z "$PORT_PIDS" ]; then
  echo "🛑 Found server processes on port $PORT: $PORT_PIDS. Terminating..."
  kill $PORT_PIDS
  STOPPED=true
fi

if [ "$STOPPED" = true ]; then
  echo "✅ Server stopped successfully."
else
  echo "ℹ️  No RAG Explainer server is currently running."
fi
