#!/bin/bash
# Start script for Constellation Web App

# Navigate to the directory of this script
cd "$(dirname "$0")"

echo "=========================================="
echo "Starting Constellation Backend (FastAPI)"
echo "=========================================="
cd backend
# Check if venv exists, if not create it
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
    source venv/bin/activate
    pip install -r requirements.txt
else
    source venv/bin/activate
fi

# Start FastAPI server in background
uvicorn main:app --host 127.0.0.1 --port 8000 --reload &
BACKEND_PID=$!
echo "Backend running on http://127.0.0.1:8000 (PID: $BACKEND_PID)"

echo ""
echo "=========================================="
echo "Starting Constellation Frontend (Vite)"
echo "=========================================="
cd ../frontend
# Ensure dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

# Start Vite dev server in background
npm run dev &
FRONTEND_PID=$!
echo "Frontend running on http://localhost:5173 (PID: $FRONTEND_PID)"
echo ""
echo "Both servers are running."
echo "Press Ctrl+C to stop both servers."

# Trap SIGINT (Ctrl+C) to kill both background processes
trap "echo 'Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID; exit" SIGINT SIGTERM

# Wait for both background processes
wait $BACKEND_PID $FRONTEND_PID
