@echo off
chcp 65001 >nul
setlocal

:: ==============================================================================
:: MAY A — KHOI DIEU HANH & QUAN TRI (3 VAI TRO: Owner · Manager · Admin)
:: Dung cho kich ban Thuyet trinh Song song 2 May (20 - 25 phut, 0% Selenium):
::   - Cua so A1 (Manager) : nguyenthanhloc20092004@gmail.com (Dieu phoi B0, B2, B3, B6, B9)
::   - Cua so A2 (Owner)   : letritrung2605@gmail.com         (Goi 185M B1 & SePay VietQR B11)
::   - Cua so A3 (Admin)   : admin@brandhub.com               (Doanh thu & Kiem duyet B12)
:: Tu dong nap san Extension v1.4.0 (Ho tro HTTPS Admin Reset + DB Helper :3998)!
:: ==============================================================================

set "APP_URL=%~1"
if "%APP_URL%"=="" set "APP_URL=https://brandhub.id.vn"

set "AGENCY_ID=359a1839-18c7-48e2-8a68-f5f68c3375b6"
set "WS_ID=b47477c4-13ad-44ff-8c49-f73f1837461b"
set "TASK_ID=c6453698-cf56-38c1-96d2-90ccdd985228"
set "VIDEO_TASK_ID=31a69211-9cec-30f0-b3f0-4e01ac3315a1"
set "KIT_DIR=%~dp0"
set "EXT_DIR=%KIT_DIR%brandhub-demo-extension"
set "PROFILE_ROOT=%LOCALAPPDATA%\BrandHubDualMachineA"

set "BROWSER_EXE="
set "BROWSER_NAME=Microsoft Edge"
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER_EXE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if "%BROWSER_EXE%"=="" if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BROWSER_EXE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if "%BROWSER_EXE%"=="" if exist "%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe" (
    set "BROWSER_EXE=%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe"
    set "BROWSER_NAME=Brave Browser"
)

if "%BROWSER_EXE%"=="" (
    echo [LOI] Khong tim thay Microsoft Edge hoac Brave Browser tren may tinh nay.
    pause
    exit /b 1
)

if exist "%KIT_DIR%demo_extension_helper.py" (
    powershell -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 3998 -State Listen -ErrorAction SilentlyContinue)) { Start-Process python -ArgumentList '-X','utf8','%KIT_DIR%demo_extension_helper.py' -WindowStyle Minimized }" >nul 2>&1
)

echo ================================================================================
echo   [MAY A - MAN HINH TRAI] KHOI DONG 3 VAI TRO: Manager · Owner · Admin
echo   He thong  : %APP_URL%
echo   Extension : FPTU Campaign Content Kit (v1.4.0 · HTTPS Admin Reset + Auto-Sync)
echo ================================================================================

:: Mo Admin -> Owner -> Manager (de Manager nam tren cung phoi hop Mo man B0 cung Creator tren May B!)
start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\A3_Admin" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/admin?view=revenue" "%APP_URL%/admin?view=moderation" "%APP_URL%/admin?view=plans"
timeout /t 1 /nobreak >nul

start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\A2_Owner" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/agency/%AGENCY_ID%/media-packages" "%APP_URL%/workspaces/%WS_ID%/media-package" "%APP_URL%/agency/%AGENCY_ID%/credit" "%APP_URL%/agency/%AGENCY_ID%/collaborators"
timeout /t 1 /nobreak >nul

start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\A1_Manager" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/tasks?task=%VIDEO_TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/campaigns" "%APP_URL%/workspaces/%WS_ID%/tasks" "%APP_URL%/workspaces/%WS_ID%/task-approvals?task=%TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/task-approvals?task=%VIDEO_TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/social-accounts"

echo.
echo [MAY A SAN SANG] Da mo 3 cua so: Manager (tren cung) · Owner · Admin!
endlocal
