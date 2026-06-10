#!/bin/bash

# Determine directory script is in
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
PROJECT_DIR="$( dirname "$SCRIPT_DIR" )"

cd "$PROJECT_DIR"

PID_FILE=".server.pid"
PORT=5173

# Check if port is already in use
if lsof -i :$PORT -sTCP:LISTEN -t >/dev/null ; then
  echo "⚠️  A server is already running on port $PORT."
  echo "🔗 Visit: http://localhost:$PORT/"
  exit 1
fi

# Clean up stale pid file if any
if [ -f "$PID_FILE" ]; then
  rm "$PID_FILE"
fi

echo "🚀 Starting RAG Explainer dev server..."
# Run npm run dev in background, redirect output to dev-server.log
nohup npm run dev > dev-server.log 2>&1 &
SERVER_PID=$!

# Save PID
echo $SERVER_PID > "$PID_FILE"

# Wait a moment to make sure it successfully started
sleep 1.5

if ps -p $SERVER_PID > /dev/null; then
  echo "✅ Server started successfully!"
  echo "🔗 URL: http://localhost:$PORT/"
  echo "📄 Logs: dev-server.log"
else
  echo "❌ Failed to start the server. Check dev-server.log for details."
  rm -f "$PID_FILE"
  exit 1
fi
