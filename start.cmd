@echo off
setlocal
cd /d "%~dp0"
set "EDITION_NODE="
for /f "delims=" %%N in ('where node 2^>nul') do if not defined EDITION_NODE set "EDITION_NODE=%%N"
if not defined EDITION_NODE (
  for /r "%LOCALAPPDATA%\OpenAI\Codex\runtimes\cua_node" %%N in (node.exe) do if exist "%%N" if not defined EDITION_NODE set "EDITION_NODE=%%N"
)
if not defined EDITION_NODE (
  echo Node.js was not found. Install Node.js 20 or later, then try again.
  pause
  exit /b 1
)
if not exist "dist\editions\winter2026\index.html" (
  "%EDITION_NODE%" scripts\build.js
  if errorlevel 1 exit /b 1
)
"%EDITION_NODE%" scripts\serve.js
