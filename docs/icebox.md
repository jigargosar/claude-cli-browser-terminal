# Icebox

- Parked 2026-12-11: Collect all the important reply rules. Claude collected them without the user's choice. Next: the user marks the important ones.
    - Collection, with all 15 session rules: `docs/icebox-task-references/reply-rules.md`.
- Parked 2026-12-11: Recover the reply format: no paragraphs, short sentences, numbered bullets.
- Parked 2026-12-11: Figure out next tasks. Candidates, in Claude's recommended order:
    1. Current task as a sticky header at the top of the reply pane, 30m. The user approved it.
    2. Shared current task banner across sessions, 20m.
    3. Key chords library research, 15m.
- Problem: a link to a file outside the project, with short link text, was invisible or useless to the user. Seen 2026-12-11 15:15 and 15:19, linking the temp rules file.
    - Unverified: whether the reply page can open a file outside the project at all. Showing the full path made it visible at 15:28.
- Problem: "show verbatim" was answered with code blocks, which show raw markdown, not the reply as the user saw it. Also the banner was first left out.
- Parked, disabled in the code: Hypothesis: a transparent, click-through overlay with the session name, shown when the tab becomes visible, tells the user which session they're in.
  - Model: the user's desktop switch overlay. A large translucent label over the screen, such as the desktop number, that fades on its own.
  - Why: so no reply goes to the wrong session.
  - Manual test, in daily use: right after a tab switch, the user can name the session without looking anywhere else.
  - Steps, about 15m each:
    1. Done: Mock: the overlay in the page code, with a fixed mock name. No separate mock file. When the tab becomes visible, a large translucent, click-through label appears and fades.
    2. Try the mock: switch tabs, and tune size and fade.
    3. Done: Real name: replace the mock with the session's name from the transcript, the `/rename` name or else the automatic title.
  - Notes go below this line.
  - A desktop switch also makes the tab visible, so the desktop overlay and ours showed together. The user disabled the desktop one for now.
  - Next data: the project folder, shown with the name. The page doesn't get it today. Route: the server sends it, then a ccw restart, about 3 seconds. Unverified alternative: the transcript path in the server's status message.
  - Once the overlay is built, this task moves to the icebox with the status "Testing the hypothesis". It comes back when the manual test passes or fails.
  - Status: the overlay shows the session name on a switch from another ccw session, but looks too poor to use. Improve it, then enable it and test the hypothesis.
- Critical, easy-to-miss parts of a reply stand out at once, so the eye can't pass over them. Example: "from memory" or "unverified" went unnoticed before a recommendation.
    - Related: the CAPS warnings in red entry below.
- The current task banner's time is taken only when a prompt is sent, so Claude's work time in a long turn never shows. Count it too.
    - Unverified idea: a `PostToolUse` hook adds the updated current task mid-turn, or a `Stop` hook logs the time a reply ends.
- Problem: the current task banner shows twice in one turn on the reply page.
    - Seen 2026-12-11 13:40: "19m left" above "Closed and committed, not pushed", then again above "Today nothing on the page names the session".
    - Trigger, from Claude's own replies today: a turn that starts a task and also runs tools. The task start rule puts the current task in the text before the first tool call, and the opening rule puts it again in the final text. Seen at 11:41, 12:18 and 13:40. Turns without text before a tool call showed it once.
    - Possible fix: one current task banner per turn, in its first text only. Not checked: how the reply page joins a turn's texts.
- Every session in the same project gets the same current task banner, which is too obtrusive. Figure out a solution.
    - The current task banner comes from the UserPromptSubmit hook `.claude/hooks/task-banner.local.mjs`, registered in `.claude/settings.local.json`. It runs in every Claude session in this repo.
- Communication gap: replies mixed today's behavior with proposals, used short names across two tasks, and buried the decision.
    - Turns and the user's replies: `docs/icebox-task-references/communication-gap.md`.
- Parked: Split no comment loss into small tasks. The two parts below are drafted, their discussion is pending.
    - Today's comment flow: `docs/icebox-task-references/comment-flow.md`.
- No comment loss 1 of 2, 20m: live test. Does the `<!-- ccw:ID -->` marker reach the UserPromptSubmit hook's `prompt` intact, queued sends included?
- No comment loss 2 of 2, 30m: sent comments stay on the page until their receipt arrives. Unreceived ones can be sent again.
    - Design for 1 and 2: `docs/icebox-task-references/comment-delivery.md`, section "hooks instead of transcript matching".
- Misfire prevention, after no comment loss 2, 20m to find how to detect an open dialog: comments sent to the terminal misfire while a Claude Code dialog is open.
    - Potential fix: parse the terminal output, and warn when our assumptions are wrong.
    - Idea: Send is disabled unless a status line in the terminal shows it is safe. The green waiting light covers only blocking dialogs.
- Code blocks in the reply pane are hard to read, because of poor CSS.
    - Fix: placement and icons of code block
    - Fix: Poor syntax hilighting.
- Navigate the reply page's sections easily by keyboard. First identify which sections to cover.
    - Key chords: pick a library. Unchecked candidates: tinykeys, Mousetrap, hotkeys-js.
    - Done 2026-12-11: P in the reply pane cycles the pane divider. Its entry moved to Done in `docs/workbox.md`.
- The file peek (`web/refs.js`) is very hard to read for markdown documents. Figure out what might help.
    - The user: improve the peek's rendering in general. It is absolutely unreadable.
