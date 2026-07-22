# Universal DevContainer Template — Claude Context

## What this is

A language-agnostic, copy-into-any-repo devcontainer. It is **a template, not a
running project** — there is no application code here. The deliverable is the
`.devcontainer/` setup itself. Keep it thin and generic; per-language tooling is
layered on by the consuming repo, not added here.

## Layout

```
universal/
├── CLAUDE.md                       # ← you are here
├── .pre-commit-config.yaml         # generic starter hooks (copied to repo root)
├── .gitignore                      # generic starter ignores (copied to repo root)
└── .devcontainer/
    ├── devcontainer.json           # image, features, mounts, VS Code ext + settings
    ├── post-create.sh              # claude CLI + SSH/zsh/OMZ import + git + pre-commit
    └── README.md                   # human-facing usage + host-passthrough explainer
```

## Design rules — do not break these

- **Stay language-agnostic.** Base image is `mcr.microsoft.com/devcontainers/base:ubuntu`.
  Node is present because the Claude CLI needs npm; pnpm and TypeScript are layered on
  top of that same Node install as devcontainer features (`ghcr.io/devcontainers-extra/features/pnpm`,
  `.../typescript`) since Node/TS tooling is already a first-class citizen here. Do **not**
  bake Python/Go/etc. runtimes in — that belongs in the consuming repo's own Dockerfile/features.
- **Keep it generic, not repo-bound.** No hardcoded repo names. `post-create.sh` derives
  the git remote from the workspace folder basename (`git@github.com:$GITHUB_USER/<repo>.git`).
  `GITHUB_USER` is the one intentional constant.
- **Mounts are the whole point.** Host `~/.ssh`, `~/.zshrc`, `~/.oh-my-zsh` are bind-mounted
  **read-only** to `*-localhost` / `*-host` sidecar paths, then copied/sourced into place by
  `post-create.sh`. `~/.claude`, `~/.aws`, `~/.pulumi`, and `~/.config/gh` are mounted
  **read-write** and used straight from the mount, so the CLI/tool shares the host login —
  no copy step, since none of them need SSH's strict-perms treatment.
  `initializeCommand` pre-creates missing host paths so mounts never fail on a fresh machine.
- **SSH keys must be copied, not used in place.** OpenSSH rejects keys that aren't `0600`,
  and a read-only bind mount can't be `chmod`'d. The copy + `chmod` in `post-create.sh` is
  what makes `git push origin git@github.com:…` work — don't "simplify" it back to a direct mount.
- **`post-create.sh` is idempotent.** Every step guards against re-runs (grep-before-append,
  `remote set-url` vs `add`, empty-mount `-n` tests). Preserve that when editing.

## Feature checklist (what every change must keep working)

indent-rainbow · better-comments · errorlens · Claude extension + CLI · GitHub CLI (`gh`) ·
AWS CLI (`aws`) · Pulumi CLI (`pulumi`) · pnpm · TypeScript (`tsc`) · format-on-save ·
organize-imports-on-save · git pre-commit hook · host zsh/oh-my-zsh/ssh/aws/pulumi/gh-config passthrough.

## Notes

- `source.organizeImports` uses the modern `"explicit"` string form, not the legacy `true`.
- Format-on-save / organize-imports only act once the consuming repo adds a formatter
  extension + `[language]` settings block. See the `fullstack` and `sage` templates for examples.
- Sibling templates for reference: `../backend`, `../frontend`, `../fullstack`,
  `../django-backend`; richer real-world devcontainers live in `~/sage` and `~/clazzziks`.
