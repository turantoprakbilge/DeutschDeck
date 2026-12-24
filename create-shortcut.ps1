param(
    [switch]$NoStartMenu
)

$ErrorActionPreference = 'Stop'
$AppDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ExePath = Join-Path $AppDir 'DeutschDeck.exe'
$IconPath = Join-Path $AppDir 'desktop\deutschdeck.ico'

if (!(Test-Path $ExePath)) {
    throw "DeutschDeck.exe not found at $ExePath. Run .\desktop\build.ps1 first."
}

$WshShell = New-Object -ComObject WScript.Shell
$Targets = @()
$Desktop = [Environment]::GetFolderPath('Desktop')
$Targets += (Join-Path $Desktop 'DeutschDeck.lnk')

if (-not $NoStartMenu) {
    $Programs = [Environment]::GetFolderPath('Programs')
    $Targets += (Join-Path $Programs 'DeutschDeck.lnk')
}

foreach ($ShortcutPath in $Targets) {
    $Shortcut = $WshShell.CreateShortcut($ShortcutPath)
    $Shortcut.TargetPath = $ExePath
    $Shortcut.WorkingDirectory = $AppDir
    $Shortcut.Description = 'DeutschDeck — telc Deutsch B1 Practice Studio'
    if (Test-Path $IconPath) {
        $Shortcut.IconLocation = "$IconPath,0"
    } else {
        $Shortcut.IconLocation = "$ExePath,0"
    }
    $Shortcut.Save()
    Write-Host "Created shortcut: $ShortcutPath" -ForegroundColor Green
}
