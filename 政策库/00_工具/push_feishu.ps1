param(
  [Parameter(Mandatory = $true)]
  [string]$Date
)

# 不要用 $ErrorActionPreference = "Stop"：lark-cli 的普通 stderr 会被 PowerShell 当成终止错误
$ErrorActionPreference = "Continue"

# lark-cli 输出 UTF-8；PowerShell 默认按控制台代码页解码会把中文用户名截断，导致 ConvertFrom-Json 失败
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$root = Split-Path -Parent $PSScriptRoot
$feishuFile = Join-Path $root "06_报告输出\日报\${Date}_飞书.md"

if (-not (Test-Path $feishuFile)) {
  throw "找不到飞书文件：$feishuFile"
}

# 当前用户 open_id：发到自己的飞书号
$who = lark-cli whoami 2>$null | Out-String | ConvertFrom-Json
$openId = $who.onBehalfOf.openId
if (-not $openId) {
  throw "无法解析当前用户 open_id"
}

# 把飞书版 Markdown 上传为 Drive 原生 Markdown 文件
$created = lark-cli markdown +create --file $feishuFile --as user --format json 2>$null | Out-String | ConvertFrom-Json
if (-not $created.ok -or -not $created.data.url) {
  throw "上传飞书文件失败：$($created.error.message)"
}
$url = $created.data.url

# 用机器人身份发消息给自己（用户身份缺 im:message.send_as_user 权限）
$short = $Date.Substring(5)
$text = "【每日政策看点 · $short】`n打开飞书文件查看今日重点、申报雷达和下一步动作。`n$url"
$sent = lark-cli im +messages-send --user-id $openId --as bot --text $text --format json 2>$null | Out-String | ConvertFrom-Json
if (-not $sent.ok) {
  throw "发送飞书消息失败：$($sent.error.message)"
}

Write-Output "url: $url"
Write-Output "message_id: $($sent.data.message_id)"

