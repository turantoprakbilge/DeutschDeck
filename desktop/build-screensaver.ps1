$ErrorActionPreference = 'Stop'

$desktopDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'

if (!(Test-Path $csc)) {
    throw "csc.exe not found at $csc"
}

$ico = Join-Path $desktopDir 'deutschdeck.ico'
$src = Join-Path $desktopDir 'DeutschDeckScreensaver.cs'
$out = Join-Path $desktopDir 'DeutschDeckScreensaver.scr'

$extraArgs = @()
if (Test-Path $ico) {
    $extraArgs += "/win32icon:$ico"
}

& $csc /target:winexe /optimize+ /platform:anycpu /out:$out @extraArgs `
    /r:System.dll `
    /r:System.Core.dll `
    /r:System.Drawing.dll `
    /r:System.Windows.Forms.dll `
    $src

if ($LASTEXITCODE -ne 0) {
    throw "Compilation failed with exit code $LASTEXITCODE"
}

Write-Host "Built $out successfully! ($((Get-Item $out).Length) bytes)" -ForegroundColor Green
