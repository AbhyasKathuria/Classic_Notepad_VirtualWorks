@echo off
echo ============================================
echo   NoteApp - VirtualWorks Lab Setup
echo ============================================
echo.

echo [1/4] Setting up Python backend...
cd backend
pip install pydantic[email]>=2.9.0 --quiet
pip install -r requirements.txt --quiet
echo Backend dependencies installed.
echo.

echo [2/4] Setting up React frontend...
cd ..\frontend
call npm install --silent
echo Frontend dependencies installed.
echo.

echo [3/4] Starting backend server (port 8000)...
start "NoteApp Backend" cmd /k "cd /d %~dp0backend && python -m uvicorn main:app --reload --port 8000"
timeout /t 3 /nobreak >nul

echo [4/4] Starting frontend dev server (port 5173)...
start "NoteApp Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
timeout /t 3 /nobreak >nul

echo.
echo ============================================
echo   App is running!
echo   Frontend : http://localhost:5173
echo   Backend  : http://localhost:8000
echo   API Docs : http://localhost:8000/docs
echo ============================================
echo.
pause
