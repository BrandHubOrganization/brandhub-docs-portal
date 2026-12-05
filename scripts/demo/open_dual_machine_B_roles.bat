@echo off
setlocal EnableExtensions
set "LAUNCHER=%~dp0..\..\..\brandhub-infrastructure\scripts\demo-kit\open_dual_machine_B_roles.bat"
if not exist "%LAUNCHER%" (
    echo [LOI] Khong tim thay Demo Kit trong repo brandhub-infrastructure.
    echo Kiem tra thu muc brandhub-infrastructure\scripts\demo-kit.
    exit /b 1
)
call "%LAUNCHER%" %*
exit /b %errorlevel%
