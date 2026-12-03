param(
  [Parameter(Mandatory = $true)]
  [string]$Date,
  # 合并版用短区间标题，如 11.27-28；不传则用 YYYY-MM-DD 的 MM-DD
  [string]$Label = "",
  # 重推时在摘要里注明替代的旧版链接
  [string]$ReplaceBrief = "",
  [string]$ReplaceNote = "",
  # 已推送过时，确需重发全套才加 -Force（会产生重复图片/文件，慎用）
  [switch]$Force
)

# 不要用 $ErrorActionPreference = "Stop"：lark-cli 的普通 stderr 会被 PowerShell 当成终止错误
$ErrorActionPreference = "Continue"

# lark-cli 输出 UTF-8；PowerShell 默认按控制台代码页解码会把中文用户名截断，导致 ConvertFrom-Json 失败
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$root = Split-Path -Parent $PSScriptRoot
$dir = Join-Path $root "06_报告输出\日报"
$stateFile = Join-Path $dir ".push_state_${Date}.json"
if ((Test-Path $stateFile) -and -not $Force) {
  throw "已为 $Date 推送过（状态：$stateFile）。不要重复推全套——那会再发一张相同长图和一份相同文件。如需更正，只用 lark-cli 发一条文字说明并引用原链接；确需重发全套请加 -Force。"
}
$briefFile = Join-Path $dir "${Date}_飞书.md"
$noteFile = Join-Path $dir "${Date}_笔记.md"
$imageFile = Join-Path $dir "${Date}_微信长图_扫码.png"
$txtFile = Join-Path $dir "${Date}_微信_转发.txt"
if (-not (Test-Path $txtFile)) { $txtFile = Join-Path $dir "${Date}_微信.txt" }

foreach ($f in @($briefFile, $noteFile, $imageFile, $txtFile)) {
  if (-not (Test-Path $f)) { throw "找不到文件：$f" }
}

# 当前用户 open_id：发到自己的飞书号
$who = lark-cli whoami 2>$null | Out-String | ConvertFrom-Json
$openId = $who.onBehalfOf.openId
if (-not $openId) {
  throw "无法解析当前用户 open_id"
}

Push-Location $dir
try {
  $brief = lark-cli markdown +create --file ([IO.Path]::GetFileName($briefFile)) --as user --format json 2>$null | Out-String | ConvertFrom-Json
  if (-not $brief.ok -or -not $brief.data.url) { throw "上传飞书简报失败：$($brief.error.message)" }

  $note = lark-cli markdown +create --file ([IO.Path]::GetFileName($noteFile)) --as user --format json 2>$null | Out-String | ConvertFrom-Json
  if (-not $note.ok -or -not $note.data.url) { throw "上传笔记失败：$($note.error.message)" }

  $img = lark-cli im +messages-send --user-id $openId --as bot --image ([IO.Path]::GetFileName($imageFile)) --format json 2>$null | Out-String | ConvertFrom-Json
  if (-not $img.ok) { throw "发送长图失败：$($img.error.message)" }

  # 消息头跟日报的可见标题一致（可见日期 = 数据日期 + 1 天）：直接取 _微信.txt 首行
  $cover = (Get-Content -Path $txtFile -TotalCount 1 -Encoding UTF8)
  if ($cover) { $cover = $cover.Trim() -replace '^【', '' -replace '】$', '' }
  if (-not $cover) { $cover = "每日政策看点 · $($Date.Substring(5))" }
  $header = if ($Label) { "【每日政策看点（$Label）】" } else { "【$cover】" }
  $text = "$header`n长图见上；微信文本和笔记见下方。`n飞书完整版：$($brief.data.url)`n笔记版：$($note.data.url)"
  if ($ReplaceBrief -or $ReplaceNote) {
    $old = @()
    if ($ReplaceBrief) { $old += "完整版 $ReplaceBrief" }
    if ($ReplaceNote) { $old += "笔记版 $ReplaceNote" }
    $text += "`n本版替代旧版：" + ($old -join "；")
  }
  $sent = lark-cli im +messages-send --user-id $openId --as bot --text $text --format json 2>$null | Out-String | ConvertFrom-Json
  if (-not $sent.ok) { throw "发送飞书消息失败：$($sent.error.message)" }

  $file = lark-cli im +messages-send --user-id $openId --as bot --file ([IO.Path]::GetFileName($txtFile)) --format json 2>$null | Out-String | ConvertFrom-Json
  if (-not $file.ok) { throw "发送微信文本失败：$($file.error.message)" }

  Write-Output "brief: $($brief.data.url)"
  Write-Output "note: $($note.data.url)"
  Write-Output "image: $($img.data.message_id)"
  Write-Output "text: $($sent.data.message_id)"
  Write-Output "txt: $($file.data.message_id)"
  [ordered]@{
    date = $Date
    pushed_at = (Get-Date).ToString("o")
    brief = $brief.data.url
    note = $note.data.url
    image_message_id = $img.data.message_id
    text_message_id = $sent.data.message_id
    file_message_id = $file.data.message_id
  } | ConvertTo-Json | Set-Content -Path $stateFile -Encoding UTF8
} finally {
  Pop-Location
}
