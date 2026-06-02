#!/usr/bin/env bash
# Install/configure macOS prerequisites, run health checks, install JS deps, and launch Care Circle v1.
# Usage examples:
#   ./scripts/setup-macos-and-launch.sh
#   ./scripts/setup-macos-and-launch.sh --target ios
#   ./scripts/setup-macos-and-launch.sh --target android --doctor
#   ./scripts/setup-macos-and-launch.sh --skip-install --no-launch

set -Eeuo pipefail
IFS=$'\n\t'

readonly MIN_NODE_MAJOR=20
readonly MAX_TESTED_NODE_MAJOR=24
readonly RECOMMENDED_NODE_FORMULA="node@22"

TARGET="web"
RUN_DOCTOR="false"
SKIP_INSTALL="false"
SKIP_CHECKS="false"
NO_LAUNCH="false"
ASSUME_YES="false"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"

if [[ -t 1 ]]; then
  BOLD=$'\033[1m'; DIM=$'\033[2m'; RED=$'\033[31m'; GREEN=$'\033[32m'; YELLOW=$'\033[33m'; BLUE=$'\033[34m'; RESET=$'\033[0m'
else
  BOLD=""; DIM=""; RED=""; GREEN=""; YELLOW=""; BLUE=""; RESET=""
fi

format_command() {
  local rendered=""
  local arg
  for arg in "$@"; do
    rendered+="$(printf '%q' "${arg}") "
  done
  printf '%s' "${rendered% }"
}

log() { printf '%s\n' "${BLUE}▶${RESET} $*"; }
success() { printf '%s\n' "${GREEN}✓${RESET} $*"; }
warn() { printf '%s\n' "${YELLOW}⚠${RESET} $*"; }
fail() { printf '%s\n' "${RED}✗${RESET} $*" >&2; }

usage() {
  cat <<'USAGE'
Care Circle v1 macOS setup and launch

Options:
  --target web|ios|android|start   Expo target to launch after checks (default: web).
  --doctor                         Run Expo Doctor when dependencies are installed.
  --skip-install                   Skip Homebrew and npm dependency installation.
  --skip-checks                    Skip project health checks before launch.
  --no-launch                      Prepare and validate only; do not start Expo.
  -y, --yes                        Do not pause before opening Apple installer prompts.
  -h, --help                       Show this help.

What this script does on macOS:
  1. Verifies macOS and installs/configures Xcode Command Line Tools when missing.
  2. Installs Homebrew when missing, then installs Git, supported Node.js LTS, Watchman, and optional target tools.
  3. Runs npm install in care-circle-v1.
  4. Performs health checks: supported Node/npm versions, package scripts, Expo config, TypeScript, tests, lint.
  5. Launches Expo for web, iOS, Android, or the generic start target.

Safety: this script never adds emergency dispatch behavior; it only prepares the local dev environment.
USAGE
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target)
      TARGET="${2:-}"; shift 2 ;;
    --target=*)
      TARGET="${1#*=}"; shift ;;
    --doctor)
      RUN_DOCTOR="true"; shift ;;
    --skip-install)
      SKIP_INSTALL="true"; shift ;;
    --skip-checks)
      SKIP_CHECKS="true"; shift ;;
    --no-launch)
      NO_LAUNCH="true"; shift ;;
    -y|--yes)
      ASSUME_YES="true"; shift ;;
    -h|--help)
      usage; exit 0 ;;
    *)
      fail "Unknown option: $1"; usage; exit 2 ;;
  esac
done

case "${TARGET}" in
  web|ios|android|start) ;;
  *) fail "Invalid --target '${TARGET}'. Use web, ios, android, or start."; exit 2 ;;
esac

run() {
  log "$(format_command "$@")"
  "$@"
}

require_macos() {
  if [[ "$(uname -s)" != "Darwin" ]]; then
    fail "This setup script is intentionally macOS-only. Detected: $(uname -s)."
    fail "Use the package scripts directly on other platforms: npm install && npm run web."
    exit 1
  fi
  success "macOS detected: $(sw_vers -productName) $(sw_vers -productVersion) ($(uname -m))"
}

