# Icebox

- Every session in the same project gets the same task banner, which is too obtrusive. Figure out a solution.
    - The banner comes from the UserPromptSubmit hook `.claude/hooks/task-banner.local.mjs`, registered in `.claude/settings.local.json`. It runs in every Claude session in this repo.
- Communication gap: replies mixed today's behavior with proposals, used short names across two tasks, and buried the decision.
    - Turns and the user's replies: `docs/icebox-task-references/communication-gap.md`.
- Parked: Split no comment loss into small tasks. The three parts below are drafted, their discussion is pending.
    - Today's comment flow: `docs/icebox-task-references/comment-flow.md`.
- No comment loss 1 of 3, 20m: live test. Does the `<!-- ccw:ID -->` marker reach the UserPromptSubmit hook's `prompt` intact, queued sends included?
- No comment loss 2 of 3, 45m: send log and receipt. The server logs each comment send by ID, and the hook marks it received.
- No comment loss 3 of 3, 30m: sent comments stay on the page until their receipt arrives. Unreceived ones can be sent again.
    - Design for 1 to 3: `docs/icebox-task-references/comment-delivery.md`, section "hooks instead of transcript matching".
- Misfire prevention, after no comment loss 3, 20m to find how to detect an open dialog: comments sent to the terminal misfire while a Claude Code dialog is open.
    - Potential fix: parse the terminal output, and warn when our assumptions are wrong.
    - Idea: Send is disabled unless a status line in the terminal shows it is safe. The green waiting light covers only blocking dialogs.
- Code blocks in the reply pane are hard to read, because of poor CSS.
    - Fix: placement and icons of code block
    - Fix: Poor syntax hilighting.
- Navigate the reply page's sections easily by keyboard. First identify which sections to cover.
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
- Bug: a link outside the project shows mixed bold, when its text holds inline code.
    - Claude sends no bold. Its link text mixes plain words and inline code, such as a link whose text is "its fixed
      `ROOT`".
    - The `.file-ref.outside` rule in `web/reader.css` bolds the whole link.
    - The `.md code` rule in `web/reader.css` sets `font: 1em var(--sans)`. The `font` shorthand resets the weight to
      normal, so the code parts lose the bold.
    - With ccw started in another project, every link to a ccw file counts as outside, so the bug shows on most links.
- Color comments in the reply pane to show their state.
- Comment traversal: a next control jumps from one comment to the next across the page.
- Comment list: the bottom of the page links to every comment.
- The comment box size fix was lost in a revert. Redo it.
- Kitchen-sink event logger: a mod plus every hook, logging every event to a file, in an isolated session, not ccw.
    - Learn what mods can see and control: dialog open, UI state, full prompts. Feeds the misfire and comment delivery
      work. Mods docs: `docs/reference/mods-*.md`.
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
- Review `pnpm watch`: does it rebuild on changes outside `web/`, such as docs, so the page reloads for no reason?
    - Known: the server tells the tab to reload only when `dist/index.html` changes. Not read: what triggers a rebuild.
- Page tests: the run of 2026-12-09 at 10:44 passed 2 of 4, since the test page went away mid-run. No run has confirmed 4 of 4 since.
    - Everything about the page tests, this run included: `docs/icebox-task-references/automated-page-tests.md`.
- Conflict: instructions pull apart, and Claude picks a side unseen. Idea: a skill that shows what drove a reply. Context: `docs/icebox-task-references/conflict.md`.
- Indented wrap when viewing code: a wrapped line continues at its own indent.
    - Applies to both the file peek (`web/refs.js`) and code blocks in the reply pane's markdown.

- Delegate: make the rabbit-hole rule fire: a hook counts turns and minutes since the last commit, and escalates.
    - Design: `docs/icebox-task-references/rabbit-hole-hook.md`. Overlaps the task timer in the workbox.
    - Builder tries to break it: replay the 2026-12-08 reply-rewrite loop, count false alarms on a long code task.
