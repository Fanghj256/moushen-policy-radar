@echo off
chcp 65001 >nul
python "%~dp0collect.py" --due
if errorlevel 1 pause
