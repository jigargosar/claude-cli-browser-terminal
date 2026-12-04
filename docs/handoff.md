# Handoff

Written at the end of a session for the next one.
Each session rewrites it when it ends.
Last written: 2026-12-04, about 06:55, by the session named "manual-test driver", session ID `83c9d740-bbfa-442d-92ad-32fec9d7223d`.
That session wrote no journal file.

## The one goal, agreed with the user on 2026-12-03

- Get the integration branch tested and into `main`.
- Journals, corrections and workflow edits wait until that is done, since they keep everything blocked on the user.
- Step 1: the user runs the checks marked "User", in the integration tab. Done on 2026-12-04, results below.
- Step 2: Claude runs every check marked "Claude" below, in a visible Chrome, with the user watching. Next.
- Step 3: fixes on the integration branch, then the rebase into `main` from Next steps.

## Start here, every session, until the manual checks are done

- Nothing here is taken on trust. Before relying on a line, the session verifies it, and says which lines it verified.
- Lines marked "Unverified" were carried over from an older handoff without a check.
- Nothing goes into `main` until every manual check below has passed, or the user has decided on it.
- Every manual check runs in the integration tab, never in the tab of the session you talk to.
- The session's own tab runs main's code, which has none of the features below.
- On 2026-12-03, checks 1 to 3 ran in the wrong tab by mistake, so their results were thrown away.
- Setup, done by the user in a new PowerShell window, one line:

```
cd C:/Users/jigar/projects/claude-cli-browser-terminal/.claude/worktrees/agent-a45166353b410cb28 && pnpm exec vite build && node server.mjs
```

- Claude copies that line to the clipboard as a single line when asked.
- The user runs the setup line again after any change to the integration branch's server or page.
- Never run `pnpm ccw` or `pnpm watch` there.
- Every checkout shares the watch port 7689, so `pnpm watch` there fails while main's watch runs.
- `pnpm ccw` there would start against main's watch and serve a stale page.
- Resume at the first check below that has no result.

## How the checks ran on 2026-12-04

- The user checks were run by the Claude session inside the integration tab, named "integreated-features-session" by the user.
- That session gave the user one check at a time, set up what each check needed, and sent each result to the driver session by SendMessage.
- The driver session recorded each result here, with what happened and the user's words.
- The user prefers this over taking checks from the driver session.
- The user's standing confirmation: every check run through the integration tab's session runs in the integration tab.
- The user wants each check to state the feature it tests.
- The user wants only the checks sent to the integration session. That session gives the user the feature description itself.
- The user says done or not done loosely, so Claude confirms each result before recording it.
- The user may disagree with a recorded result later, so each result keeps its notes.

## Watching the browser tests

- `pnpm test:browser:headed` runs the browser tests in a visible Chrome, each step slowed by 150 ms.
- It sets `HEADED=1` through cross-env, so it works in PowerShell.
- A file name and `-t` with part of a test name run one test, such as `pnpm test:browser:headed pane-traversal -t divider`.
- Vitest lists the file's other tests as skipped. They don't run.
- The test closes its page as soon as it ends.
- Added on 2026-12-04 in the integration branch commit "WIP Browser tests: HEADED=1 shows Chrome and slows each step".

## Where things are

- Verified on 2026-12-04: `main` is clean and 51 commits ahead of `origin/main`, unpushed.
- All feature code waits on one integration branch, `worktree-agent-a45166353b410cb28`.
- Verified on 2026-12-04: its worktree is `.claude/worktrees/agent-a45166353b410cb28`, clean.
- Two untracked files, `test-file.md` and `test-file-2.md`, were in that worktree at the session start and gone by its end. Who removed them is unknown.
- Verified on 2026-12-04: there are 10 agent worktrees under `.claude/worktrees/`, each with its own branch.
- Unverified: the integration branch holds nine agent branches in a straight line on top of `main` as it was at about 14:05 on 2026-12-03, with no merge commits.
- Unverified: `pnpm test:browser` passes 28 of 28 there.
- Verified on 2026-12-04: the divider test in `test-browser/pane-traversal.test.mjs` passes headless.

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