ensure_xcode_command_line_tools() {
  if xcode-select -p >/dev/null 2>&1; then
    success "Xcode Command Line Tools found at $(xcode-select -p)."
    return
  fi

  warn "Xcode Command Line Tools are missing. macOS will open an Apple installer prompt."
  if [[ "${ASSUME_YES}" != "true" && -t 0 ]]; then
    printf 'Press Return to continue, or Ctrl+C to stop: '
    read -r _
  fi
  xcode-select --install || true
  fail "Finish the Apple Command Line Tools installer, then rerun this script."
  exit 1
}

homebrew_shellenv_command() {
  if [[ -x /opt/homebrew/bin/brew ]]; then
    printf '%s\n' 'eval "$(/opt/homebrew/bin/brew shellenv)"'
  elif [[ -x /usr/local/bin/brew ]]; then
    printf '%s\n' 'eval "$(/usr/local/bin/brew shellenv)"'
  fi
}

load_homebrew() {
  local shellenv
  shellenv="$(homebrew_shellenv_command || true)"
  if [[ -n "${shellenv}" ]]; then
    eval "${shellenv}"
  fi
}

ensure_homebrew() {
  load_homebrew
  if command -v brew >/dev/null 2>&1; then
    success "Homebrew found: $(brew --version | head -n 1)."
    return
  fi

  warn "Homebrew is missing. Installing Homebrew from https://brew.sh/."
  NONINTERACTIVE=1 /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  load_homebrew

  if ! command -v brew >/dev/null 2>&1; then
    fail "Homebrew installation completed but brew is not on PATH. Add Homebrew shellenv to your shell profile and rerun."
    fail 'Apple Silicon: eval "$(/opt/homebrew/bin/brew shellenv)"'
    fail 'Intel Mac:    eval "$(/usr/local/bin/brew shellenv)"'
    exit 1
  fi
  success "Homebrew installed: $(brew --version | head -n 1)."
}

brew_install_if_missing() {
  local formula="$1"
  local binary="${2:-$1}"
  if command -v "${binary}" >/dev/null 2>&1; then
    success "${binary} found: $(${binary} --version 2>/dev/null | head -n 1 || printf 'installed')."
    return
  fi
  run brew install "${formula}"
}

node_major() {
  node -p 'Number(process.versions.node.split(".")[0])' 2>/dev/null || printf '0'
}

ensure_recommended_node() {
  if ! brew list --versions "${RECOMMENDED_NODE_FORMULA}" >/dev/null 2>&1; then
    run brew install "${RECOMMENDED_NODE_FORMULA}"
  fi

  local node_bin
  node_bin="$(brew --prefix "${RECOMMENDED_NODE_FORMULA}")/bin"
  export PATH="${node_bin}:${PATH}"
}

ensure_node() {
  local major="0"
  if command -v node >/dev/null 2>&1; then
    major="$(node_major)"
  fi

  if [[ "${major}" -lt "${MIN_NODE_MAJOR}" ]]; then
    warn "Node.js ${MIN_NODE_MAJOR}+ is missing. Installing ${RECOMMENDED_NODE_FORMULA} with Homebrew."
    ensure_recommended_node
  elif [[ "${major}" -gt "${MAX_TESTED_NODE_MAJOR}" ]]; then
    warn "Node.js $(node --version) is newer than the Expo-tested range for this project. Using Homebrew ${RECOMMENDED_NODE_FORMULA} for this shell."
    ensure_recommended_node
  else
    success "Node.js found: $(node --version)."
  fi

  if ! command -v node >/dev/null 2>&1 || [[ "$(node_major)" -lt "${MIN_NODE_MAJOR}" || "$(node_major)" -gt "${MAX_TESTED_NODE_MAJOR}" ]]; then
    fail "Could not activate a supported Node.js version (${MIN_NODE_MAJOR}-${MAX_TESTED_NODE_MAJOR}). Install ${RECOMMENDED_NODE_FORMULA} and rerun."
    exit 1
  fi

  success "Using Node.js: $(node --version) ($(command -v node))."

  if ! command -v npm >/dev/null 2>&1; then
    fail "npm is missing even though Node is installed. Reinstall Node and rerun."
    exit 1
  fi
  success "npm found: $(npm --version) ($(command -v npm))."
}

