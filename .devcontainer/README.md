# Universal DevContainer

A language-agnostic devcontainer to drop into any repo. It is intentionally
thin — no language runtimes beyond Node (needed for the Claude CLI) — so you
layer the actual stack on top per project.

## What you get

| Requested | How it's provided |
|---|---|
| Indent rainbow | `oderwat.indent-rainbow` + color settings |
| Better comments | `aaron-bond.better-comments` |
| Git pre-commit | `pre-commit` feature + `../.pre-commit-config.yaml`, hook installed in `post-create.sh` |
| GitHub CLI (`gh`) | `github-cli` feature; host's `~/.config/gh` mount shares your existing `gh auth login` session |
| AWS CLI (`aws`) | `aws-cli` feature; host's `~/.aws` mount shares your existing credentials/config — no keys baked into the image |
| Pulumi CLI (`pulumi`) | `pulumi` feature; host's `~/.pulumi` mount shares your `pulumi login` session and plugin cache |
| Format on save | `editor.formatOnSave: true` |
| Organize imports on save | `editor.codeActionsOnSave → source.organizeImports: explicit` |
| Error Lens | `usernamehw.errorlens` |
| YAML / dotenv / TODO tracking | `redhat.vscode-yaml`, `mikestead.dotenv`, `gruntfuss.todo-tree` |
| Editor hygiene (rulers, trim whitespace, final newline, LF) | `editor.rulers`, `files.trimTrailingWhitespace`, `files.insertFinalNewline`, `files.eol` |
| Search exclusions for common build/cache dirs | `search.exclude` (`node_modules`, `__pycache__`, `.venv`, `build`, `dist`, …) |
| Claude CLI pre-installed | `npm install -g @anthropic-ai/claude-code` in `post-create.sh` |
| Host zsh / Oh My Zsh / SSH key / Claude account config | bind mounts + copy-into-place in `post-create.sh` |

## How the host passthrough works

The host's files are bind-mounted **read-only** to sidecar paths, then
`post-create.sh` copies or sources them into place:

| Host path | Mounted at | Result |
|---|---|---|
| `~/.ssh` | `~/.ssh-localhost` | copied to `~/.ssh` with 0600 perms so `git push origin git@github.com:…` works |
| `~/.oh-my-zsh` | `~/.oh-my-zsh-host` | copied over the container's OMZ (gets your themes + plugins) |
| `~/.zshrc` | `~/.zshrc-host` | sourced from the container `~/.zshrc` |
| `~/.claude` | `~/.claude` (read-write) | Claude CLI shares your host login/config |
| `~/.claude.json` | `~/.claude.json-host` (read-only) | copied to `~/.claude.json` on first run so the CLI's account/onboarding state (session, not covered by the `~/.claude` mount) carries over without an interactive login |
| `~/.aws` | `~/.aws` (read-write) | `aws` CLI / SDKs use your host credentials/config directly |
| `~/.pulumi` | `~/.pulumi` (read-write) | `pulumi` CLI shares your host login session + plugin cache |
| `~/.config/gh` | `~/.config/gh` (read-write) | `gh` CLI shares your host `gh auth login` session — no `gh auth login` needed in-container |

SSH keys are copied (not used in place) because OpenSSH refuses keys that aren't
`0600`, and a read-only bind mount can't be `chmod`'d. AWS/Pulumi/`gh` config don't
have that restriction, so they're mounted read-write and used straight from the
mount — no copy step in `post-create.sh`. `initializeCommand` pre-creates any
missing host paths so the mounts never fail on a fresh machine.

**No Dockerfile needed for these.** `aws-cli`, `github-cli`, and `pulumi` are all
installed via devcontainer **features** (cached, parallelized, work under any base
image/user) — a custom `Dockerfile` would only be worth adding if a project needs a
pinned tool version the feature can't express, or a runtime (Go/Python/Node version,
etc.) that has no feature at all.

## Per-project setup

1. Copy this `.devcontainer/` and the root `.pre-commit-config.yaml` into your repo.
2. The git remote defaults to `git@github.com:mattfinnell/<repo-folder-name>.git`
   — edit `GITHUB_USER` / logic in `post-create.sh` if that's not right.
3. Add your language runtime via a feature or a `Dockerfile`, plus the matching
   formatter extension/`[language]` settings (see the `fullstack` / `sage`
   templates for examples).
