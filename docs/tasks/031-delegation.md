- [x] ~~Pain: Every session starts from square one, because plans and decisions aren't recorded where the next session finds them. Second, I can't delegate work to Claude without watching every step, and I fear drift.~~

Closed: 2026-12-02

The rules for working with Claude live in the Delegation section of `docs/WORKFLOW.md`, which every session loads.

- Settings changed, against chezmoi's 2026-11-30 version: `pnpm add` removed from `allow`, `start` and `claude mcp` moved to `ask`, the `curl` auto mode `allow` rule removed.
- The global `CLAUDE.md` got a `curl` rule: save to a file, show the first lines and the line count in the same command.
- Backups of the day: `~/.claude/settings.json.v2.bak` to `v6.bak`.
- Learned: project settings can't grant auto mode rules. Edit `ask` rules don't catch `cp`. An auto mode `allow` overrides the built-in soft blocks.
- Later, only if a review shows drift: a process-check agent.
