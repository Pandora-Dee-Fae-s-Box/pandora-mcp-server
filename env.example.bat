@echo off
rem Copy this file to env.bat and fill in your real values.
rem env.bat is ignored by git and must never be committed.

rem ---------------------------------------------------------------------------
rem Required: GitHub authentication (choose App auth OR a personal access token)
rem ---------------------------------------------------------------------------
set "GITHUB_APP_ID=YOUR_GITHUB_APP_ID"
set "GITHUB_INSTALLATION_ID=YOUR_GITHUB_INSTALLATION_ID"

rem Provide the private key as a file path OR as the full key string.
set "GITHUB_PRIVATE_KEY_PATH=C:\path\to\Fae-library\pandora-mcp\secrets\github_app_private_key.pem"
rem set "GITHUB_PRIVATE_KEY=-----BEGIN RSA PRIVATE KEY-----^&..."

rem Fallback: GitHub personal access token with repo + org scopes.
rem set "GITHUB_TOKEN=ghp_..."

rem ---------------------------------------------------------------------------
rem Required: local vault / Fae-library root
rem ---------------------------------------------------------------------------
set "FAE_STORAGE_BASE=C:\path\to\Fae-library"

rem ---------------------------------------------------------------------------
rem Optional: bridge servers for Vector / Discord native features
rem ---------------------------------------------------------------------------
rem set "VECTOR_BRIDGE_URL=http://localhost:8787/mcp"
rem set "DISCORD_BRIDGE_URL=http://localhost:8788/mcp"

rem Shared bearer token for bridges that require authentication.
rem Also accepts VECTOR_BRIDGE_TOKEN, DISCORD_BRIDGE_TOKEN, or JADE_BRIDGE_TOKEN.
rem set "BRIDGE_TOKEN=your-bridge-token-here"

rem ---------------------------------------------------------------------------
rem Optional: Tavily web search (used by modules\web.js)
rem ---------------------------------------------------------------------------
rem The server will also look for a key named tavily_api_key in:
rem   %FAE_STORAGE_BASE%\secrets\API-keys.md
rem set "TAVILY_API_KEY=tvly-..."
