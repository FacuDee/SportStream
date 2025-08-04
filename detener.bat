@echo off
echo ===============================================
echo     🛑 DETENIENDO SERVICIOS DEPORTIVOS 🛑
echo ===============================================
echo.

echo 🔍 Buscando procesos en ejecución...

echo 📊 Deteniendo MongoDB (puerto 27017)...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :27017') do (
    echo Deteniendo PID: %%a
    taskkill /PID %%a /F 2>nul
)

echo 🖥️ Deteniendo Backend (puerto 3002)...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3002') do (
    echo Deteniendo PID: %%a
    taskkill /PID %%a /F 2>nul
)

echo 🌐 Deteniendo Frontend (puerto 3001)...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3001') do (
    echo Deteniendo PID: %%a
    taskkill /PID %%a /F 2>nul
)

echo 🧹 Deteniendo procesos de Node.js relacionados...
taskkill /IM node.exe /F 2>nul
taskkill /IM mongod.exe /F 2>nul

echo.
echo ✅ ¡Todos los servicios han sido detenidos!
echo.
pause