## Manual checks

- User checks, 2026-12-04: 1, 9, 13, 16 and 21 passed. 18 failed on the overlap only. 7 and 8 wait for the #028 discussion. 2 was skipped. 11 was not run.
- Claude checks: none run yet.
- Sources: the old handoff list, and the Done when lines in each task file, read in full on 2026-12-03.
- #028 and #011 have no Done when lines, so their checks come from the old handoff list.
- Claude: checkable in a browser with the faked socket. User: needs real Claude, a real dialog, the editor, the dictation tool, or the user's eyes.
- The split is Claude's judgment, not verified against the test harness.

### #004 comment send safety, also #011

1. User: Comment on a page, then answer "No" in a dialog: the comments stay, the Send button says "from older turns", and the turn-bar pill shows. Passed on 2026-12-04, in the integration tab. User note: "the interface is bit confusing".
2. User: With a dialog open, Send leaves the comments dashed. Skipped by the user on 2026-12-04, not run.
3. Claude: After Send, the comments get the dashed underline, then fade when the prompt appears.
4. Claude: On an older page, click, F, edit and delete work.
5. Claude: Editing a sent comment makes it unsent.
6. Claude: A message typed in the terminal leaves unsent comments on the page. On main's build, it removed them.

### #028 pane traversal

7. User: After a send, check whether Esc still reaches Claude to interrupt it. The agent expected it doesn't until Alt+` moves focus back. Waits for the #028 discussion.
8. User: A dictation tool that sends text and Enter in one chunk moves the focus to the reply. Waits for the #028 discussion.
9. User: The divider's focus look. Passed on 2026-12-04, confirmed in the integration tab.
21. User: With the divider focused, ← → resize the panes, and Esc returns the focus to the reply. Added on 2026-12-04, since check 9 covered only the focus. Passed on 2026-12-04, in the integration tab.

- A browser test already covers the divider keys: Shift+Tab from the reply focuses the divider, a held → moves the split from 50 to 54 and saves once released, ← moves it to 52, Esc returns to the reply, and a click on the divider leaves the focus where it was.

### #032 project indicator

10. Claude: Each tab shows its project name and its own color at the top of the page, and in the tab title.
11. User: Two real projects get different colors, after a server restart. Not run, on 2026-12-04. Only the integration build has the color code, so a second color needs that build running in a second folder. The user lets #032 be as it is: "it might help sometime, it might not, but I wanted something else."

### #033 picking gaps

12. Claude: F on a commented sentence opens the existing comment, as a click does.
13. User: A double click on a link opens the real editor at the line, and no pills show. Passed on 2026-12-04, in the integration tab. A double click on `server.mjs:10` opened the real editor at the line, and no pills showed. The user's words: "no it passed on double it opened in browser!" An earlier report read it as a fail, which the integration session corrected. Mouse selection still shows pills as usual. Side note: the editor sometimes doesn't get focus, so it's hard to tell what happened.
    - Doubt: the user's words say "browser", and the check expects the real editor.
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

0. First, before any other step: earlier rewrites of this file lost content, which can be recovered from its git history. Read every version of `docs/handoff.md` in git history, then decide with the user what to keep and what to drop. The user gave permission on 2026-12-04 to read the handoff's git history for this step.
1. Claude runs its checks in a visible Chrome with `pnpm test:browser:headed`, the user watching, least effort first: 10, 17, 15, 12, 14, 3, 5, 6, 4.
2. The #028 discussion with the user, which decides checks 7 and 8.
3. Generate a list of all features on the integration branch, as the user asked.
4. Fixes on the integration branch, never on `main`.
    - The double-send bug under Open decisions.
    - The browser tests should cover the narrow layout too, as the user asked after check 18.
    - Change #034 to jump to the start of the final answer, the last stretch of text after the last tool call, not the first text of the turn.
