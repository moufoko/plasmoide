@echo off
title PLASMOIDE - Servidor del juego
cd /d "%~dp0"
echo.
echo  ============================================
echo   PLASMOIDE - Servidor iniciado
echo  ============================================
echo.
echo  En tu CELULAR (misma red WiFi) abre:
echo.
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4" ^| findstr /v "169.254"') do (
  for /f "tokens=* delims= " %%b in ("%%a") do echo     http://%%b:8123
)
echo.
echo  En esta PC: http://localhost:8123
echo.
echo  Si Windows pregunta, haz clic en "Permitir acceso".
echo  Deja esta ventana abierta mientras juegas.
echo  Para detener: cierra esta ventana.
echo  ============================================
echo.
python -m http.server 8123
pause
