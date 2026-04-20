@echo off
echo Starting Email Marketing Tracker (Backend + Frontend)...
start "Backend (FastAPI)" cmd /k "venv\Scripts\activate && python -m uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000"
start "Frontend (Vite)" cmd /k "cd frontend && npm run dev"
echo All services started! Check the separate windows.
pause
