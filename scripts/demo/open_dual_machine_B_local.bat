@echo off
call "%~dp0open_dual_machine_B_roles.bat" http://localhost:3000 %*
exit /b %errorlevel%
