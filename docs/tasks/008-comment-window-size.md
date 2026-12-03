Pain: The comment window is too small. I can't read or write a long comment in it.

- Plan: the comment box is min(560px, 90vw) wide, and its textarea starts 120px tall with the resize handle kept.
- Requirement: the comment box always stays inside the viewport.
- No auto-growth for now. Smart ways to grow exist, but they cost time.
- Not tested. The check waits on the browser test item in the Inbox.
- Status, 2026-12-03: its browser test is on branch `worktree-agent-a45166353b410cb28`, where it passes. See `docs/handoff.md`.
