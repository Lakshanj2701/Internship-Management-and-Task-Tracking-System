# Loads backend/.env into the current process's environment, ensures the local MongoDB
# instance is running, then runs the Spring Boot app.
# Usage (from the backend/ directory, in PowerShell):
#   .\run-dev.ps1

$mongodExe = "C:\tools\mongodb-win32-x86_64-windows-7.0.14\bin\mongod.exe"
$mongodDataPath = "C:\tools\mongodb-data"
$mongodLogPath = "C:\tools\mongodb-logs\mongod.log"

$mongoRunning = Get-NetTCPConnection -LocalPort 27017 -ErrorAction SilentlyContinue
if (-not $mongoRunning) {
    if (Test-Path $mongodExe) {
        Write-Host "MongoDB is not running — starting it now..." -ForegroundColor Yellow
        Start-Process -FilePath $mongodExe `
            -ArgumentList "--dbpath", $mongodDataPath, "--logpath", $mongodLogPath, "--port", "27017", "--bind_ip", "127.0.0.1" `
            -WindowStyle Hidden
        $waited = 0
        while (-not (Get-NetTCPConnection -LocalPort 27017 -ErrorAction SilentlyContinue) -and $waited -lt 15) {
            Start-Sleep -Milliseconds 500
            $waited++
        }
        if (Get-NetTCPConnection -LocalPort 27017 -ErrorAction SilentlyContinue) {
            Write-Host "MongoDB started." -ForegroundColor Green
        } else {
            Write-Error "MongoDB did not start within 7.5s — check $mongodLogPath"
            exit 1
        }
    } else {
        Write-Error "MongoDB not running and mongod.exe not found at $mongodExe. Start your own MongoDB instance (local or update MONGODB_URI in .env for Atlas) first."
        exit 1
    }
} else {
    Write-Host "MongoDB already running." -ForegroundColor Green
}

$envFile = Join-Path $PSScriptRoot ".env"

if (-not (Test-Path $envFile)) {
    Write-Error ".env not found at $envFile. Copy .env.example to .env and fill in real values first."
    exit 1
}

Get-Content $envFile | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith("#") -and $line.Contains("=")) {
        $key, $value = $line.Split("=", 2)
        [System.Environment]::SetEnvironmentVariable($key.Trim(), $value.Trim(), "Process")
    }
}

Write-Host "Loaded environment from $envFile" -ForegroundColor Green
mvn spring-boot:run
