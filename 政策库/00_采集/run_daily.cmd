@echo off
chcp 65001 >nul
rem Double safety for console encoding: collect.py also forces UTF-8 itself
set PYTHONIOENCODING=utf-8
python "%~dp0collect.py" --force --max-sources 50
