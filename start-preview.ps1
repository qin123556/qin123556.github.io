param(
    [switch]$NoOpen,
    [ValidateRange(1024, 65535)][int]$Port = 5173
)

$ErrorActionPreference = 'Stop'
$projectPath = $PSScriptRoot
$previewUrl = "http://127.0.0.1:$Port/"

function Test-PortfolioPreview {
    try {
        $response = Invoke-WebRequest -Uri $previewUrl -UseBasicParsing -TimeoutSec 2
        return ($response.StatusCode -eq 200 -and $response.Content.Contains('/src/main.jsx'))
    } catch {
        return $false
    }
}

$started = $false
$previewProcess = $null
if (-not (Test-PortfolioPreview)) {
    $vitePath = Join-Path $projectPath 'node_modules/vite/bin/vite.js'
    if (-not (Test-Path -LiteralPath $vitePath)) {
        throw 'Project dependencies are missing. Run pnpm install in this folder first.'
    }

    $nodeCommand = Get-Command node.exe -ErrorAction SilentlyContinue
    $nodeCandidates = @(
        $(if ($nodeCommand) { $nodeCommand.Source }),
        'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-87-0_26.1130.87.0_x64__3k8sg7r9htsxt/dependencies/node/bin/node.exe',
        (Join-Path $env:ProgramFiles 'nodejs/node.exe')
    )
    $nodePath = $nodeCandidates | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1
    if (-not $nodePath) {
        $runtimeFolders = Get-ChildItem -LiteralPath (Join-Path $env:ProgramFiles 'WindowsApps') -Directory -Filter 'OpenAI.CodexPrimaryRuntime.*' -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending
        foreach ($folder in $runtimeFolders) {
            foreach ($relative in @('dependencies/node/bin/node.exe', 'dependencies/node/node.exe')) {
                $candidate = Join-Path $folder.FullName $relative
                if (Test-Path -LiteralPath $candidate) { $nodePath = $candidate; break }
            }
            if ($nodePath) { break }
        }
    }
    if (-not $nodePath) { throw 'Node.js was not found. Open the project in Codex or install Node.js.' }

    $logPath = Join-Path $projectPath '.preview'
    New-Item -ItemType Directory -Path $logPath -Force | Out-Null
    $stdoutPath = Join-Path $logPath "preview-$Port.stdout.log"
    $stderrPath = Join-Path $logPath "preview-$Port.stderr.log"
    $previewProcess = Start-Process -FilePath $nodePath -ArgumentList @('node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', "$Port", '--strictPort') -WorkingDirectory $projectPath -WindowStyle Hidden -RedirectStandardOutput $stdoutPath -RedirectStandardError $stderrPath -PassThru
    $started = $true
    $ready = $false
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        if (Test-PortfolioPreview) { $ready = $true; break }
        $previewProcess.Refresh()
        if ($previewProcess.HasExited) { break }
        Start-Sleep -Milliseconds 300
    }
    if (-not $ready) {
        $details = Get-Content -LiteralPath $stderrPath -ErrorAction SilentlyContinue | Select-Object -Last 8
        throw "The preview did not start. Port $Port may be in use. $details"
    }
}

if (-not $NoOpen) { Start-Process -FilePath $previewUrl }
[pscustomobject]@{ Address = $previewUrl; Started = $started; ProcessId = $(if ($previewProcess) { $previewProcess.Id } else { $null }) }
