@echo off
chcp 65001 >nul
python "%~dp0collect.py" --force --max-sources 50
python "%~dp0wechat_mp.py" --limit 50 > "%~dp0logs\wechat_mp.log" 2>&1
