@echo off
chcp 65001 >nul
setlocal
set "APPDIR=%~dp0app"
echo ============================================
echo   SamPro Chess Academy Desktop
echo   Salim El Mokhtar - Salimprof
echo ============================================
echo.
echo Ouverture de l'application dans votre navigateur...
echo (aucune connexion Internet n'est necessaire)
echo.
start "" "%APPDIR%\index.html"
exit /b 0
