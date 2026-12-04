# Handoff

Written at the end of a session for the next one.
Each session rewrites it when it ends.
Last written: 2026-12-03, about 21:00, by the session in `docs/journals/2026-12-03/1521-dev-session-launcher-480699c2.md`.

## The one goal, agreed with the user on 2026-12-03

- Get the integration branch tested and into `main`.
- Journals, corrections and workflow edits wait until that is done, since they keep everything blocked on the user.
- Step 1: Claude runs every check marked "Claude" below, in headless Chrome with the `pnpm test:browser` setup in the integration worktree, and reports.
- Step 2: the user runs only the checks marked "User", in the integration tab.
- Step 3: fixes on the integration branch, then the rebase into `main` from Next steps.

## Start here, every session, until the manual checks are done

- Nothing here is taken on trust. Before relying on a line, the session verifies it, and says which lines it verified.
- Lines marked "Unverified" were carried over from an older handoff without a check.
- Nothing goes into `main` until every manual check below has passed.
- Every manual check runs in the integration tab, never in the tab of the session you talk to.
- The session's own tab runs main's code, which has none of the features below.
- On 2026-12-03, checks 1 to 3 ran in the wrong tab by mistake, so their results were thrown away.
- Each check Claude gives starts with "In the integration tab".
- Setup, done by the user in a new PowerShell window, one line:

```
cd C:/Users/jigar/projects/claude-cli-browser-terminal/.claude/worktrees/agent-a45166353b410cb28 && pnpm exec vite build && node server.mjs
```

- Claude copies that line to the clipboard as a single line when asked.
- The build is needed whenever the integration branch's code changed since the last build.
- Never run `pnpm ccw` or `pnpm watch` there.
- Every checkout shares the watch port 7689, so `pnpm watch` there fails while main's watch runs.
- `pnpm ccw` there would start against main's watch and serve a stale page.
- Resume at the first check below that isn't marked done.

## Where things are

- `main` holds docs, workflow and tracking changes, plus the comment window size CSS from #008, and the dev session scripts.
- Many commits on `main` wait for the user to push.
- All feature code waits on one integration branch, `worktree-agent-a45166353b410cb28`.
- Its worktree is `.claude/worktrees/agent-a45166353b410cb28`.
- Unverified: it holds nine agent branches in a straight line on top of `main` as it was at about 14:05 on 2026-12-03, with no merge commits.
- Unverified: `pnpm test:browser` passes 28 of 28 there.

## What the integration branch holds

- Unverified: this whole section comes from the agents' reports.

- #004 comment send safety, which also covers #011 older pages comments.
- #028 pane traversal: focus moves to the reply after a send, and the divider works from the keyboard.
- #032 project indicator: a bar with the project name and color, the tab title and the favicon. It changes `server.mjs`.
- #033 picking gaps: F on a commented sentence, double click on a link, picking the user's message at the top.
- #034 jump to reply start: Alt+J and a turn-bar button.
- #035 app info: a version label that opens a panel with the Unreleased notes and the README key table. It also moves the release build after the version bump.
- Browser tests in `test-browser/`, run by `pnpm test:browser`, with a shared harness that fakes the server's socket.
- `docs/reference/reply-pane-lag.md`: why the reply pane lags the terminal.
- `docs/reference/code-map.md`: files, data flow, focus as state machines, keys by layer, risky spots.

## Manual checks, all pending

- None is done on the integration branch yet.
- Sources: the old handoff list, and the Done when lines in each task file, read in full on 2026-12-03.
- #028 and #011 have no Done when lines, so their checks come from the old handoff list.
- Claude: checkable in headless Chrome with the faked socket. User: needs real Claude, a real dialog, the editor, the dictation tool, or the user's eyes.
- The split is Claude's judgment, not verified against the test harness.

### #004 comment send safety, also #011

1. User: Comment on a page, then answer "No" in a dialog: the comments stay, the Send button says "from older turns", and the turn-bar pill shows. Passed on 2026-12-04, in the integration tab. User note: "the interface is bit confusing".
2. User: With a dialog open, Send leaves the comments dashed. Skipped by the user on 2026-12-04, not run.
3. Claude: After Send, the comments get the dashed underline, then fade when the prompt appears.
4. Claude: On an older page, click, F, edit and delete work.
5. Claude: Editing a sent comment makes it unsent.
6. Claude: A message typed in the terminal leaves unsent comments on the page. On main's build, it removed them.

### #028 pane traversal

7. User: After a send, check whether Esc still reaches Claude to interrupt it. The agent expected it doesn't until Alt+` moves focus back.
8. User: A dictation tool that sends text and Enter in one chunk moves the focus to the reply.
9. User: The divider's focus look. Passed on 2026-12-04, confirmed in the integration tab.
21. User: With the divider focused, ← → resize the panes, and Esc returns the focus to the reply. Added on 2026-12-04, since check 9 covered only the focus. Passed on 2026-12-04, in the integration tab.