- File peek: its header path is navigable, and any file or folder can be opened from it.
- Manual testing in two worktrees at once. The build-watch port 7689 is fixed, so only one `pnpm watch` runs.
    - A worktree's `pnpm ccw` passes the start check on another folder's watch, then serves its own unbuilt `dist/`.
    - Task: the worktree adds a port override or picks a new port, and the merge handles it. Recommended name:
      `CC_WEB_BUILD_WATCH_PORT`.
- On a rewind in Claude Code, does the transcript get a message? If so, jump the reply pane to that point.
- Declutter the top bar of the reply pane.
- QNB: We mistakenly have conversation in wrong session, we need something that on tab switch makes it clear where we
  are. at start of tab-switch and later for glancing.
    - Cleaning and designing reply header may help.

- Link URLs and folders in replies.
    - URLs: `REPLY_PROMPT` gets a rule for them. Anchor text is drawn from the sentence, never a bare URL.
    - `web/markdown.js` already renders `http(s)` links as links that open in a new tab.
    - Folders: the server resolves only files, so a folder never becomes a link.
        - Drop the `isFile` check in `resolveRef` in `server.mjs`.
        - The `/refs/file` handler reads the target with `readFile`, which fails on a folder.
        - Check how the `/refs/open` handler and launch-editor handle a folder.
        - The short-name fallback in `resolveRef` matches against `projectFiles`, which lists only files.
    - Then update the folder line in the `REPLY_PROMPT` draft.
- Bug: after `/cd` in Claude Code, reply links with relative paths open files in the folder ccw started in.
    - `resolveRef` in `server.mjs` resolves against `ROOT`, which is `process.cwd()` at server start.
    - Possible fix: follow Claude's current folder. Every hook payload has a `cwd` field, and Claude Code has a
      `CwdChanged` hook. Unchecked: whether `/cd` fires `CwdChanged`.
- Color comments in the reply pane to show their state.
- Comment traversal: a next control jumps from one comment to the next across the page.
- Comment list: the bottom of the page links to every comment.
- The comment box size fix was lost in a revert. Redo it.
- Kitchen-sink mod log, in a worktree: a mod logs every event, with full information, to a file. Why: figure out what is available, and how it compares to the transcript file.
    - References: `docs/reference/mods-*.md`, and the newer mods and hooks pages in `docs/vendor-library-documentation/claude-code-docs-2026-11-10/pages/`.
- Parked: Detect the current mode, and whether the input box is visible. Waits on the kitchen-sink mod log above.
    - Found: the terminal's last lines show the `❯` prompt and the mode line, such as "⏵⏵ auto mode on (shift+tab to cycle)". Hook input has `permission_mode`, updated only when a hook fires.
- Privacy: transcript excerpts and results kept in the project are committed and pushed with it.
    - Example: the transcript evidence in `docs/icebox-task-references/comment-delivery.md`.
- Show Claude's CAPS warnings, such as an ask before an irreversible change, in red in the reply pane.
    - Today red marks only links to files outside the project, in the `.file-ref.outside` rule in `web/reader.css`.
- An output style that makes Claude's replies understood the first time.
    - Why: unclear replies make the user repeat the same correction again and again. That delays everything, and it is the most severe problem.
- Rules in effect: when this task starts, copy every rule in effect into one list here, word for word. Then decide each rule's fate.
    - Places to copy from, and look for more: `~/.claude/CLAUDE.md`, the project `CLAUDE.md`, this file's rules, `REPLY_PROMPT` in `server.mjs`, the Concise output style, the tickler's guidance in its `register.js`, the `:about` entries in `package.json`, rule-like code comments, skills, hooks and settings files.
- Server restart that keeps the work: today a `server.mjs` change needs a manual restart, which ends the claude session.
    - Wanted: tell the user, restart, and open a tab again for the sessions that were alive. No reconnect code.
    - Unchecked idea: `node --watch server.mjs` restarts the server on a change, and claude starts with `--continue`.
- Instruction review: review the global `CLAUDE.md`, the project `CLAUDE.md`, `docs/workbox.md` and `REPLY_PROMPT` in `server.mjs` for effect. Find which rules to drop, and how to change the rest so they take effect.
    - Findings: `docs/icebox-task-references/instruction-review.md`.
- Rule clash: the drift rule in `docs/workbox.md` stops all work on drift, with no exception for parallel work that fits a free task slot.
- Delegate test work to an agent in a worktree: figure out how.
    - Related: the icebox entry on manual testing in two worktrees, where the fixed build-watch port allows one `pnpm watch`.
- We want to restrict the files that need watching in `pnpm watch`. It has nothing to do with the double reload.
    - Known: the server tells the tab to reload only when `dist/index.html` changes. Not read: what triggers a rebuild.
- Page tests: the run of 2026-12-09 at 10:44 passed 2 of 4, since the test page went away mid-run. No run has confirmed 4 of 4 since.
    - Everything about the page tests, this run included: `docs/icebox-task-references/automated-page-tests.md`.
- Conflict: instructions pull apart, and Claude picks a side unseen. Idea: a skill that shows what drove a reply. Context: `docs/icebox-task-references/conflict.md`.
- Indented wrap when viewing code: a wrapped line continues at its own indent.
    - Applies to both the file peek (`web/refs.js`) and code blocks in the reply pane's markdown.

- Delegate: make the rabbit-hole rule fire: a hook counts turns and minutes since the last commit, and escalates.
    - Design: `docs/icebox-task-references/rabbit-hole-hook.md`. Overlaps the task timer in the workbox.
    - Builder tries to break it: replay the 2026-12-08 reply-rewrite loop, count false alarms on a long code task.
