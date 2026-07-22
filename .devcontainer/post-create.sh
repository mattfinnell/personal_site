#!/usr/bin/env bash
# Runs once on devcontainer creation (postCreateCommand). Idempotent, so it is
# safe to re-run. Executes from the workspace folder (/workspaces/<repo>).
#
# Generalized from the clazzziks template: installs the Claude CLI, brings the
# host's SSH keys / zsh / Oh My Zsh into the container, and wires up git +
# pre-commit. Nothing here is repo-specific — the git remote name is derived
# from the workspace folder.
set -u

REPO_NAME="$(basename "$PWD")"
GITHUB_USER="mattfinnell"

# --- Claude CLI -----------------------------------------------------------
echo "==> Installing Claude CLI"
npm install -g @anthropic-ai/claude-code || true

# --- SSH ------------------------------------------------------------------
# Host keys are bind-mounted read-only at ~/.ssh-localhost. Copy them to ~/.ssh
# so OpenSSH can apply the strict permissions it requires (a read-only bind
# mount can't be chmod'd, and wrong perms make ssh silently ignore the key).
# This is what lets `git push origin ...` over git@github.com work.
if [ -d "$HOME/.ssh-localhost" ] && [ -n "$(ls -A "$HOME/.ssh-localhost" 2>/dev/null)" ]; then
  echo "==> Installing SSH keys from host"
  mkdir -p "$HOME/.ssh"
  cp -rf "$HOME/.ssh-localhost/." "$HOME/.ssh/"
  chmod 700 "$HOME/.ssh"
  find "$HOME/.ssh" -type f -exec chmod 600 {} \;
  chmod 644 "$HOME/.ssh/"*.pub 2>/dev/null || true
else
  echo "==> No host ~/.ssh mounted (skipping SSH key install)"
fi

# Trust GitHub's host key so the first git@ connection doesn't prompt/fail.
echo "==> Trusting github.com host key"
mkdir -p "$HOME/.ssh"
ssh-keyscan -t rsa,ecdsa,ed25519 github.com >> "$HOME/.ssh/known_hosts" 2>/dev/null || true
if [ -f "$HOME/.ssh/known_hosts" ]; then
  sort -u "$HOME/.ssh/known_hosts" -o "$HOME/.ssh/known_hosts"
  chmod 644 "$HOME/.ssh/known_hosts"
fi

# --- Claude account config -------------------------------------------------
# ~/.claude.json holds account/onboarding state (a FILE beside ~/.claude, not
# inside it), so the ~/.claude bind mount above doesn't carry it. It's mounted
# read-only at ~/.claude.json-host; copy it into place (a writable copy — a
# direct file bind-mount breaks the CLI's atomic temp+rename writes) so the
# container shares the host's login. Only copy over a missing/stub config so a
# good one is never clobbered on re-run.
if [ -s "$HOME/.claude.json-host" ] && [ "$(stat -c%s "$HOME/.claude.json-host" 2>/dev/null || echo 0)" -gt 100 ]; then
  echo "==> Importing host Claude config"
  cur_size=$(stat -c%s "$HOME/.claude.json" 2>/dev/null || echo 0)
  if [ ! -f "$HOME/.claude.json" ] || [ "$cur_size" -lt 1000 ]; then
    cp "$HOME/.claude.json-host" "$HOME/.claude.json"
  else
    echo "==> ~/.claude.json already present (skipping copy)"
  fi
else
  echo "==> No host ~/.claude.json mounted (Claude may prompt for login on first run)"
fi

# --- Shell config ---------------------------------------------------------
# The base image config selects the `devcontainers` OMZ theme before it sources
# the host .zshrc. We use the host configuration for the actual theme, so remove
# that stale selection to avoid an attempted load (and warning) on every shell.
sed -i "/^[[:space:]]*ZSH_THEME=[\"']devcontainers[\"'][[:space:]]*\$/d" "$HOME/.zshrc"

# ~/.oh-my-zsh-host is a read-only bind-mount of the host's Oh My Zsh install
# (themes + $ZSH_CUSTOM plugins the host .zshrc expects, e.g. zsh-autosuggestions
# / zsh-syntax-highlighting). Copy it over the container default so the shell has
# the same plugins/themes. Copying (rather than sourcing the read-only mount)
# lets OMZ write its cache/update files without mutating the host install. The -n
# test skips an empty mount (host had no ~/.oh-my-zsh — initializeCommand stubbed it).
if [ -d "$HOME/.oh-my-zsh-host" ] && [ -n "$(ls -A "$HOME/.oh-my-zsh-host" 2>/dev/null)" ]; then
  echo "==> Importing host Oh My Zsh"
  rm -rf "$HOME/.oh-my-zsh"
  cp -rf "$HOME/.oh-my-zsh-host" "$HOME/.oh-my-zsh"
else
  echo "==> No host ~/.oh-my-zsh mounted (keeping container default)"
fi

# ~/.zshrc-host is a live bind-mount of the host's ~/.zshrc. Source it from the
# container's ~/.zshrc so every shell start picks up host config.
echo "==> Wiring host .zshrc"
touch "$HOME/.zshrc"
grep -qF 'zshrc-host' "$HOME/.zshrc" || echo '[ -f ~/.zshrc-host ] && source ~/.zshrc-host' >> "$HOME/.zshrc"

# --- Git ------------------------------------------------------------------
echo "==> Configuring git"
git config --global --add safe.directory "$PWD"
if [ -d "$PWD/.git" ]; then
  REMOTE_URL="git@github.com:${GITHUB_USER}/${REPO_NAME}.git"
  if git remote get-url origin >/dev/null 2>&1; then
    git remote set-url origin "$REMOTE_URL"
  else
    git remote add origin "$REMOTE_URL"
  fi
  git remote -v
else
  echo "==> Not a git repo yet (skipping remote setup)"
fi

# --- pre-commit -----------------------------------------------------------
# The pre-commit binary is installed by the devcontainer feature. Install the
# git hook only if the repo ships a config.
if [ -f "$PWD/.pre-commit-config.yaml" ] && [ -d "$PWD/.git" ]; then
  echo "==> Installing pre-commit hook"
  pre-commit install || true
else
  echo "==> No .pre-commit-config.yaml / git repo (skipping pre-commit install)"
fi

echo "==> post-create complete"
