@echo off
rem Double-click this file to run the portfolio on your computer.
rem It starts a small local server and opens http://localhost:5500/ in your browser.
title Portfolio - local server
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Download it from https://nodejs.org, install it, then double-click start.cmd again.
  pause
  exit /b 1
)
node dev-server.mjs 5500 --open
pause
