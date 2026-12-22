@echo off
title Mellon B1 — telc Deutsch B1 Scriptorium
cd /d "%~dp0"
if not exist "dist\index.html" (
  echo Building Mellon B1...
  call npm.cmd run build
)
echo Starting Mellon B1 at http://127.0.0.1:3847 ...
start "" "http://127.0.0.1:3847"
call npm.cmd start
