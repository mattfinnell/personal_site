# .devcontainer/ — Claude Context

Scoped notes for editing the devcontainer itself. For the template's overall
purpose and design rules, read `../CLAUDE.md` first.

## Files here

| File | Role | Edit with care because… |
|---|---|---|
| `devcontainer.json` | Image, features, mounts, VS Code extensions + settings | JSONC — comments are allowed, but trailing commas are not. Keep it valid. |
| `initialize.sh` | `initializeCommand` — runs on the HOST before the container is created | Pre-creates the host paths the mounts below need, so a mount never fails on a fresh machine. `set -eu` is on. |
| `post-create.sh` | `postCreateCommand` — runs once on create, from the workspace folder | Must stay idempotent (safe to re-run). `set -u` is on; `set -e` is intentionally **off** so one optional step failing doesn't abort the rest. |
| `README.md` | Human-facing usage + host-passthrough explainer | Keep in sync with behavior changes. |

## The mount → post-create contract (don't break the pairing)

Each host mount in `devcontainer.json` has a matching step in `post-create.sh`.
Change one, change the other:

| Mount target (read-only sidecar) | post-create step |
|---|---|
| `~/.ssh-localhost` | copy → `~/.ssh`, then `chmod 700` dir / `600` keys / `644` `*.pub` |
| `~/.oh-my-zsh-host` | `rm -rf ~/.oh-my-zsh` then copy over it |
| `~/.zshrc-host` | append a `source ~/.zshrc-host` line to `~/.zshrc` |
| `~/.claude` (read-write, not a sidecar) | none needed — used in place by the CLI |
| `~/.claude.json-host` | copy → `~/.claude.json`, but only when the existing one is missing/stub (< 1000 bytes) — never clobber a good login |
| `~/.aws`, `~/.pulumi`, `~/.config/gh` (read-write, not sidecars) | none needed — used in place by `aws`/`pulumi`/`gh`; unlike SSH keys these tools don't demand strict file perms, so no copy+chmod dance |

`initializeCommand` in `devcontainer.json` pre-creates the host paths so a mount
never fails on a machine missing one; `post-create.sh` then skips empty stubs via
`-n "$(ls -A …)"` tests.

## When editing

- **Adding a host passthrough?** If the tool needs strict perms (like SSH), add the
  read-only `*-localhost`/`*-host` mount plus the `initializeCommand` `mkdir`/`touch`
  and the copy/chmod step in `post-create.sh` — all three. If it doesn't (AWS/Pulumi/gh
  config), a direct read-write mount plus the `initializeCommand` `mkdir` is enough —
  no `post-create.sh` step needed.
- **Adding tooling?** Prefer a devcontainer **feature** in `devcontainer.json` over an
  `apt-get`/`pip` line in `post-create.sh`; features are cached and parallelized. Only
  reach for a `Dockerfile` when a project needs a runtime with no feature (e.g. Go,
  Python, Flutter — see `~/sage/.devcontainer/Dockerfile`) or a pinned version a
  feature's options can't express. `aws-cli`, `github-cli`, and `pulumi` are all
  features here on purpose — don't move them into a Dockerfile without a concrete need.
- **Don't** mount SSH keys straight to `~/.ssh` — OpenSSH needs `0600` and a read-only
  mount can't be `chmod`'d. The copy-then-chmod is mandatory.
- **Don't** hardcode the repo name. The git remote is derived from `basename "$PWD"`.
- After editing `devcontainer.json`, sanity-check it parses (e.g. `node -e` / a JSONC linter)
  before assuming a rebuild will succeed.