5. Once the user approves, bring the integration branch into `main` by rebase, add the changelog lines below under Unreleased, and propose a release.
6. Ask the user before deleting the 10 agent worktrees and branches under `.claude/worktrees/`.

## Open decisions and doubts

- Bug, found on 2026-12-04 in the integration tab: after a send, the page shows a dotted response for a few ms. Pressing Send twice in that window sends 2 messages. Not yet tried on main's build.
- #028, the user's position on 2026-12-04: the only genuine part is that the focus stays in the reply pane after Send from the reply pane. The move from the terminal to the reply after a prompt "should never work". The user saw it fire at an unexpected time while Claude was busy, and may need the focus in the terminal. Checks 7 and 8 test that move, so they wait. The rest of #028 gets discussed at the end of the checks.
    - Seen during check 1: answering "No" to a permission dialog in the terminal moved the focus away from the terminal, to the reply pane or elsewhere. The user gives this as the reason the move is horrible.
- #035: check 18 confirmed that reply text overlaps the version label below 1000 px wide.
- #035: the user calls the bottom left the worst place for the version label. To figure out later, not urgent.
- #035: installed copies show an empty Unreleased section, so only the version number tells copies apart.
- Send with a permission dialog open approves the dialog, seen on main's build. It's in the Inbox. Until it's fixed, the user avoids Send while a dialog is open.
- Manual control of comments, chosen by the user per comment, is in the Inbox. #004 sends every pending comment.
- #034: the user wants vim-like keys to traverse the parts of a reply. The design is open.
- #004: the unsent-comments pill pushes the other turn-bar items sideways, against "nothing shifts". The "new" badge already does the same.
- #032: two projects can get similar colors, and there is no override.
- #032: a worktree session shows the worktree folder name, not the project name.
- #033: "points that start with a link don't select the line" could not be reproduced.
- Reply pane lag: proposed fixes are a "Claude is writing" status from the request start, and one extra read after each read in `follow-jsonl.mjs`. Not built.
- For UI work, an agent now presents a mockup first, per `docs/corrections-log.md`.
- The dev session launcher, `pnpm dev-session` and the Start menu link from `pnpm add-dev-session-link`, is parked. The hidden launcher shows nothing and hides its errors. Its last two fixes are untested.
- The journal job now runs every 45 minutes as a chain of one-shot jobs. `docs/WORKFLOW.md` still says 20 minutes.

## Changelog lines, collected from the agents' reports

- Unverified: taken from the agents' reports.
- The #028 line about the focus moving to the reply after a prompt may change after the #028 discussion.

- Changed: Comments survive a new turn and work on every page. Send sends them all as one message, marks them as on their way, and fades them once Claude receives them.
- Changed: Sending a prompt or your comments moves the focus to the reply.
- Added: The divider moves with the keyboard. Shift+Tab from the reply focuses it, ← → resize the panes, and Esc goes back.
- Added: Each tab shows its project name and its own color at the top of the page, in the tab title and in the favicon.
- Fixed: F on a commented sentence opens its comment. A double click on a link opens the editor without selecting a word or showing the pills. Your message at the top of the reply can be picked by click and F.
- Added: Alt+J, or the button in the turn bar, jumps to the start of the latest reply.
- Added: A small version label at the bottom left of the reply opens a panel with the unreleased changes and the keyboard shortcuts.
- Added: `pnpm test:browser` checks the page in headless Chrome.
- Added: `pnpm test:browser:headed` runs the same checks in a visible Chrome, slowed down to watch.

## Other places

- `docs/qol-list.md`: every quality-of-life annoyance in one order, each with today and done when.
- `docs/corrections-log.md`: corrections and workflow changes.
- `docs/journals/`: one public journal per session, written about every 45 minutes.
- `docs/fvp-list.md`: the Task List and the Inbox.
