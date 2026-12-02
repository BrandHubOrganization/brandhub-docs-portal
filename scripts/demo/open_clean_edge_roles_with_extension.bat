@echo off
chcp 65001 >nul
setlocal

:: ==============================================================================
:: MO 6 CUA SO TRINH DUYET SACH TICH HOP SAN EXTENSION "FPTU CAMPAIGN CONTENT KIT"
:: - Tu dong uu tien Microsoft Edge hoac Brave Browser (vi ho tro nap tu dong
::   --load-extension cho ca 6 Profile chi voi 1 cu nhap dup, 0% Selenium!).
:: - Phien dang nhap duoc luu vinh vien trong tung thu muc Profile rieng biet.
:: Cach dung:
::   - Chay Production chinh thuc (https://brandhub.id.vn): nhap dup file nay
::   - Chay Local du phong (http://localhost:3000): nhap dup open_clean_edge_roles_local.bat
:: ==============================================================================

set "APP_URL=%~1"
if "%APP_URL%"=="" set "APP_URL=https://brandhub.id.vn"

set "AGENCY_ID=359a1839-18c7-48e2-8a68-f5f68c3375b6"
set "WS_ID=b47477c4-13ad-44ff-8c49-f73f1837461b"
set "TASK_ID=c6453698-cf56-38c1-96d2-90ccdd985228"
set "POST_ID=d7e00000-0000-4000-8000-000000000401"
set "KIT_DIR=%~dp0"
set "EXT_DIR=%KIT_DIR%brandhub-demo-extension"
set "PROFILE_ROOT=%LOCALAPPDATA%\BrandHubCleanEdgeProfiles"

set "BROWSER_EXE="
set "BROWSER_NAME=Microsoft Edge"
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER_EXE=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if "%BROWSER_EXE%"=="" if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BROWSER_EXE=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if "%BROWSER_EXE%"=="" if exist "%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe" (
    set "BROWSER_EXE=%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe"
    set "BROWSER_NAME=Brave Browser"
)
if "%BROWSER_EXE%"=="" if exist "%LOCALAPPDATA%\BraveSoftware\Brave-Browser\Application\brave.exe" (
    set "BROWSER_EXE=%LOCALAPPDATA%\BraveSoftware\Brave-Browser\Application\brave.exe"
    set "BROWSER_NAME=Brave Browser"
)

if "%BROWSER_EXE%"=="" (
    echo [LOI] Khong tim thay Microsoft Edge hoac Brave Browser tren may tinh nay.
    pause
    exit /b 1
)

if not exist "%EXT_DIR%\manifest.json" (
    echo [LOI] Khong tim thay thu muc Extension tai: "%EXT_DIR%"
    pause
    exit /b 1
)

echo ================================================================================
echo   KHOI DONG 6 CUA SO %BROWSER_NAME% SACH + EXTENSION DIEN NHANH 1 CHAM
echo   Dia chi he thong : %APP_URL%
echo   Extension        : FPTU Campaign Content Kit (v1.2.0 - Nap tu dong + Reset/Seed!)
echo   DB Helper (:3998): Tu dong bat ngam cho tab "Du lieu" (Reset B1 / Seed 6 buoc)
echo   Mat khau chung   : Password123
echo   - Cua so 1 (Owner)   : letritrung2605@gmail.com         (Le Tri Trung)
echo   - Cua so 2 (Manager) : nguyenthanhloc20092004@gmail.com (Nguyen Thanh Loc)
echo   - Cua so 3 (Creator) : chontem123@gmail.com             (Nguyen Chon Phuoc)
echo   - Cua so 4 (Client)  : winhtuan@gmail.com               (Ban Tuyen sinh DH FPT)
echo   - Cua so 5 (Admin)   : admin@brandhub.com               (Quan tri vien BrandHub)
echo   - Cua so 6 (Guest)   : Trang bao gia ^& Khao sat cong khai
echo ================================================================================

:: Tu dong bat ngam Local DB Helper (:3998) neu chua chay de nut Reset/Seed trong Extension hoat dong ngay
if exist "%KIT_DIR%demo_extension_helper.py" (
    powershell -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 3998 -State Listen -ErrorAction SilentlyContinue)) { Start-Process python -ArgumentList '-X','utf8','%KIT_DIR%demo_extension_helper.py' -WindowStyle Minimized }" >nul 2>&1
)

:: Mo theo thu tu nguoc de Cua so 1 (Owner - B1) nam tren cung san sang bat dau
start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\06_Guest" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/" "%APP_URL%/packages/share/goi-tuyen-sinh-dh-fpt-2027" "%APP_URL%/public/surveys/khao-sat-chon-nganh-fptu-2027" "%APP_URL%/academy"
timeout /t 1 /nobreak >nul

start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\05_Admin" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/admin?view=revenue" "%APP_URL%/admin?view=moderation"
timeout /t 1 /nobreak >nul

start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\04_Client" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/task-approvals?task=%TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/library"
timeout /t 1 /nobreak >nul

start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\03_Creator" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=caption" "%APP_URL%/workspaces/%WS_ID%/tasks" "%APP_URL%/workspaces/%WS_ID%/posts/%POST_ID%" "%APP_URL%/workspaces/%WS_ID%/calendar" "%APP_URL%/workspaces/%WS_ID%/dashboard"
timeout /t 1 /nobreak >nul

start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\02_Manager" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/campaigns" "%APP_URL%/workspaces/%WS_ID%/tasks" "%APP_URL%/workspaces/%WS_ID%/task-approvals?task=%TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=caption" "%APP_URL%/workspaces/%WS_ID%/social-accounts"
timeout /t 1 /nobreak >nul

if exist "%KIT_DIR%brandhub_manual_demo_kit.html" (
    set "KIT_URL=file:///%KIT_DIR:\=/%brandhub_manual_demo_kit.html?url=%APP_URL%"
    start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\01_Owner" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/agency/%AGENCY_ID%/media-packages" "%APP_URL%/workspaces/%WS_ID%/media-package" "%APP_URL%/subscription/plans" "%APP_URL%/agency/%AGENCY_ID%/credit" "%KIT_URL%"
) else (
    start "" "%BROWSER_EXE%" --user-data-dir="%PROFILE_ROOT%\01_Owner" --load-extension="%EXT_DIR%" --no-first-run --no-default-browser-check --new-window "%APP_URL%/agency/%AGENCY_ID%/media-packages" "%APP_URL%/workspaces/%WS_ID%/media-package" "%APP_URL%/subscription/plans" "%APP_URL%/agency/%AGENCY_ID%/credit"
)

echo.
echo [HOAN TAT] Da mo du 6 cua so %BROWSER_NAME% kem Extension "FPTU Campaign Content Kit"!
echo Meo nhanh: Lan dau mo trang /login, giu phim SHIFT + bam nut Vai tro o goc duoi phai de dang nhap 1 cham!
endlocal
