$ErrorActionPreference = "Stop"
$taskName = "MoushenPolicyCollector"
schtasks /Delete /TN $taskName /F
Write-Host "已删除计划任务：$taskName"

