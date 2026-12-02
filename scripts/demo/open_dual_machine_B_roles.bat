@echo off
chcp 65001 >nul
setlocal

:: ==============================================================================
:: MAY B — KHOI SANG TAO & KHACH HANG (Creator · Client · Guest + Phu tro Owner QR)
:: Dung cho kich ban Thuyet trinh Song song 2 May (20 - 25 phut, 0% Selenium):
::   - Cua so B1 (Creator)  : chontem123@gmail.com      (Mo man B0 Quay/Tai canh Video & Auto-Pilot, B4-B5, B8, B10)
::   - Cua so B2 (Client)   : winhtuan@gmail.com        (Nghiem thu B7 Tra bai v1, B9 Duyet chot v2 & Portal/Vault)
::   - Cua so B3 (Guest)    : Bao gia cong khai, Khao sat THPT & Trang MXH kiem chung ket man
::   - Cua so B4 (Owner QR) : letritrung2605@gmail.com  (Quet SePay VietQR 2.000d B11 song song Admin Doanh thu May A!)
:: ==============================================================================

set "APP_URL=%~1"
set "AGENCY_ID=359a1839-18c7-48e2-8a68-f5f68c3375b6"
if "%APP_URL%"=="" set "APP_URL=https://brandhub.id.vn"

set "WS_ID=b47477c4-13ad-44ff-8c49-f73f1837461b"
set "TASK_ID=c6453698-cf56-38c1-96d2-90ccdd985228"
set "VIDEO_TASK_ID=31a69211-9cec-30f0-b3f0-4e01ac3315a1"
set "POST_ID=d7e00000-0000-4000-8000-000000000401"
set "KIT_DIR=%~dp0"
set "EXT_DIR=%KIT_DIR%brandhub-demo-extension"
set "PROFILE_ROOT=%LOCALAPPDATA%\BrandHubDualMachineB"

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

echo ================================================================================
echo   [MAY B - MAN HINH PHAI] KHOI DONG: Creator · Client · Guest (+ Owner QR B11)
echo   He thong  : %APP_URL%
echo   Extension : FPTU Campaign Content Kit (v1.4.0 · Video Auto-Pilot + Auto-Sync)
echo ================================================================================

:: Mo Owner_QR -> Guest -> Client -> Creator (de Creator nam tren cung o ngay Task Video B0 san sang quay/upload canh!)
start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\B4_Owner_QR" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/agency/%AGENCY_ID%/credit" "%APP_URL%/subscription/plans"
timeout /t 1 /nobreak >nul

start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\B3_Guest" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/packages/share/goi-tuyen-sinh-dh-fpt-2027" "%APP_URL%/public/surveys/khao-sat-chon-nganh-fptu-2027" "%APP_URL%/academy"
timeout /t 1 /nobreak >nul

start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\B2_Client" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/task-approvals?task=%TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/portal" "%APP_URL%/workspaces/%WS_ID%/library"
timeout /t 1 /nobreak >nul

start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\B1_Creator" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%VIDEO_TASK_ID%&step=production" "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=caption" "%APP_URL%/workspaces/%WS_ID%/posts/%POST_ID%" "%APP_URL%/workspaces/%WS_ID%/calendar" "%APP_URL%/workspaces/%WS_ID%/dashboard"

echo.
echo [MAY B SAN SANG] Da mo Creator (tren cung - Task Video B0) · Client · Guest · Owner QR (B11)!
endlocal
