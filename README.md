# Universal DevContainer Template

A language-agnostic devcontainer you can drop into any repo. It's intentionally
thin — no language runtimes beyond Node (needed for the Claude CLI) — so you
layer the actual stack on top per project. This repo is **a template, not a
running project**: the deliverable is the `.devcontainer/` setup itself.

## Layout

```
.
├── README.md                       # ← you are here
├── CLAUDE.md                       # design rules + context for editing the template
├── .pre-commit-config.yaml         # generic starter hooks (copied to repo root)
├── .gitignore                      # generic starter ignores (copied to repo root)
└── .devcontainer/
    ├── devcontainer.json           # image, features, mounts, VS Code ext + settings
    ├── post-create.sh              # claude CLI + SSH/zsh/OMZ import + git + pre-commit
    └── README.md                   # human-facing usage + host-passthrough explainer
```

## What you get

| Feature | How it's provided |
|---|---|
| Indent rainbow | `oderwat.indent-rainbow` + color settings |
| Better comments | `aaron-bond.better-comments` |
| Error Lens | `usernamehw.errorlens` |
| Git pre-commit | `pre-commit` feature + `.pre-commit-config.yaml`, hook installed in `post-create.sh` |
| GitHub CLI (`gh`) | `github-cli` feature (PRs / issues / auth; needs `gh auth login` or `GH_TOKEN`) |
| Format on save | `editor.formatOnSave: true` |
| Organize imports on save | `editor.codeActionsOnSave → source.organizeImports: explicit` |
| Claude CLI pre-installed | `npm install -g @anthropic-ai/claude-code` in `post-create.sh` |
| Host zsh / Oh My Zsh / SSH passthrough | bind mounts + copy-into-place in `post-create.sh` |

The base image is `mcr.microsoft.com/devcontainers/base:ubuntu`. Node is present
only because the Claude CLI needs npm — Python/Go/etc. runtimes belong in the
consuming repo, not here.

## Host passthrough

Host files are bind-mounted **read-only** to sidecar paths, then
`post-create.sh` copies or sources them into place:

| Host path | Mounted at | Result |
|---|---|---|
| `~/.ssh` | `~/.ssh-localhost` | copied to `~/.ssh` with `0600` perms so `git push origin git@github.com:…` works |
| `~/.oh-my-zsh` | `~/.oh-my-zsh-host` | copied over the container's OMZ (your themes + plugins) |
| `~/.zshrc` | `~/.zshrc-host` | sourced from the container `~/.zshrc` |
| `~/.claude` | `~/.claude` (read-write) | Claude CLI shares your host login/config |

SSH keys are copied rather than used in place because OpenSSH refuses keys that
aren't `0600`, and a read-only bind mount can't be `chmod`'d. `initializeCommand`
pre-creates any missing host paths so the mounts never fail on a fresh machine.

## Per-project setup

1. Copy `.devcontainer/`, the root `.pre-commit-config.yaml`, and `.gitignore` into your repo.
2. The git remote defaults to `git@github.com:mattfinnell/<repo-folder-name>.git`
   — edit `GITHUB_USER` / the derivation logic in `post-create.sh` if that's not right.
3. Add your language runtime via a devcontainer feature or a `Dockerfile`, plus the
   matching formatter extension and `[language]` settings block. Format-on-save and
   organize-imports only act once the consuming repo adds these.
4. Reopen in the container (VS Code: **Reopen in Container**).

See `.devcontainer/README.md` for the full host-passthrough explainer and
`CLAUDE.md` for the design rules to preserve when editing the template.
