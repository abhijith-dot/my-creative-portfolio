@echo off
title Abhijith Aravind - Portfolio Server
cd /d "%~dp0"
set NODE_EXE=C:\Users\abhij\AppData\Local\ms-playwright-go\1.57.0\node.exe
if exist "%NODE_EXE%" (
  echo Starting portfolio at http://127.0.0.1:4173/
  start "" http://127.0.0.1:4173/
  "%NODE_EXE%" server.mjs
) else (
  where node >nul 2>nul
  if %errorlevel%==0 (
    echo Starting portfolio at http://127.0.0.1:4173/
    start "" http://127.0.0.1:4173/
    node server.mjs
  ) else (
    echo Node.js was not found. Install Node.js or run server.mjs with Node.
    pause
  )
)
