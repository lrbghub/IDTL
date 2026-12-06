# Care Companion — local user accounts (name + password).
# Dot-sourced by desktop\CareCompanion.ps1 and web\serve.ps1.
#
# Accounts are kept in a separate file: <project>\data\users.json
# Passwords are NEVER written as plain text. Each password is turned into a salted
# PBKDF2-SHA256 hash; at login the typed password is hashed the same way and compared.

$script:PwIterations = 100000

function Read-CareUsers([string]$File) {
    if (-not (Test-Path $File)) { return @() }
    try {
        $data = [IO.File]::ReadAllText($File, [Text.Encoding]::UTF8) | ConvertFrom-Json
        return @($data.users | Where-Object { $_ })
    } catch { return @() }
}

function Save-CareUsers([string]$File, $Users) {
    New-Item -ItemType Directory -Force (Split-Path $File) | Out-Null
    $doc = [ordered]@{
        app   = 'Care Companion'
        note  = 'User accounts. Passwords are stored as salted PBKDF2-SHA256 hashes, not as plain text.'
        users = @($Users)
    }
    $json = ConvertTo-Json -InputObject $doc -Depth 6
    $tmp = "$File.tmp"
    [IO.File]::WriteAllText($tmp, $json, (New-Object Text.UTF8Encoding $false))
    Move-Item -LiteralPath $tmp -Destination $File -Force
}

function Get-PasswordHash([string]$Password, [byte[]]$Salt, [int]$Iterations) {
    $kdf = New-Object System.Security.Cryptography.Rfc2898DeriveBytes($Password, $Salt, $Iterations, [System.Security.Cryptography.HashAlgorithmName]::SHA256)
    try { return [Convert]::ToBase64String($kdf.GetBytes(32)) } finally { $kdf.Dispose() }
}

function New-Salt {
    $bytes = New-Object byte[] 16
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    return $bytes
}

function Test-SameText([string]$A, [string]$B) {
    # Compares in constant time so the answer time does not leak how close a guess was.
    if ($A.Length -ne $B.Length) { return $false }
    $diff = 0
    for ($i = 0; $i -lt $A.Length; $i++) { $diff = $diff -bor ([int][char]$A[$i] -bxor [int][char]$B[$i]) }
    return $diff -eq 0
}

function Test-CarePassword($User, [string]$Password) {
    $hash = Get-PasswordHash $Password ([Convert]::FromBase64String($User.salt)) ([int]$User.iterations)
    return Test-SameText $hash $User.hash
}

function Find-CareUser($Users, [string]$Name) {
    $key = $Name.Trim().ToLowerInvariant()
    # "$_ -and": an empty list can arrive as a single $null, which must be skipped.
    return @($Users) | Where-Object { $_ -and $_.name -and $_.name.Trim().ToLowerInvariant() -eq $key } | Select-Object -First 1
}

function Send-CareJson($Ctx, [int]$Status, $Object) {
    $bytes = [Text.Encoding]::UTF8.GetBytes((ConvertTo-Json -InputObject $Object -Depth 4 -Compress))
    $Ctx.Response.StatusCode = $Status
    $Ctx.Response.ContentType = 'application/json; charset=utf-8'
    $Ctx.Response.Headers.Add('Cache-Control', 'no-store')
    $Ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
}

<#
  Handles POST /api/... requests. Returns $true when the request was an API call.
    /api/users            -> { ok, users: [names] }            (names only, for the "Who are you?" buttons)
    /api/register         { name, password }                   -> { ok, user: { id, name } }
    /api/login            { name, password }                   -> { ok, user: { id, name } }
    /api/change-password  { name, oldPassword, newPassword }   -> { ok }
#>
function Invoke-CareUsersApi($Ctx, [string]$UsersFile, [string]$AllowedOrigin) {
    $path = $Ctx.Request.Url.AbsolutePath
    if (-not $path.StartsWith('/api/')) { return $false }

    if ($Ctx.Request.HttpMethod -ne 'POST') { Send-CareJson $Ctx 405 @{ ok = $false; error = 'method' }; return $true }
    # Only the app itself may call this (not other websites open in the browser).
    $origin = $Ctx.Request.Headers['Origin']
    if ($origin -and $origin -ne $AllowedOrigin) { Send-CareJson $Ctx 403 @{ ok = $false; error = 'origin' }; return $true }

    $body = $null
    try {
        $reader = New-Object IO.StreamReader($Ctx.Request.InputStream, [Text.Encoding]::UTF8)
        $raw = $reader.ReadToEnd()
        if ($raw) { $body = $raw | ConvertFrom-Json }
    } catch { }
    $name = if ($body -and $body.name) { [string]$body.name } else { '' }
    $name = ($name -replace '\s+', ' ').Trim()
    $users = @(Read-CareUsers $UsersFile | Where-Object { $_ })   # always a real list, even when empty

    switch ($path) {
        '/api/users' {
            Send-CareJson $Ctx 200 @{ ok = $true; users = @($users | ForEach-Object { $_.name }) }
        }
        '/api/register' {
            $password = [string]$body.password
            if ($name.Length -lt 2 -or $name.Length -gt 40) { Send-CareJson $Ctx 400 @{ ok = $false; error = 'name' }; break }
            if ($password.Length -lt 4 -or $password.Length -gt 100) { Send-CareJson $Ctx 400 @{ ok = $false; error = 'password' }; break }
            if (Find-CareUser $users $name) { Send-CareJson $Ctx 409 @{ ok = $false; error = 'exists' }; break }
            $salt = New-Salt
            $user = [ordered]@{
                id         = [guid]::NewGuid().ToString('N').Substring(0, 12)
                name       = $name
                salt       = [Convert]::ToBase64String($salt)
                hash       = Get-PasswordHash $password $salt $script:PwIterations
                iterations = $script:PwIterations
                created    = (Get-Date).ToString('s')
            }
            Save-CareUsers $UsersFile (@($users) + [pscustomobject]$user)
            Send-CareJson $Ctx 200 @{ ok = $true; user = @{ id = $user.id; name = $user.name } }
        }
        '/api/login' {
            $user = Find-CareUser $users $name
            if ($user -and (Test-CarePassword $user ([string]$body.password))) {
                Send-CareJson $Ctx 200 @{ ok = $true; user = @{ id = $user.id; name = $user.name } }
            } else {
                Start-Sleep -Milliseconds 700   # slows down guessing
                Send-CareJson $Ctx 401 @{ ok = $false; error = 'wrong' }
            }
        }
        '/api/change-password' {
            $user = Find-CareUser $users $name
            $new = [string]$body.newPassword
            if (-not $user -or -not (Test-CarePassword $user ([string]$body.oldPassword))) {
                Start-Sleep -Milliseconds 700
                Send-CareJson $Ctx 401 @{ ok = $false; error = 'wrong' }; break
            }
            if ($new.Length -lt 4 -or $new.Length -gt 100) { Send-CareJson $Ctx 400 @{ ok = $false; error = 'password' }; break }
            $salt = New-Salt
            $user.salt = [Convert]::ToBase64String($salt)
            $user.hash = Get-PasswordHash $new $salt $script:PwIterations
            $user.iterations = $script:PwIterations
            Save-CareUsers $UsersFile $users
            Send-CareJson $Ctx 200 @{ ok = $true }
        }
        default { Send-CareJson $Ctx 404 @{ ok = $false; error = 'unknown' } }
    }
    return $true
}
