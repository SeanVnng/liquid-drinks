@echo off
setlocal
cd /d "%~dp0"
set "LIQUID_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if exist "%LIQUID_NODE%" goto launch
where node >nul 2>&1
if errorlevel 1 goto missing
set "LIQUID_NODE=node"
:launch
echo Ouvrez http://127.0.0.1:4173 dans votre navigateur.
echo Gardez cette fenetre ouverte. Ctrl+C pour arreter le site.
"%LIQUID_NODE%" server.mjs
pause
exit /b
:missing
echo Node.js est introuvable. Installez-le depuis https://nodejs.org/
pause
