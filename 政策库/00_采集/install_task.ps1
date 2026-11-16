$ErrorActionPreference = "Stop"
$taskName = "MoushenPolicyCollector"
$cmd = Join-Path $PSScriptRoot "run_daily.cmd"

if (-not (Test-Path $cmd)) {
    throw "run_daily.cmd not found: $cmd"
}

# 每天 21:00 跑一遍全部启用源；单源是否抓取由 collect.py --force 决定。
schtasks /Create /TN $taskName /SC DAILY /ST 21:00 /TR "`"$cmd`"" /F

Write-Host ""
Write-Host "已安装计划任务：$taskName（每天 21:00 跑一遍全部源）"
Write-Host "脚本：$cmd"
Write-Host "查看：schtasks /Query /TN $taskName /V /FO LIST"
Write-Host "删除：powershell -ExecutionPolicy Bypass -File `"$PSScriptRoot\uninstall_task.ps1`""

