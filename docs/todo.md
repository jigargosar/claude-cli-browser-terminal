# Todo

- Comments sent while a Claude Code dialog is open land in the dialog. Block Send, or warn.
- After `/cd`, relative links in replies open from the folder ccw started in.
- A click on a `~/` link to a file outside the project sometimes does nothing. Cause unknown.
- Links to folders don't work, since `resolveRef` in `server.mjs` accepts only files.
- The file peek is unreadable for markdown files.
- Code blocks in the reply pane are hard to read: placement, icons and syntax highlighting.
- A link to a file outside the project shows mixed bold when its text holds inline code.
- The comment box size fix was lost in a revert.
- The Clawd mascot doesn't render in the browser terminal.
- On a tab switch, show clearly which project and session this is. Declutter the top bar with it.
- Move between the reply page's sections by keyboard.
- On a rewind in Claude Code, jump the reply pane to that point.
- Restart the server without losing the claude session.
- Run ccw from two worktrees at once. The build-watch port 7689 is fixed.
