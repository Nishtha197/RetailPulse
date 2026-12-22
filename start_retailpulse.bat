@echo off
echo =====================================================================
echo  RetailPulse - E-commerce Intelligence & Analytics Platform
echo =====================================================================
echo Launching Backend and Frontend services...
echo.

start "RetailPulse Backend (Port 8000)" cmd /k "%~dp0run_backend.bat"

timeout /t 3 /nobreak >nul

start "RetailPulse Frontend (Port 5173)" cmd /k "%~dp0run_frontend.bat"

timeout /t 2 /nobreak >nul

echo Opening browser to http://localhost:5173 ...
start http://localhost:5173

echo.
echo =====================================================================
echo  RetailPulse is running!
echo  Backend:  http://127.0.0.1:8000 (Swagger docs: /docs)
echo  Frontend: http://localhost:5173
echo =====================================================================
