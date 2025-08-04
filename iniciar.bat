@echo off
echo ===============================================
echo    🏆 PLATAFORMA DE TRANSMISION DEPORTIVA 🏆
echo ===============================================
echo.
echo Iniciando todos los servicios...
echo.

echo 📊 Iniciando MongoDB...
start "MongoDB" cmd /k "mongod"
timeout /t 3 /nobreak >nul

echo 🔧 Compilando Backend...
call npm run build
if errorlevel 1 (
    echo ❌ Error compilando backend
    pause
    exit /b 1
)

echo 🌱 Inicializando base de datos...
call npm run seed
if errorlevel 1 (
    echo ⚠️  Error en seed, continuando...
)

echo 🖥️ Iniciando Backend...
start "Backend" cmd /k "npm start"
timeout /t 3 /nobreak >nul

echo 💻 Compilando Frontend...
cd frontend
call npm run build
if errorlevel 1 (
    echo ❌ Error compilando frontend
    pause
    exit /b 1
)

echo 🌐 Iniciando Frontend...
start "Frontend" cmd /k "serve -s build -l 3001"
timeout /t 3 /nobreak >nul

echo.
echo ✅ ¡Todos los servicios iniciados!
echo.
echo 🔗 URLs disponibles:
echo    Frontend: http://localhost:3001
echo    Backend:  http://localhost:3002
echo    Admin:    http://localhost:3001/admin
echo.
echo 👤 Credenciales:
echo    Admin: admin@deportes.com / admin123
echo    User:  juan@deportes.com / user123
echo.
echo ⚠️  NO CIERRES esta ventana para mantener todo funcionando
echo.
pause
