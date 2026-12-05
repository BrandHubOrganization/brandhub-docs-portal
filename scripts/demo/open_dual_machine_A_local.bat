@echo off
call "%~dp0open_dual_machine_A_roles.bat" http://localhost:3000 %*
exit /b %errorlevel%
