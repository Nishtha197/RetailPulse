@echo off
echo ========================================================
echo Starting RetailPulse Backend (FastAPI + SQLite)
echo ========================================================
cd /d "%~dp0backend"
if exist "venv\Scripts\python.exe" (
    echo Activating Python virtual environment...
    venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
) else (
    echo [ERROR] Virtual environment not found at backend\venv.
    echo Please run: py -3.12 -m venv venv and pip install -r requirements.txt
    pause
)
