#!/usr/bin/env bash
# initializeCommand — runs on the HOST before the container is created.
# Ensures the host paths we bind-mount in devcontainer.json exist, so the
# mount never fails on a machine that happens to lack one of them (empty
# stubs are handled in post-create.sh).
set -eu

mkdir -p \
  "${HOME}/.ssh" \
  "${HOME}/.oh-my-zsh" \
  "${HOME}/.claude" \
  "${HOME}/.aws" \
  "${HOME}/.pulumi" \
  "${HOME}/.config/gh"

touch "${HOME}/.zshrc"

[ -s "${HOME}/.claude.json" ] || echo '{}' > "${HOME}/.claude.json"
