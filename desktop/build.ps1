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
$helper = Join-Path $desktopDir 'TaskbarIconHelper.cs'
$wvHost = Join-Path $desktopDir 'DeckWebViewHost.cs'
$src = Join-Path $desktopDir 'DeutschDeck.cs'
$out = Join-Path $repoDir 'DeutschDeck.exe'
$wvDir = Join-Path $desktopDir 'webview2'
$wvCore = Join-Path $wvDir 'Microsoft.Web.WebView2.Core.dll'
$wvForms = Join-Path $wvDir 'Microsoft.Web.WebView2.WinForms.dll'
$wvLoaderX64 = Join-Path $wvDir 'x64\WebView2Loader.dll'
$wvLoaderX86 = Join-Path $wvDir 'x86\WebView2Loader.dll'

if (!(Test-Path $ico) -or !(Test-Path $png)) {
    throw "DeutschDeck icon assets missing ($ico / $png)"
}
if (!(Test-Path $wvCore) -or !(Test-Path $wvForms) -or !(Test-Path $wvLoaderX64)) {
    throw "WebView2 SDK files missing in $wvDir"
}

$extraArgs = @(
    "/resource:$wvCore,DeckWV2.Microsoft.Web.WebView2.Core.dll",
    "/resource:$wvForms,DeckWV2.Microsoft.Web.WebView2.WinForms.dll",
    "/resource:$wvLoaderX64,DeckWV2.x64.WebView2Loader.dll",
    "/resource:$wvLoaderX86,DeckWV2.x86.WebView2Loader.dll"
)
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
    /r:"$wvCore" `
    /r:"$wvForms" `
    $helper $wvHost $src

if ($LASTEXITCODE -ne 0) {
    throw "Compilation failed with exit code $LASTEXITCODE"
}

Write-Host "Built $out successfully! ($((Get-Item $out).Length) bytes)" -ForegroundColor Green
