@echo off
chcp 65001 >nul
setlocal

:: ==============================================================================
:: MO 6 CUA SO CHROME SACH (KHONG QUA SELENIUM / KHONG CO DONG CANH BAO TEST)
:: Dung khi Hoi dong yeu cau thao tac tay 100% tren trinh duyet thuong.
:: Phien dang nhap duoc luu vinh vien trong tung thu muc Profile rieng biet.
:: Cach dung:
::   - Chay Cloud chinh thuc (https://brandhub.id.vn): nhap dup vao file nay
::   - Chay du phong Local (http://localhost:3000): nhap dup vao open_clean_chrome_roles_local.bat
:: ==============================================================================

set "APP_URL=%~1"
if "%APP_URL%"=="" set "APP_URL=https://brandhub.id.vn"

set "AGENCY_ID=359a1839-18c7-48e2-8a68-f5f68c3375b6"
set "WS_ID=b47477c4-13ad-44ff-8c49-f73f1837461b"
set "TASK_ID=c6453698-cf56-38c1-96d2-90ccdd985228"
set "PROFILE_ROOT=%LOCALAPPDATA%\BrandHubCleanStageProfiles"

set "CHROME_EXE="
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if "%CHROME_EXE%"=="" if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if "%CHROME_EXE%"=="" if exist "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe" set "CHROME_EXE=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"

if "%CHROME_EXE%"=="" (
    echo [LOI] Khong tim thay Google Chrome tren may tinh nay.
    pause
    exit /b 1
)

echo ================================================================================
echo   KHOI DONG 6 CUA SO CHROME GOC CHO 6 CANONICAL ROLES (0%% SELENIUM)
echo   Dia chi he thong : %APP_URL%
echo   Mat khau chung   : Password123
echo   - Cua so 1 (Owner)   : letritrung2605@gmail.com         (Le Tri Trung)
echo   - Cua so 2 (Manager) : nguyenthanhloc20092004@gmail.com (Nguyen Thanh Loc)
echo   - Cua so 3 (Creator) : chontem123@gmail.com             (Nguyen Chon Phuoc)
echo   - Cua so 4 (Client)  : winhtuan@gmail.com               (Ban Tuyen sinh DH FPT)
echo   - Cua so 5 (Admin)   : admin@brandhub.com               (Quan tri vien BrandHub)
echo   - Cua so 6 (Guest)   : Trang bao gia & Khao sat cong khai
echo ================================================================================

:: Mo theo thu tu nguoc de Cua so 1 (Owner - B1) nam tren cung san sang bat dau
start "" "%CHROME_EXE%" --user-data-dir="%PROFILE_ROOT%\06_Guest" --no-first-run --no-default-browser-check --new-window "%APP_URL%/" "%APP_URL%/packages/share/goi-tuyen-sinh-dh-fpt-2027" "%APP_URL%/public/surveys/khao-sat-chon-nganh-fptu-2027" "%APP_URL%/academy"
timeout /t 1 /nobreak >nul

start "" "%CHROME_EXE%" --user-data-dir="%PROFILE_ROOT%\05_Admin" --no-first-run --no-default-browser-check --new-window "%APP_URL%/admin?view=revenue" "%APP_URL%/admin?view=moderation"
timeout /t 1 /nobreak >nul

start "" "%CHROME_EXE%" --user-data-dir="%PROFILE_ROOT%\04_Client" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/task-approvals?task=%TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/library"
timeout /t 1 /nobreak >nul

set "KIT_DIR=%~dp0"
set "KIT_URL=file:///%KIT_DIR:\=/%brandhub_manual_demo_kit.html?url=%APP_URL%"

:: Tu dong bat ngam Local DB Helper (:3998) neu chua chay de nut Reset/Seed trong Extension hoat dong ngay
if exist "%KIT_DIR%demo_extension_helper.py" (
    powershell -NoProfile -Command "if (-not (Get-NetTCPConnection -LocalPort 3998 -State Listen -ErrorAction SilentlyContinue)) { Start-Process python -ArgumentList '-X','utf8','%KIT_DIR%demo_extension_helper.py' -WindowStyle Minimized }" >nul 2>&1
)

start "" "%CHROME_EXE%" --user-data-dir="%PROFILE_ROOT%\03_Creator" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=caption" "%APP_URL%/workspaces/%WS_ID%/tasks" "%APP_URL%/workspaces/%WS_ID%/posts/d7e00000-0000-4000-8000-000000000401" "%APP_URL%/workspaces/%WS_ID%/calendar" "%APP_URL%/workspaces/%WS_ID%/dashboard"
timeout /t 1 /nobreak >nul

start "" "%CHROME_EXE%" --user-data-dir="%PROFILE_ROOT%\02_Manager" --no-first-run --no-default-browser-check --new-window "%APP_URL%/workspaces/%WS_ID%/campaigns" "%APP_URL%/workspaces/%WS_ID%/tasks" "%APP_URL%/workspaces/%WS_ID%/task-approvals?task=%TASK_ID%" "%APP_URL%/workspaces/%WS_ID%/editor?taskId=%TASK_ID%&step=caption" "%APP_URL%/workspaces/%WS_ID%/social-accounts"
timeout /t 1 /nobreak >nul

start "" "%CHROME_EXE%" --user-data-dir="%PROFILE_ROOT%\01_Owner" --no-first-run --no-default-browser-check --new-window "%APP_URL%/agency/%AGENCY_ID%/media-packages" "%APP_URL%/workspaces/%WS_ID%/media-package" "%APP_URL%/subscription/plans" "%APP_URL%/agency/%AGENCY_ID%/credit" "%KIT_URL%"

echo.
echo [HOAN TAT] Da mo du 6 cua so Chrome sach kem Ho so Du lieu Copy-Kit!
echo Luu y: Dang nhap san 1 lan bang mat khau Password123 truoc khi vao phong bao ve.
endlocal