### #032 project indicator

10. Claude: Each tab shows its project name and its own color at the top of the page, and in the tab title.
11. User: Two real projects get different colors, after a server restart. Not run, on 2026-12-04. Only the integration build has the color code, so a second color needs that build running in a second folder. The user lets #032 be as it is: "it might help sometime, it might not, but I wanted something else."

### #033 picking gaps

12. Claude: F on a commented sentence opens the existing comment, as a click does.
13. User: A double click on a link opens the real editor at the line, and no pills show. Passed on 2026-12-04, in the integration tab. A double click on `server.mjs:10` opened the real editor at the line, and no pills showed. The user's words: "no it passed on double it opened in browser!" An earlier report read it as a fail, which the integration session corrected. Mouse selection still shows pills as usual. Side note: the editor sometimes doesn't get focus, so it's hard to tell what happened.
14. Claude: Click and F work on the previous message at the top, and on points that start with a link.

### #034 jump to reply start

15. Claude: One key, Alt+J, and one button jump to the start of the latest reply.
16. User: The jump icon's look. Passed on 2026-12-04, confirmed in the integration tab.

### #035 app info

17. Claude: The page shows its version, the Unreleased part of the changelog and the shortcut list.
18. User: The version label in the narrow layout. Failed on 2026-12-04, in the integration tab. At normal width the label stays clear. Below 1000 px the panes stack, and reply text overlaps the label. The failure is only the overlap, since the label still shows. The user says to note it, nothing urgent to fix.
19. Blocked: `pnpm watch` rebuilds when `CHANGELOG.md` or `README.md` change. It needs main's watch stopped first.
20. Blocked: the next `pnpm release` puts the new version in the tarball's page.

## Next steps, in order

1. The manual checks above, in the integration tab.
2. Fixes from those checks happen on the integration branch, never on `main`.
    - Once some checks are done, generate a list of all features on the integration branch, as the user asked.
    - The browser tests should cover the narrow layout too, as the user asked on 2026-12-04 after check 18.
3. Change #034 to jump to the start of the final answer, the last stretch of text after the last tool call, not the first text of the turn.
4. Once the user approves, bring the integration branch into `main` by rebase, add the changelog lines below under Unreleased, and propose a release.
5. Ask the user before deleting the agent worktrees (unverified: 10) and branches under `.claude/worktrees/`.

## Open decisions and doubts

- Send with a permission dialog open approves the dialog, seen on main's build. It's in the Inbox. Until it's fixed, the user avoids Send while a dialog is open.
- Manual control of comments, chosen by the user per comment, is in the Inbox. #004 sends every pending comment.
- #028, the user's position on 2026-12-04: the only genuine part is that the focus stays in the reply pane after Send from the reply pane. The move from the terminal to the reply after a prompt "should never work". The user saw it fire at an unexpected time while Claude was busy, and may need the focus in the terminal. Checks 7 and 8 test that move, so they wait. The rest of #028 gets discussed at the end of the checks.
    - Seen during check 1: answering "No" to a permission dialog in the terminal moved the focus away from the terminal, to the reply pane or elsewhere. The user gives this as the reason the move is horrible.
- #034: the user wants vim-like keys to traverse the parts of a reply. The design is open.
- #004: the unsent-comments pill pushes the other turn-bar items sideways, against "nothing shifts". The "new" badge already does the same.
- #032: two projects can get similar colors, and there is no override.
- #032: a worktree session shows the worktree folder name, not the project name.
- #035: the version label may overlap the reply text below 1000 px wide.
- #035: the user calls the bottom left the worst place for the version label. To figure out later, not urgent. Found on 2026-12-04 during check 18.
- Bug, found on 2026-12-04 in the integration tab: after a send, the page shows a dotted response for a few ms. Pressing Send twice in that window sends 2 messages. Not yet tried on main's build.
- #035: installed copies show an empty Unreleased section, so only the version number tells copies apart.
- #033: "points that start with a link don't select the line" could not be reproduced.
- Reply pane lag: proposed fixes are a "Claude is writing" status from the request start, and one extra read after each read in `follow-jsonl.mjs`. Not built.
- For UI work, an agent now presents a mockup first, per `docs/corrections-log.md`.
- The dev session launcher, `pnpm dev-session` and the Start menu link from `pnpm add-dev-session-link`, is parked. The hidden launcher shows nothing and hides its errors. Its last two fixes are untested.
- The journal job now runs every 45 minutes as a chain of one-shot jobs. `docs/WORKFLOW.md` still says 20 minutes.

## Changelog lines, collected from the agents' reports

- Unverified: taken from the agents' reports.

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
- `docs/journals/`: one public journal per session, written about every 45 minutes.
- `docs/fvp-list.md`: the Task List and the Inbox.
