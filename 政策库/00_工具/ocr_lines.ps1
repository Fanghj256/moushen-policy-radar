param($Path, $Out)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  $netTask.Result
}
[Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType=WindowsRuntime] | Out-Null
[Windows.Storage.StorageFile, Windows.Foundation, ContentType=WindowsRuntime] | Out-Null
$file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($Path)) ([Windows.Storage.StorageFile])
$stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
$decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
$bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
$result = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
$rows = @()
foreach ($line in $result.Lines) {
  $x = 1e9; $y = 1e9; $r = 0; $b = 0
  foreach ($w in $line.Words) {
    $rect = $w.BoundingRect
    if ($rect.X -lt $x) { $x = $rect.X }
    if ($rect.Y -lt $y) { $y = $rect.Y }
    if (($rect.X + $rect.Width) -gt $r) { $r = $rect.X + $rect.Width }
    if (($rect.Y + $rect.Height) -gt $b) { $b = $rect.Y + $rect.Height }
  }
  $rows += [pscustomobject]@{ text = $line.Text; x = [int]$x; y = [int]$y; w = [int]($r - $x); h = [int]($b - $y) }
}
$rows | ConvertTo-Json -Depth 4 | Set-Content -Encoding UTF8 $Out
Write-Output "ok"
