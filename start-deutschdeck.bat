@echo off
title DeutschDeck — telc Deutsch B1 Studio
cd /d "%~dp0"
if not exist "dist\index.html" (
  echo Building DeutschDeck...
  call npm.cmd run build
)
echo Starting DeutschDeck at http://127.0.0.1:3847 ...
start "" "http://127.0.0.1:3847"
call npm.cmd start
