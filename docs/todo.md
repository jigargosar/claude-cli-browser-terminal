# Todo

## Focus

- Focus header: the page always shows the current task, a timer of the time spent on it, the number of parked issues and the number of open conflicts.
- Typing budget: show how much the user has typed on the current task, and nudge when it runs over.
- Conversation limit: cap how long a conversation goes on without work done.
- Session summary: across sessions, count the turns that were only talk and the turns that did work.
- Rabbit holes and drift: add one tight rule that covers both.

---

## Claude's replies

- Commit briefing: a few short bullets with every commit, and always before a push.
- Reply check: before sending, Claude confirms the reply is correct and neither too broad nor too narrow.
- Fewer tokens: Claude saves long output to a file and reads only its last 20 lines or so.
- Link every mention: this reply rule repeats the same link many times in one reply, which makes replies long.
- Link check: a file name inside a quoted rule fails the check, so Claude sends the whole reply again.
- Uncommitted files: when more than one file is uncommitted, Claude reminds the user at the end of the reply.
    - Best place for this rule: the "How we work" section of `CLAUDE.md`, under "Claude commits after the review."
- Known rules to clean up. The originals stay as they are until then.
    - Ask in ALL CAPS before deleting (project `CLAUDE.md`): don't ask again when the user named the exact thing to delete.
    - Offer a clip when the user has to do something by hand (project `CLAUDE.md`): decide whether to keep it, and where.
    - Answer first, then stop (global `CLAUDE.md`): stop only when the message asks for no work.
    - Label guesses and recall (global `CLAUDE.md`): use a word or two, not an extra sentence.

---

## Reading the reply pane

- Folding: show the important part of a reply and fold the rest, with a toggle for the details.
- Code blocks in the reply pane are hard to read: placement, icons and syntax highlighting.
- Move between the reply page's sections by keyboard.
- On a rewind in Claude Code, jump the reply pane to that point.

---

## Links and the file peek

- The file peek is unreadable for markdown files.
- File peek: follow the links inside a peeked file, with back and forward.
- File peek: vim keys and other simple navigation.
- Show replies in CodeMirror too, so the reply pane gets the same navigation as the peek.
- Links to folders don't work, since `resolveRef` in `server.mjs` accepts only files.
- A click on a `~/` link to a file outside the project sometimes does nothing. Cause unknown.
- After `/cd`, relative links in replies open from the folder ccw started in.
- A link to a file outside the project shows mixed bold when its text holds inline code.

---

## Comments

- Comments sent while a Claude Code dialog is open land in the dialog. Block Send, or warn.
- The comment box size fix was lost in a revert.

---

## Terminal, sessions and server

- Restart the server without losing the claude session.
- Run ccw from two worktrees at once. The build-watch port 7689 is fixed.
- On a tab switch, show clearly which project and session this is. Declutter the top bar with it.
- The Clawd mascot doesn't render in the browser terminal.
