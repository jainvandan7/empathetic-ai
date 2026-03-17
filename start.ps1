# Empathetic AI - Start both server and frontend
$projectRoot = $PSScriptRoot

Write-Host "`nEmpathetic AI - Starting...`n" -ForegroundColor Cyan

# Start backend in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot'; npm run server"
Write-Host "Backend starting in new window (wait for 'Server running' message)" -ForegroundColor Yellow

Start-Sleep -Seconds 3

# Start frontend (this will block)
Write-Host "`nStarting frontend at http://localhost:3000`n" -ForegroundColor Green
Set-Location $projectRoot
npm start
