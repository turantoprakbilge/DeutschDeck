$ErrorActionPreference = 'Stop'

$desktopDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoDir = Split-Path -Parent $desktopDir
$csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'

if (!(Test-Path $csc)) {
    throw "csc.exe not found at $csc"
}

$ico = Join-Path $desktopDir 'deutschdeck.ico'
$png = Join-Path $desktopDir 'deutschdeck-256.png'
$manifest = Join-Path $desktopDir 'deutschdeck.manifest'
$src = Join-Path $desktopDir 'DeutschDeck.cs'
$out = Join-Path $repoDir 'DeutschDeck.exe'

if (!(Test-Path $ico) -or !(Test-Path $png)) {
    Write-Host "Generating DeutschDeck icon assets..." -ForegroundColor Cyan
    & (Join-Path $desktopDir 'generate-icon.ps1')
}

$extraArgs = @()
if (Test-Path $manifest) {
    $extraArgs += "/win32manifest:$manifest"
}
if (Test-Path $ico) {
    $extraArgs += "/win32icon:$ico"
    $extraArgs += "/resource:$ico,DeutschDeck.deutschdeck.ico"
}
if (Test-Path $png) {
    $extraArgs += "/resource:$png,DeutschDeck.deutschdeck-256.png"
}

& $csc /target:winexe /optimize+ /platform:anycpu /out:$out @extraArgs `
    /r:System.dll `
    /r:System.Core.dll `
    /r:System.Drawing.dll `
    /r:System.Windows.Forms.dll `
    /r:System.Web.Extensions.dll `
    $src

if ($LASTEXITCODE -ne 0) {
    throw "Compilation failed with exit code $LASTEXITCODE"
}

Write-Host "Built $out successfully! ($((Get-Item $out).Length) bytes)" -ForegroundColor Green
