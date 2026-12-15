# À lancer depuis le dossier frontend :  .\setup.ps1
$ErrorActionPreference = "Stop"

Write-Host "1/4 Installation de la dépendance de session (jose)..." -ForegroundColor Cyan
npm install jose

Write-Host "2/4 Création de .env.local (clé de session + URL de l'API)..." -ForegroundColor Cyan
if (-not (Test-Path ".env.local")) {
    $chars = (48..57) + (65..90) + (97..122)
    $secret = -join ($chars | Get-Random -Count 48 | ForEach-Object { [char]$_ })
    $content = "SESSION_SECRET=$secret`nFASTAPI_URL=http://localhost:8000`n"
    [System.IO.File]::WriteAllText("$PWD\.env.local", $content)
    Write-Host "   .env.local créé." -ForegroundColor Green
} else {
    Write-Host "   .env.local existe déjà : ajoutez SESSION_SECRET (32 caractères min) et FASTAPI_URL si besoin." -ForegroundColor Yellow
}

Write-Host "3/4 Mise à jour de la base de données..." -ForegroundColor Cyan
npx prisma db push

Write-Host "4/4 Génération du client Prisma..." -ForegroundColor Cyan
npx prisma generate

Write-Host "Terminé. Lancez maintenant :  npm run dev" -ForegroundColor Green
