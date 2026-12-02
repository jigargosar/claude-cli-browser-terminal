- [ ] Pain: Every session starts from square one, because plans and decisions aren't recorded where the next session finds them. Second, I can't delegate work to Claude without watching every step, and I fear drift.

- Goal: first, every session picks up where the last one stopped. Second, finish the steps needed to delegate. Everything else stays parked until then.
- Continuity: at each check-in and before a session ends, Claude updates the Steps below, so they always show what is done and what is next.
- The user's wishes for this live in `inbox.local.md`, git-ignored. No session loads it, so read it before working on this task.
- No over-engineering. A hook, gate or agent is added only when a review shows a written rule failing. Trust and machinery grow together, slowly.
- Claude can't edit settings files, so the user applies every settings change. Claude proposes one change at a time, with line numbers. Whatever the user has to paste goes on the clipboard first.

## Steps

0. Done: trust split. Claude asks first for critical things, gives a one-line heads-up before acting otherwise, and reports with commit subjects. Recorded in `inbox.local.md`.
1. Done: `"Read(//**/.claude/settings*.json)"` is in `permissions.allow`.
2. Done: the write block. `"Edit(//**/.claude/settings*.json)"` is in `permissions.deny`. Tested 2026-12-02: edits to the global and the project settings were both denied.
3. Done: the user removed `Edit(~/.claude/settings.json)` from `permissions.ask`.
4. Open: push and release gate. Add `"Bash(git push*)"` and `"Bash(pnpm release*)"` to `permissions.ask`. Claude never pushes or releases unless the user asks.
5. Open: auto mode in `~/.claude/settings.json`.
    - Cut "push --follow-tags" from the git line in `autoMode.allow`.
    - Add a `hard_deny` against editing settings files through the shell.
    - Allow rebase in this project only, as a prose rule naming the folder.
    - Run `claude auto-mode critique`.
6. Open: rewrite `docs/WORKFLOW.md` for delegation, from `inbox.local.md`.
7. Later, only if reviews show drift: a process-check agent with a token budget. Also later, only if the `CLAUDE.md` pointer gets missed: a SessionStart hook.
8. Open: a daily review reminder through the tickler.

## Facts

- Project settings can deny, but can't grant. Auto mode reads `autoMode` only from `~/.claude/settings.json`.
- `autoMode` lists must keep `"$defaults"`, or the built-in rules for that list are dropped.
- `Edit` rules cover every file-changing tool, `Write` included. `Write(...)` rules match nothing.

## Settings log

Every change to `~/.claude/settings.json`, so nothing removed is lost.

- 2026-12-02: added `"Edit(//**/.claude/settings*.json)"` to `permissions.deny`.
- 2026-12-02: removed `"Edit(~/.claude/settings.json)"` from `permissions.ask`.
- 2026-12-02: added `"Read(//**/.claude/settings*.json)"` to `permissions.allow`.
