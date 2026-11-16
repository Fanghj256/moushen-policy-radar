$ErrorActionPreference = "Stop"
$taskName = "MoushenPolicyCollector"
$cmd = Join-Path $PSScriptRoot "run_due.cmd"

if (-not (Test-Path $cmd)) {
    throw "run_due.cmd not found: $cmd"
}

# 每 15 分钟唤醒一次；具体每个源是否抓取，由 collect.py 按 schedule.yaml 判断。
schtasks /Create /TN $taskName /SC MINUTE /MO 15 /TR "`"$cmd`"" /F

Write-Host ""
Write-Host "已安装计划任务：$taskName（每 15 分钟检查一次到期源）"
Write-Host "脚本：$cmd"
Write-Host "查看：schtasks /Query /TN $taskName /V /FO LIST"
Write-Host "删除：powershell -ExecutionPolicy Bypass -File `"$PSScriptRoot\uninstall_task.ps1`""

