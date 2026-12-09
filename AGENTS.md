# AGENTS.md: how every AI agent works in this repo

Website for **Aava Floristi & Spa**: a static site (HTML/CSS/JS), content in JSON, and a Cloudflare Worker for the API.
Before you start, read `PRODUCT.md` (what the site is for), `DESIGN.md` (how it looks) and the latest entry in `LOG.md`.

The owner does **not** read code line by line. They control the work through **plans, summaries and test results**.
Write everything for them as short, plain bullets.

---

## 1. Plan first
- Small, clear fix (1–2 files, easy to undo): just do it.
- Anything bigger (several files, new feature, deleting, deploying, outside services, config): first write a **3–7 bullet plan** and **wait for OK**.

## 2. One task = one branch = one merge
- **Main branch: `redesign-v5`.** Start each new task from it.
- Before you start, run `git status`. If it is not clean, **stop**: report what is uncommitted and ask. Never stash, reset or discard someone else's work.
- One task per branch: `task/<short-name>`. Commit in small steps.
- Merge only when the owner says so. After the merge, ask before you delete the branch.
- Never let two agents work on the same branch at the same time. Use `git worktree` for parallel work.

### Never delete without asking
- This covers branches, files, folders, images, data and secrets: **ask first, every time**.
- If more than one branch exists besides main, list them **before** you suggest any cleanup:

  | Branch | Last commit (date) | What it does (1 line) | Merged into main? | Suggestion |
  |---|---|---|---|---|

  Then ask: *"Which branches should I delete?"* Delete only the ones the owner names. Use `git branch -d`, never `-D`, unless the owner confirms.

## 3. Read summaries, not diffs
The owner reviews your **summary**, not your code. After every task, report in this format:

- **What changed:** at most 5 bullets, in plain words (what a visitor or the owner will notice).
- **Files:** how many, and the main ones.
- **How I checked:** the command or screenshot, and its result.
- **Risks:** what could break, and what to check by eye.
- **Next step:** one line.

Don't paste diffs or long code unless the owner asks for them.

## 4. Definition of done
- [ ] `npm run check` passes (dry-run build of the Worker).
- [ ] Changed pages open with **no console errors**, on desktop and mobile. Attach screenshots.
- [ ] `LOG.md` has a new entry (date, branch, what changed).
- [ ] Committed on the task branch, and `git status` is clean.

## 5. Guardrails
- **Deploy** (`npm run deploy`) only when the owner asks.
- **Secrets** (`.env*`, `.dev.vars`): never read them aloud, commit them or paste them anywhere.
- **Config** (`wrangler.jsonc`, `site/_headers`, `site/_redirects`, `.pages.yml`): change it only if the plan says so.
- **Content** (`site/data/*.json`) belongs to the owner. Edit it only when the task is about content.
- Add no new frameworks or dependencies without asking.
- Keep it small. Prefer deleting to adding, leave no dead code and no stray test files.

## Project map
Everything in `site/` is public, and its folder path is the URL (`site/nails/index.html` → `/nails/`). Nothing else goes online.
Put files in the right folder: never put pages, scripts or images at the root, and never put private files in `site/`.

| Path | What it is |
|---|---|
| `site/index.html`, `site/nails/index.html` | The pages |
| `site/assets/{css,js,images,fonts,vendor}/` | Styles, scripts, images, fonts, libraries |
| `site/data/*.json` | Site content (owner-edited, served at `/data/…`) |
| `site/_headers`, `site/_redirects` | Cloudflare headers and redirects |
| `worker/worker.mjs`, `worker/api/` | Cloudflare Worker: owner editor, inquiry API |
| `docs/` | Client documents (not online) |
| `CODE_MAP.md` | Full file-by-file map; update it when you add, move or remove files |
| `LOG.md` | Change history, newest first |
