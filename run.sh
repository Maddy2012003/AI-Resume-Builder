#!/usr/bin/env bash
set -euo pipefail

# ─────────────────────────────────────────────
#  ResumeAI — unified launcher
#  Usage: ./run.sh [--no-kill] [--backend-only] [--frontend-only]
# ─────────────────────────────────────────────

BACKEND_PORT=8000
FRONTEND_PORT=5173
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

NO_KILL=false
BACKEND_ONLY=false
FRONTEND_ONLY=false

for arg in "$@"; do
  case $arg in
    --no-kill)      NO_KILL=true ;;
    --backend-only) BACKEND_ONLY=true ;;
    --frontend-only) FRONTEND_ONLY=true ;;
  esac
done

# ── colours ──────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; DIM='\033[2m'; RESET='\033[0m'

# ── helpers ───────────────────────────────────
log()  { echo -e "${BOLD}${CYAN}[ResumeAI]${RESET} $*"; }
ok()   { echo -e "${GREEN}  ✔${RESET}  $*"; }
warn() { echo -e "${YELLOW}  ⚠${RESET}  $*"; }
err()  { echo -e "${RED}  ✖${RESET}  $*"; }

free_port() {
  local port=$1
  local pids
  pids=$(lsof -ti tcp:"$port" 2>/dev/null || true)
  if [[ -n "$pids" ]]; then
    if $NO_KILL; then
      err "Port $port is already in use (PIDs: $pids). Pass --no-kill to skip auto-kill."
      exit 1
    fi
    warn "Port $port occupied by PID(s): $pids — killing..."
    echo "$pids" | xargs kill -9 2>/dev/null || true
    sleep 0.4
    ok "Port $port is now free"
  else
    ok "Port $port is free"
  fi
}

cleanup() {
  echo ""
  log "Shutting down..."
  [[ -n "${BACKEND_PID:-}" ]]  && kill "$BACKEND_PID"  2>/dev/null && ok "Backend stopped"
  [[ -n "${FRONTEND_PID:-}" ]] && kill "$FRONTEND_PID" 2>/dev/null && ok "Frontend stopped"
  exit 0
}
trap cleanup SIGINT SIGTERM

# ── banner ────────────────────────────────────
echo ""
echo -e "${BOLD}${CYAN}"
echo "  ██████╗ ███████╗███████╗██╗   ██╗███╗   ███╗███████╗ █████╗ ██╗"
echo "  ██╔══██╗██╔════╝██╔════╝██║   ██║████╗ ████║██╔════╝██╔══██╗██║"
echo "  ██████╔╝█████╗  ███████╗██║   ██║██╔████╔██║█████╗  ███████║██║"
echo "  ██╔══██╗██╔══╝  ╚════██║██║   ██║██║╚██╔╝██║██╔══╝  ██╔══██║██║"
echo "  ██║  ██║███████╗███████║╚██████╔╝██║ ╚═╝ ██║███████╗██║  ██║██║"
echo "  ╚═╝  ╚═╝╚══════╝╚══════╝ ╚═════╝ ╚═╝     ╚═╝╚══════╝╚═╝  ╚═╝╚═╝"
echo -e "${RESET}${DIM}  AI-Powered Resume Creator${RESET}"
echo ""

# ── port check & kill ─────────────────────────
log "Checking ports..."
$FRONTEND_ONLY || free_port $BACKEND_PORT
$BACKEND_ONLY  || free_port $FRONTEND_PORT

# ── required dependency checks ────────────────
log "Checking required dependencies..."

# Check for Node.js (required for frontend)
if ! $BACKEND_ONLY; then
  if ! command -v node &>/dev/null; then
    err "Node.js not found. Install via: https://nodejs.org/ or use nvm"
    exit 1
  fi
  NODE_VERSION=$(node --version 2>&1)
  ok "Node.js found: $NODE_VERSION"

  if ! command -v npm &>/dev/null; then
    err "npm not found. It should come with Node.js installation."
    exit 1
  fi
  ok "npm found: $(npm --version 2>&1)"
fi

