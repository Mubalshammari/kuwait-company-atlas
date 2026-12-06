[CmdletBinding()]
param([Parameter(Mandatory = $true)][string]$OutputDirectory)

$ErrorActionPreference = 'Stop'
$destination = [IO.Path]::GetFullPath($OutputDirectory)
$project = Join-Path $PSScriptRoot 'Atlas.Windows.csproj'
$temp = Join-Path ([IO.Path]::GetTempPath()) ("atlas-win-" + [guid]::NewGuid().ToString('N'))
$stage = Join-Path $temp 'application'
$intermediate = Join-Path $temp 'obj'
[IO.Directory]::CreateDirectory($temp) | Out-Null
[IO.Directory]::CreateDirectory($destination) | Out-Null

try {
    dotnet build $project --configuration Release --nologo --output $stage "-p:BaseIntermediateOutputPath=$intermediate/"
    if ($LASTEXITCODE -ne 0) { throw "Windows build failed ($LASTEXITCODE)." }

    # A fresh Windows CI image may need the Evergreen Runtime for its first launch.
    if ($env:GITHUB_ACTIONS -eq 'true') {
        $client = 'Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}'
        $systemVersion = Get-ItemPropertyValue "HKLM:\SOFTWARE\WOW6432Node\$client" -Name pv -ErrorAction SilentlyContinue
        $userVersion = Get-ItemPropertyValue "HKCU:\SOFTWARE\$client" -Name pv -ErrorAction SilentlyContinue
        if (-not ($systemVersion -or $userVersion)) {
            $installer = Join-Path $temp 'MicrosoftEdgeWebview2Setup.exe'
            Invoke-WebRequest 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile $installer
            $signature = Get-AuthenticodeSignature -FilePath $installer
            if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'O=Microsoft Corporation') {
                throw 'Microsoft WebView2 installer signature could not be verified.'
            }
            $installed = Start-Process $installer -ArgumentList '/silent','/install' -Wait -PassThru
            if ($installed.ExitCode -ne 0) { throw "WebView2 installation failed ($($installed.ExitCode))." }
        }
    }

    $exe = Join-Path $stage 'Kuwait Company Atlas.exe'
    $process = Start-Process -FilePath $exe -ArgumentList '--smoke-test' -PassThru
    if (-not $process.WaitForExit(90000)) {
        $process.Kill()
        throw 'Offline startup check timed out.'
    }
    if ($process.ExitCode -ne 0) { throw "Offline startup check failed ($($process.ExitCode))." }

    $archive = 'Kuwait-Company-Atlas-Windows-x64.zip'
    $tempArchive = Join-Path $temp $archive
    Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $tempArchive -CompressionLevel Optimal
    Move-Item -LiteralPath $tempArchive -Destination (Join-Path $destination $archive) -Force
    Write-Host "Tested and packaged $archive"
}
finally {
    Remove-Item -LiteralPath $temp -Recurse -Force -ErrorAction SilentlyContinue
}
