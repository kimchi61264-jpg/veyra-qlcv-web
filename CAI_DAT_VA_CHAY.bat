@echo off
chcp 65001 >nul
echo ============================================================
echo   QLCV ENTERPRISE - CAI DAT VA KHOI CHAY TU DONG (WINDOWS)
echo ============================================================

cd /d "%~dp0"

if not exist "backend\.env" (
  if exist "backend\.env.example" (
    copy "backend\.env.example" "backend\.env" >nul
    echo [INFO] Da tao backend\.env tu file mau. Hay kiem tra DATABASE_URL!
  )
)

echo [1/4] Cai dat thu vien (npm install)...
call npm install
if %errorlevel% neq 0 (
  echo [LOI] Cai dat thu vien that bai!
  pause
  exit /b 1
)

echo [2/4] Tao Prisma Client...
call npx --workspace=backend prisma generate
if %errorlevel% neq 0 (
  echo [LOI] Prisma generate that bai!
  pause
  exit /b 1
)

echo [3/4] Dong bo Database va nap du lieu mau (Seed)...
call npx --workspace=backend prisma db push
call npm --workspace=backend run prisma:seed

echo [4/4] Khoi dong Backend (4000) & Frontend (5173)...
echo Tai khoan Admin mac dinh: admin@qlcv.vn / Qlcv@2026
start "QLCV Backend" cmd /k "npm run dev:backend"
start "QLCV Frontend" cmd /k "npm run dev:frontend"
timeout /t 4 >nul
start http://localhost:5173
echo Hoan tat! Trinh duyet se mo tai http://localhost:5173
pause
