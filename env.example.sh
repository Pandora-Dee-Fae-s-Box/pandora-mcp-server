# Copy this file to env.sh (Git Bash / Linux / macOS) or env.bat (Windows CMD)
# and fill in your real values. env.sh / env.bat are ignored by git and must
# never be committed.

# -----------------------------------------------------------------------------
# Required: GitHub authentication (choose App auth OR a personal access token)
# -----------------------------------------------------------------------------

# GitHub App auth (recommended for org-wide operations)
export GITHUB_APP_ID="${GITHUB_APP_ID:-YOUR_GITHUB_APP_ID}"
export GITHUB_INSTALLATION_ID="${GITHUB_INSTALLATION_ID:-YOUR_GITHUB_INSTALLATION_ID}"

# Provide the private key as a file path OR as the full key string.
export GITHUB_PRIVATE_KEY_PATH="${GITHUB_PRIVATE_KEY_PATH:-/path/to/Fae-library/pandora-mcp/secrets/github_app_private_key.pem}"
# export GITHUB_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\\n..."

# Fallback: GitHub personal access token with repo + org scopes.
# export GITHUB_TOKEN="ghp_..."

# -----------------------------------------------------------------------------
# Required: local vault / Fae-library root
# -----------------------------------------------------------------------------

# Absolute path to the local vault folder that fae-storage tools may access.
export FAE_STORAGE_BASE="${FAE_STORAGE_BASE:-/path/to/Fae-library}"

# -----------------------------------------------------------------------------
# Optional: bridge servers for Vector / Discord native features
# -----------------------------------------------------------------------------

# Vector bridge (used by modules/vector.js)
# export VECTOR_BRIDGE_URL="http://localhost:8787/mcp"

# Discord bridge (used by modules/discord.js)
# export DISCORD_BRIDGE_URL="http://localhost:8788/mcp"

# Shared bearer token for bridges that require authentication.
# Also accepts VECTOR_BRIDGE_TOKEN, DISCORD_BRIDGE_TOKEN, or JADE_BRIDGE_TOKEN
# if you prefer per-bridge tokens.
# export BRIDGE_TOKEN="your-bridge-token-here"

# -----------------------------------------------------------------------------
# Optional: Tavily web search (used by modules/web.js)
# -----------------------------------------------------------------------------

# The server will also look for a key named tavily_api_key in:
#   $FAE_STORAGE_BASE/secrets/API-keys.md
# export TAVILY_API_KEY="tvly-..."

# -----------------------------------------------------------------------------
# Optional: Node / toolchain paths (only needed if node/npm are not on PATH)
# -----------------------------------------------------------------------------

export NVM_DIR="${NVM_DIR:-/path/to/nvm}"
export NODE_DIR="${NODE_DIR:-/path/to/nodejs}"
export PATH="$NODE_DIR:$NVM_DIR:$PATH"

# Git Bash tools (adjust if Git is installed elsewhere)
export PATH="/c/Program Files/Git/usr/bin:$PATH"
export PATH="/c/Program Files/Git/mingw64/bin:$PATH"

echo "Pandora MCP environment loaded."
echo "Node: $(which node 2>/dev/null || echo 'not found')"
echo "npm:  $(which npm 2>/dev/null || echo 'not found')"
