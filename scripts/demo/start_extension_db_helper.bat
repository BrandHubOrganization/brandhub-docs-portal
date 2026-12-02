@echo off
chcp 65001 >nul
title FPTU Content Kit - Local DB Helper (:3998)
python -X utf8 "%~dp0demo_extension_helper.py" %*
pause
