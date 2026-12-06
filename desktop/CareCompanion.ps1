# Care Companion desktop launcher (used by the desktop shortcut).
# Serves the web folder on http://localhost:47821 and opens it in its own Edge/Chrome app window.
# Stops by itself when the app window is closed.
$ErrorActionPreference = 'Stop'
$Port = 47821                      # fixed: saved data belongs to this address
$Url = "http://localhost:$Port/"
$Root = Split-Path $PSScriptRoot -Parent
$Web = Join-Path $Root 'web'
$UsersFile = Join-Path $Root 'data\users.json'   # user names + password hashes
. (Join-Path $PSScriptRoot 'users-api.ps1')
$Profile = Join-Path $env:LOCALAPPDATA 'CareCompanion\Profile'
$Types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8';
            '.webmanifest' = 'application/manifest+json'; '.json' = 'application/json'; '.svg' = 'image/svg+xml'; '.png' = 'image/png' }

function Open-AppWindow {
    $candidates = @(
        "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
        "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
        "$env:LOCALAPPDATA\Microsoft\Edge\Application\msedge.exe",
        "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
        "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
        "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe")
    $browser = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
    if (-not $browser) { Start-Process $Url; return $false }
    New-Item -ItemType Directory -Force $Profile | Out-Null
    Start-Process $browser -ArgumentList "--app=$Url", "--user-data-dir=`"$Profile`"", '--start-maximized', '--no-first-run', '--no-default-browser-check'
    return $true
}

function Test-WindowOpen {
    try {
        $procs = Get-CimInstance Win32_Process -Filter "Name='msedge.exe' OR Name='chrome.exe'"
        return [bool]($procs | Where-Object { $_.CommandLine -and $_.CommandLine.IndexOf($Profile, [StringComparison]::OrdinalIgnoreCase) -ge 0 })
    } catch { return $true }
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($Url)
try { $listener.Start() } catch {
    # Already running: just open another window.
    Open-AppWindow | Out-Null
    exit 0
}

$appWindow = Open-AppWindow
$started = Get-Date
$lastCheck = Get-Date
$misses = 0
$task = $listener.GetContextAsync()
try {
    while ($true) {
        if ($task.Wait(500)) {
            $ctx = $task.Result
            $task = $listener.GetContextAsync()
            try {
                if (Invoke-CareUsersApi $ctx $UsersFile $Url.TrimEnd('/')) { continue }
                $path = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
                if ($path -eq '') { $path = 'index.html' }
                $file = [IO.Path]::GetFullPath((Join-Path $Web $path))
                if ($file.StartsWith($Web, [StringComparison]::OrdinalIgnoreCase) -and (Test-Path $file -PathType Leaf) -and $file -notlike '*.ps1') {
                    $bytes = [IO.File]::ReadAllBytes($file)
                    $type = $Types[[IO.Path]::GetExtension($file).ToLower()]
                    $ctx.Response.ContentType = if ($type) { $type } else { 'application/octet-stream' }
                    $ctx.Response.Headers.Add('Cache-Control', 'no-cache')
                    $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
                } else {
                    $ctx.Response.StatusCode = 404
                }
            } catch { } finally { try { $ctx.Response.Close() } catch { } }
        }
        # Every 3 s (after a short start-up), stop once the app window has been closed.
        if ($appWindow -and ((Get-Date) - $started).TotalSeconds -gt 6 -and ((Get-Date) - $lastCheck).TotalSeconds -ge 3) {
            $lastCheck = Get-Date
            if (Test-WindowOpen) { $misses = 0 } else { $misses++ }
            if ($misses -ge 2) { break }
        }
    }
} finally {
    $listener.Stop()
}