ensure_target_prerequisites() {
  case "${TARGET}" in
    ios)
      if ! command -v xcrun >/dev/null 2>&1; then
        fail "xcrun is missing. Install Xcode from the Mac App Store for iOS Simulator support."
        exit 1
      fi
      if ! xcrun simctl list devices available >/dev/null 2>&1; then
        warn "iOS Simulator devices were not detected. Install/open Xcode and add an iOS Simulator runtime if Expo iOS launch fails."
      else
        success "iOS Simulator tooling is reachable."
      fi
      ;;
    android)
      if [[ -z "${ANDROID_HOME:-}" && -d "${HOME}/Library/Android/sdk" ]]; then
        export ANDROID_HOME="${HOME}/Library/Android/sdk"
        export ANDROID_SDK_ROOT="${ANDROID_HOME}"
        export PATH="${ANDROID_HOME}/platform-tools:${PATH}"
      fi
      if ! command -v adb >/dev/null 2>&1; then
        warn "Android platform-tools are missing. Installing Homebrew android-platform-tools."
        run brew install android-platform-tools
      fi
      if [[ ! -d "${ANDROID_HOME:-${HOME}/Library/Android/sdk}" ]]; then
        warn "Android SDK not found. Installing Android Studio cask so you can finish SDK/emulator setup from the Android Studio UI."
        run brew install --cask android-studio || warn "Android Studio cask install failed or is already managed manually."
      fi
      success "Android tooling check completed. If no emulator starts, open Android Studio > Device Manager and create one."
      ;;
  esac
}

install_prerequisites() {
  ensure_xcode_command_line_tools
  ensure_homebrew
  brew_install_if_missing git git
  ensure_node
  brew_install_if_missing watchman watchman
  ensure_target_prerequisites
}

npm_install() {
  cd "${APP_DIR}"
  if [[ -d node_modules ]]; then
    success "node_modules already exists. Running npm install to reconcile package.json."
  fi
  run npm install
}

check_json_field() {
  local expression="$1"
  node -e "const p=require('./package.json'); if (!(${expression})) process.exit(1)"
}

health_checks() {
  cd "${APP_DIR}"
  log "Running Care Circle v1 health checks from ${APP_DIR}."

  [[ -f package.json ]] || { fail "package.json missing."; exit 1; }
  [[ -f app.json ]] || { fail "app.json missing."; exit 1; }
  [[ -d app && -d src/domain && -d src/components ]] || { fail "Expected Expo app/src folders are missing."; exit 1; }

  check_json_field "p.scripts && p.scripts.web && p.scripts.ios && p.scripts.android && p.scripts.typecheck && p.scripts.test && p.scripts.lint"
  success "Required package scripts are present."

  node -e "const a=require('./app.json'); if (a.expo.web.favicon !== './assets/favicon.svg') process.exit(1)"
  success "Expo web favicon is text SVG, avoiding binary PR diffs."

  if git -C "${APP_DIR}" rev-parse --show-toplevel >/dev/null 2>&1; then
    if git -C "${APP_DIR}" diff --numstat HEAD~1..HEAD 2>/dev/null | awk '$1=="-" || $2=="-" {found=1} END {exit found?0:1}'; then
      warn "The latest git diff contains binary files. PR creation may reject it."
    else
      success "Latest git diff has no binary files."
    fi
  fi

  run npm run typecheck
  run npm run test
  run npm run lint

  if [[ "${RUN_DOCTOR}" == "true" ]]; then
    run npx expo-doctor
  fi
}

launch_app() {
  cd "${APP_DIR}"
  case "${TARGET}" in
    web) run npm run web ;;
    ios) run npm run ios ;;
    android) run npm run android ;;
    start) run npm run start ;;
  esac
}

main() {
  printf '%s\n' "${BOLD}Care Circle v1 macOS setup${RESET}"
  printf '%s\n' "${DIM}Project: ${APP_DIR}${RESET}"
  printf '%s\n' "${DIM}Target:  ${TARGET}${RESET}"

  require_macos

  if [[ "${SKIP_INSTALL}" == "true" ]]; then
    warn "Skipping prerequisite and npm installation by request."
  else
    install_prerequisites
    npm_install
  fi

  if [[ "${SKIP_CHECKS}" == "true" ]]; then
    warn "Skipping project health checks by request."
  else
    health_checks
  fi

  if [[ "${NO_LAUNCH}" == "true" ]]; then
    success "Setup completed. Launch skipped by request."
  else
    success "Setup and health checks completed. Launching Expo (${TARGET})."
    launch_app
  fi
}

main "$@"