# Check for Python (required for backend)
if ! $FRONTEND_ONLY; then
  if ! command -v python3 &>/dev/null && ! command -v python &>/dev/null; then
    err "Python not found. Install Python 3.8+ from: https://python.org/"
    exit 1
  fi
  PYTHON_CMD=$(command -v python3 || command -v python)
  PYTHON_VERSION=$($PYTHON_CMD --version 2>&1)
  ok "Python found: $PYTHON_VERSION"

  if ! command -v uvicorn &>/dev/null && [[ ! -f "$SCRIPT_DIR/backend/venv/bin/uvicorn" ]]; then
    err "uvicorn not found. Run: cd backend && pip install -r requirements.txt"
    exit 1
  fi
  ok "uvicorn found"

  # Check for pdflatex (required for PDF compilation)
  if ! command -v pdflatex &>/dev/null; then
    err "pdflatex not found — PDF compilation will not work!"
    echo ""
    echo -e "  ${YELLOW}Install TeX Live:${RESET}"
    echo -e "    ${DIM}Arch/Manjaro:${RESET} sudo pacman -S texlive-basic texlive-latexrecommended texlive-fontsrecommended"
    echo -e "    ${DIM}Ubuntu/Debian:${RESET} sudo apt install texlive-latex-base texlive-latex-recommended texlive-fonts-recommended"
    echo -e "    ${DIM}macOS:${RESET}         brew install --cask mactex-no-gui"
    echo -e "    ${DIM}Windows:${RESET}       Install MiKTeX from https://miktex.org/"
    echo ""
    exit 1
  else
    # Check that the format file exists; regenerate if missing
    if echo '\\relax' | pdflatex --interaction=nonstopmode 2>&1 | grep -q "format file"; then
      warn "pdflatex format file missing — regenerating (requires sudo)..."
      sudo fmtutil-sys --byfmt pdflatex 2>&1 | tail -5 || true
    fi
    ok "pdflatex found: $(pdflatex --version 2>&1 | head -1)"
  fi
fi

# Check for node_modules
if ! $BACKEND_ONLY; then
  if [[ ! -d "$SCRIPT_DIR/frontend/node_modules" ]]; then
    warn "node_modules missing — installing..."
    (cd "$SCRIPT_DIR/frontend" && npm install --silent)
    ok "npm install done"
  fi
fi

# ── start backend ─────────────────────────────
if ! $FRONTEND_ONLY; then
  log "Starting backend on :${BACKEND_PORT}..."

  UVICORN_BIN="uvicorn"
  if [[ -f "$SCRIPT_DIR/backend/venv/bin/uvicorn" ]]; then
    UVICORN_BIN="$SCRIPT_DIR/backend/venv/bin/uvicorn"
  fi

  (
    cd "$SCRIPT_DIR/backend"
    [[ -f venv/bin/activate ]] && source venv/bin/activate
    "$UVICORN_BIN" main:app \
      --host 0.0.0.0 \
      --port "$BACKEND_PORT" \
      --reload \
      --log-level info \
      2>&1 | sed "s/^/${DIM}[backend]${RESET} /"
  ) &
  BACKEND_PID=$!

  # wait until backend responds
  echo -n "  Waiting for backend"
  for i in {1..20}; do
    if curl -sf "http://localhost:${BACKEND_PORT}/templates" &>/dev/null; then
      echo ""
      ok "Backend ready → http://localhost:${BACKEND_PORT}"
      break
    fi
    echo -n "."
    sleep 0.5
  done
  if ! curl -sf "http://localhost:${BACKEND_PORT}/templates" &>/dev/null; then
    echo ""
    warn "Backend didn't respond in 10 s — check logs above"
  fi
fi

# ── start frontend ────────────────────────────
if ! $BACKEND_ONLY; then
  log "Starting frontend on :${FRONTEND_PORT}..."

  (
    cd "$SCRIPT_DIR/frontend"
    npm run dev -- --port "$FRONTEND_PORT" 2>&1 \
      | grep -v "^$" \
      | sed "s/^/${DIM}[frontend]${RESET} /"
  ) &
  FRONTEND_PID=$!

  # wait until vite is ready
  echo -n "  Waiting for frontend"
  for i in {1..30}; do
    if curl -sf "http://localhost:${FRONTEND_PORT}" &>/dev/null; then
      echo ""
      ok "Frontend ready → http://localhost:${FRONTEND_PORT}"
      break
    fi
    echo -n "."
    sleep 0.5
  done
  if ! curl -sf "http://localhost:${FRONTEND_PORT}" &>/dev/null; then
    echo ""
    warn "Frontend didn't respond in 15 s — check logs above"
  fi
fi

# ── summary ───────────────────────────────────
echo ""
echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}"
$FRONTEND_ONLY || echo -e "  ${GREEN}Backend${RESET}   → http://localhost:${BACKEND_PORT}"
$BACKEND_ONLY  || echo -e "  ${GREEN}Frontend${RESET}  → http://localhost:${FRONTEND_PORT}"
echo -e "  ${DIM}Press Ctrl+C to stop both${RESET}"
echo -e "${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}"
echo ""

# ── keep alive ────────────────────────────────
wait
