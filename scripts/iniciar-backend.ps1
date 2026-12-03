$ErrorActionPreference = 'Stop'

function Read-SecretText([string]$Prompt) {
    $secure = Read-Host -Prompt $Prompt -AsSecureString
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    try {
        [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    } finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    }
}

$mongoUri = Read-SecretText 'Cole a URI mongodb+srv:// do Atlas (a entrada fica oculta)'
if ([string]::IsNullOrWhiteSpace($mongoUri) -or $mongoUri -notmatch '^mongodb(\+srv)?://') {
    throw 'A URI precisa começar com mongodb:// ou mongodb+srv://.'
}

$adminPassword = Read-SecretText 'Senha inicial da conta secretaria no sistema'
if ([string]::IsNullOrWhiteSpace($adminPassword)) {
    throw 'A senha inicial da secretaria precisa ser preenchida.'
}

$root = Split-Path -Parent $PSScriptRoot
$previousMongoUri = $env:MONGODB_URI
$previousAdminPassword = $env:ADMIN_PASSWORD
$env:MONGODB_URI = $mongoUri
$env:ADMIN_PASSWORD = $adminPassword
$mongoUri = $null
$adminPassword = $null

Push-Location (Join-Path $root 'backend')
try {
    mvn spring-boot:run
    if ($LASTEXITCODE -ne 0) {
        throw "O Maven encerrou com o codigo $LASTEXITCODE."
    }
} finally {
    Pop-Location
    if ($null -eq $previousMongoUri) {
        Remove-Item Env:MONGODB_URI -ErrorAction SilentlyContinue
    } else {
        $env:MONGODB_URI = $previousMongoUri
    }
    if ($null -eq $previousAdminPassword) {
        Remove-Item Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
    } else {
        $env:ADMIN_PASSWORD = $previousAdminPassword
    }
}
