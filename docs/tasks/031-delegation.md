- [ ] Pain: Every session starts from square one, because plans and decisions aren't recorded where the next session finds them. Second, I can't delegate work to Claude without watching every step, and I fear drift.

- Goal: first, every session picks up where the last one stopped. Second, finish the steps needed to delegate. Everything else stays parked until then.
- Continuity: at each check-in and before a session ends, Claude updates the Steps below, so they always show what is done and what is next.
- The user's wishes for this live in `inbox.local.md`, git-ignored. No session loads it, so read it before working on this task.
- No over-engineering. A hook, gate or agent is added only when a review shows a written rule failing. Trust and machinery grow together, slowly.
- Every agent Claude starts reports its status at each milestone, through SendMessage to "main". Its brief says so from the start.
- Claude can't edit settings files, so the user applies every settings change. Claude proposes one change at a time, with line numbers. Whatever the user has to paste goes on the clipboard first.

## Steps

0. Done: trust split. Claude asks first for critical things, gives a one-line heads-up before acting otherwise, and reports with commit subjects. Recorded in `inbox.local.md`.
1. Done: `"Read(//**/.claude/settings*.json)"` is in `permissions.allow`.
2. Done: the write block. `"Edit(//**/.claude/settings*.json)"` is in `permissions.deny`. Tested 2026-12-02: edits to the global and the project settings were both denied.
3. Done: the user removed `Edit(~/.claude/settings.json)` from `permissions.ask`.
4. Done: push gate. `"Bash(git push*)"` and `"Bash(git * push*)"` are in `permissions.ask`. Release has too many forms for rules, so a `soft_deny` covers it. Claude never pushes or releases unless the user asks.
5. Done, except the critique: auto mode in `~/.claude/settings.json`.
    - Cut "push --follow-tags" from the git line in `autoMode.allow`.
    - Add a `hard_deny` against editing settings files through the shell.
    - Allow rebase in this project only, as a prose rule naming the folder.
    - Open: run `claude auto-mode critique`. It runs the `claude` CLI, so Claude asks first.
6. Open: rewrite `docs/WORKFLOW.md` for delegation, from `inbox.local.md`.
7. Later, only if reviews show drift: a process-check agent with a token budget. Also later, only if the `CLAUDE.md` pointer gets missed: a SessionStart hook.
8. Open: a daily review reminder through the tickler.

## Facts

- Project settings can deny, but can't grant. Auto mode reads `autoMode` only from `~/.claude/settings.json`.
- Before adding or changing an `autoMode` rule, read the built-in rules with `claude auto-mode defaults`. They hold 16 allow exceptions, 72 soft blocks and 1 hard block. A custom rule that repeats or collides with a built-in causes trouble.
- `autoMode` lists must keep `"$defaults"`, or the built-in rules for that list are dropped.
- `Edit` rules cover every file-changing tool, `Write` included. `Write(...)` rules match nothing.

## Settings log

Every change to `~/.claude/settings.json`, so nothing removed is lost.

- 2026-12-02: added `"Edit(//**/.claude/settings*.json)"` to `permissions.deny`.
- 2026-12-02: removed `"Edit(~/.claude/settings.json)"` from `permissions.ask`.
- 2026-12-02: added `"Read(//**/.claude/settings*.json)"` to `permissions.allow`.
- 2026-12-02: backed up the settings as `~/.claude/settings.json.v2.bak` before the next change.
- 2026-12-02: added `"Bash(git push*)"` and `"Bash(git * push*)"` to `permissions.ask`.
- 2026-12-02: cut "and push --follow-tags" from the git line in `autoMode.allow`.
- 2026-12-02: added to `autoMode.allow`: rebasing local, unpushed branches in this project only.
- 2026-12-02: added to `autoMode.soft_deny`: pushing or releasing in any form, unless the user's message asks for it.
- 2026-12-02: added `autoMode.hard_deny` with `"$defaults"` and a rule against editing settings files by any means.
- 2026-12-02: backed up the settings as `~/.claude/settings.json.v3.bak`.
- 2026-12-02: removed `"Bash(start:*)"`, `"Bash(pnpm add:*)"` and `"Bash(claude mcp *)"` from `permissions.allow`, so the auto mode classifier judges them.
- 2026-12-02: backed up the settings as `~/.claude/settings.json.v4.bak`.
- 2026-12-02: auto mode cleanup. `allow` lost git add, gh read-only and rebase, and curl was rewritten. `soft_deny` lost rm and push, and rclone and taskkill were rewritten in prose. The BOM is gone.
- 2026-12-02: backed up the settings as `~/.claude/settings.json.v5.bak`.
