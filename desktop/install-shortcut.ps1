# Creates "Care Companion" shortcuts on the Desktop and in the Start menu.
# Run once:  powershell -ExecutionPolicy Bypass -File desktop\install-shortcut.ps1
$launcher = Join-Path $PSScriptRoot 'CareCompanion.ps1'
$icon = Join-Path $PSScriptRoot 'app.ico'
if (-not (Test-Path $icon)) { throw "app.ico is missing. Run desktop\build.ps1 once to create it." }
$shell = New-Object -ComObject WScript.Shell
$places = @(
    [Environment]::GetFolderPath('Desktop'),
    (Join-Path ([Environment]::GetFolderPath('StartMenu')) 'Programs')
)
foreach ($dir in $places) {
    $lnk = $shell.CreateShortcut((Join-Path $dir 'Care Companion.lnk'))
    $lnk.TargetPath = "$env:WINDIR\System32\WindowsPowerShell\v1.0\powershell.exe"
    $lnk.Arguments = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$launcher`""
    $lnk.WorkingDirectory = $PSScriptRoot
    $lnk.IconLocation = "$icon,0"
    $lnk.WindowStyle = 7   # start minimized so no console flashes up
    $lnk.Description = 'Care Companion: SOS, medicine alarms, doctors and family'
    $lnk.Save()
    "Created $($lnk.FullName)"
}
