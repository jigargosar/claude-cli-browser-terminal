# Handoff

Written at the end of a session for the next one.
Each session rewrites it when it ends.
Last written: 2026-12-03, about 14:30, by the session in `docs/journals/2026-12-03/1020-delegation-weeding-d444a0fb.md`.

## Where things are

- `main` holds only docs, workflow and tracking changes from today, plus the comment window size CSS from #008.
- Restarting the server on `main` changes nothing.
- 70 or more commits on `main` wait for the user to push.
- All of today's feature code waits on one integration branch, `worktree-agent-a45166353b410cb28`.
- Its worktree is `.claude/worktrees/agent-a45166353b410cb28`.
- It holds nine agent branches in a straight line on top of `main` as it was at about 14:05, with no merge commits.
- `pnpm test:browser` passes 28 of 28 there.

## What the integration branch holds

- #004 comment send safety, which also covers #011 older pages comments.
- #028 pane traversal: focus moves to the reply after a send, and the divider works from the keyboard.
- #032 project indicator: a bar with the project name and color, the tab title and the favicon. It changes `server.mjs`.
- #033 picking gaps: F on a commented sentence, double click on a link, picking the user's message at the top.
- #034 jump to reply start: Alt+J and a turn-bar button.
- #035 app info: a version label that opens a panel with the Unreleased notes and the README key table. It also moves the release build after the version bump.
- Browser tests in `test-browser/`, run by `pnpm test:browser`, with a shared harness that fakes the server's socket.
- `docs/reference/reply-pane-lag.md`: why the reply pane lags the terminal.
- `docs/reference/code-map.md`: files, data flow, focus as state machines, keys by layer, risky spots.

## Next steps, in order

1. The user runs ccw from the integration worktree: `pnpm exec vite build && node server.mjs` in that folder.
2. Don't use `pnpm ccw` or `pnpm watch` there, since their lock port is shared with the main checkout.
3. The user does the manual checks below.
4. Fixes from those checks happen on the integration branch, never on `main`.
5. Change #034 to jump to the start of the final answer, the last stretch of text after the last tool call, not the first text of the turn.
6. Once the user approves, bring the integration branch into `main` by rebase, add the changelog lines below under Unreleased, and propose a release.
7. Ask the user before deleting the 10 agent worktrees and branches under `.claude/worktrees/`.

## Manual checks left

1. #004 with real claude: comment, answer "No" on a permission dialog, and check the comments remain.
    - Passed 2026-12-03. The "from older turns" label and the pill were not checked.
2. #004: press Send with a dialog open, and check the comments stay dashed.
    - Passed 2026-12-03. The Send also approved the dialog, now an Inbox bug.
3. #004: a real sent message fades its comments.
4. #028: after a send, check whether Esc still reaches claude to interrupt it. The agent expects it doesn't until Alt+` moves focus back.
5. #028: a dictation tool that sends text and Enter in one chunk moves focus to the reply.
6. #033: a double click on a link opens the real editor at that line.
7. #032: two real projects get different colors, after a server restart.
8. #035: `pnpm watch` rebuilds when `CHANGELOG.md` or `README.md` change.
9. #035: the next `pnpm release` puts the new version in the tarball's page.
10. Visual: the project bar, the version label in the narrow layout, the jump icon, the divider's focus look.

## Open decisions and doubts

- #034: the user wants vim-like keys to traverse the parts of a reply. The design is open.
- #004: the unsent-comments pill pushes the other turn-bar items sideways, against "nothing shifts". The "new" badge already does the same.
- #032: two projects can get similar colors, and there is no override.
- #032: a worktree session shows the worktree folder name, not the project name.
- #035: the version label may overlap the reply text below 1000 px wide.
- #035: installed copies show an empty Unreleased section, so only the version number tells copies apart.
- #033: "points that start with a link don't select the line" could not be reproduced.
- Reply pane lag: proposed fixes are a "Claude is writing" status from the request start, and one extra read after each read in `follow-jsonl.mjs`. Not built.
- For UI work, an agent now presents a mockup first, per `docs/corrections-log.md`.

## Changelog lines, collected from the agents' reports

- Changed: Comments survive a new turn and work on every page. Send sends them all as one message, marks them as on their way, and fades them once Claude receives them.
- Changed: Sending a prompt or your comments moves the focus to the reply.
- Added: The divider moves with the keyboard. Shift+Tab from the reply focuses it, ← → resize the panes, and Esc goes back.
- Added: Each tab shows its project name and its own color at the top of the page, in the tab title and in the favicon.
- Fixed: F on a commented sentence opens its comment. A double click on a link opens the editor without selecting a word or showing the pills. Your message at the top of the reply can be picked by click and F.
- Added: Alt+J, or the button in the turn bar, jumps to the start of the latest reply.
- Added: A small version label at the bottom left of the reply opens a panel with the unreleased changes and the keyboard shortcuts.
- Added: `pnpm test:browser` checks the page in headless Chrome.

## Other places

- `docs/qol-list.md`: every quality-of-life annoyance in one order, each with today and done when.
- `docs/corrections-log.md`: corrections and workflow changes, loaded at every session start.
- `docs/journals/`: one public journal per session, written every 20 minutes.
- `docs/fvp-list.md`: the Task List and the Inbox.
