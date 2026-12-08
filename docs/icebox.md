# Icebox

- Bug: comments sent to the terminal misfire while a Claude Code dialog is open.
    - Potential fix: parse the terminal output, and warn when our assumptions are wrong.
    - Idea: Send is disabled unless a status line in the terminal shows it is safe. The green waiting light covers only blocking dialogs.
- Code blocks in the reply pane are hard to read, because of poor CSS.
    - Fix: placement and icons of code block
    - Fix: Poor syntax hilighting.
- Navigate the reply page's sections easily by keyboard. First identify which sections to cover.
- The file peek (`web/refs.js`) is very hard to read for markdown documents. Figure out what might help.
    - The user: improve the peek's rendering in general. It is absolutely unreadable.
- Manual testing in two worktrees at once. The build-watch port 7689 is fixed, so only one `pnpm watch` runs.
    - A worktree's `pnpm ccw` passes the start check on another folder's watch, then serves its own unbuilt `dist/`.
    - Task: the worktree adds a port override or picks a new port, and the merge handles it. Recommended name:
      `CC_WEB_BUILD_WATCH_PORT`.
- On a rewind in Claude Code, does the transcript get a message? If so, jump the reply pane to that point.
- Declutter the top bar of the reply pane.
- Weed the icebox. Delete items that are implemented or duplicated, and don't merge similar ones.
    - Do any item that takes under 2 minutes right away. If it turns into back and forth, revert it. Then move on to the
      next quick item, or return this task to the icebox.
    - This task is never deleted. It always returns to the icebox.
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
- Bug: a click on a reply link with a `~/` path to a file outside the project did nothing. The link was
  `~/projects/claude-cli-browser-terminal/docs/icebox.md:56-57`, with ccw started in quick-notes-v2. Cause unknown.
    - The same kind of link worked later, clicked in an earlier reply.
- Bug: a link outside the project shows mixed bold, when its text holds inline code.
    - Claude sends no bold. Its link text mixes plain words and inline code, such as a link whose text is "its fixed
      `ROOT`".
    - The `.file-ref.outside` rule in `web/reader.css` bolds the whole link.
    - The `.md code` rule in `web/reader.css` sets `font: 1em var(--sans)`. The `font` shorthand resets the weight to
      normal, so the code parts lose the bold.
    - With ccw started in another project, every link to a ccw file counts as outside, so the bug shows on most links.
- Bug: the Clawd mascot does not render in the browser terminal.
    - Try different font families.
- Compress each icebox item to what can't be derived, and phrase it for clarity.
- Make the rabbit-hole rule fire: a hook counts turns and minutes since the last commit, and escalates.
    - Design: `docs/icebox-task-references/rabbit-hole-hook.md`.
- Color comments in the reply pane to show their state.
- The comment box size fix was lost in a revert. Redo it.
- Add a pragmatism rule to `~/.claude/CLAUDE.md`. Draft: "Weigh every request and concern from all sides, including the
  opposite view. Choose the pragmatic option, which may be doing nothing."
- Comments survive a refresh and a misfired send: send log, ID marker, UserPromptSubmit hook.
    - Design and findings: `docs/icebox-task-references/comment-delivery.md`.
- Kitchen-sink event logger: a mod plus every hook, logging every event to a file, in an isolated session, not ccw.
    - Learn what mods can see and control: dialog open, UI state, full prompts. Feeds the misfire and comment delivery
      work. Mods docs: `docs/reference/mods-*.md`.
- Define `[offer]` properly. Claude repeats it in replies as a tag, which reads as noise.
- Agent rules, the user's fundamental principles. Move them to a rules file later.
    - Give the agent enough context. Give it an identifiable end condition.
    - The agent reports back regularly. If it keeps retrying or looking for workarounds, it checks back. Claude checks on it regularly.
    - More of the user's agent rules exist only in the user's head. Add them here, and file them somewhere.
- Get the user's jq rules, which so far exist only in the user's head, and file them somewhere.
- Claude often ignores the rules in its instruction files. A nudge might help: ccw's reply prompt (`REPLY_PROMPT` in
  `server.mjs`), the ccw interface, or an output style. Review the reply prompt as part of it.
- Review all rules, including those in `CLAUDE.md` files, so each states its purpose. Then Claude can judge the cases its
  steps don't cover, instead of hitting clashes.
- Fix the clashes recorded in `docs/icebox-task-references/instruction-clashes.md`.
- Privacy: transcript excerpts and results kept in the project are committed and pushed with it.
    - Example: the transcript evidence in `docs/icebox-task-references/comment-delivery.md`.
- See if marking the current task in the task list makes any difference.
    - Context: the rabbit-hole rule didn't fire. See `docs/icebox-task-references/rabbit-hole-hook.md`.
- Show Claude's CAPS warnings, such as an ask before an irreversible change, in red in the reply pane.
    - Today red marks only links to files outside the project, in the `.file-ref.outside` rule in `web/reader.css`.
