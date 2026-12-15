# claude-cli-browser-terminal

- Pain: Claude's replies run long, and the terminal is a poor place to read them.
    - You scroll up to find where a reply starts, and decide where to stop.
    - To answer one point, you copy it into your message, again and again.
    - VS Code, and Claude CLI's transcript view (Ctrl+O), only add more scrolling.
- Motivation: making Claude answer shorter never worked, so reading and replying had to get easier instead.
    - No tool made Claude's replies as pleasant to read as an ebook, or as easy to answer as a code review.
- Solution: ccw keeps the Claude Code terminal and gives each reply a page of its own beside it.
    - Click any sentence to reply to it, then send every comment as one message, with context.
    - Many small details, each a friction noticed in daily use and removed.
    - ccw is built with ccw.

# Next: other apps

- Use ccw daily to build other apps.
- Current app: [Quickie Notes](C:/Users/jigar/projects/quick-notes-collection/quick-notes-v2) (QN).

# Files

- `package.json`: each script is explained in its `<name>:about` entry.
- `server.mjs`: runs claude in a pseudo-terminal and sends what claude prints to the one browser tab.
- `follow-jsonl.mjs`: follows the transcript file and feeds the reply pane.
- `reply-rules.mjs`: the rules Claude's replies follow.
- `.claude/hooks/current-task.mjs`: the goal and timer hook. With each message, it tells Claude the first task in `docs/todo.md`, the time left and what to do.
- Page sync hook, in `server.mjs`: tells the reply page which session to show, and when Claude is waiting for the user.
- Date hook, in the user's global settings: gives Claude the date and time with each message.
- `web/`: the page source. Vite builds it into `dist/`, which the server serves.
- `published-versions/`: release tarballs. The install command in `README.md` points here.
- `docs/writing-sources/`: dated captures, kept as written. Look here for direction when writing a README, `CLAUDE.md`, a pitch or a forum post.
- `README.md`, the Keys table: every keyboard shortcut.
- `CHANGELOG.md`: the only release notes.
- `docs/todo.md`: bugs and ideas for the app, one line each.

# How we work

- The user says what to work on, in chat. With nothing named, Claude asks with a menu of the first four tasks in `docs/todo.md`, then asks for the budget.
- When a task is done and reviewed, Claude asks for the next one with the same menu.
- Claude works to the end without check-ins, and makes the small decisions itself.
- The user reviews once, at the end. Concerns from the review are fixed next, in the same session.
- Claude commits after the review.
- A big task is split into commits, not into list entries.
- `docs/todo.md` is the only list. A finished item's line is deleted in the commit that finishes it.
- No status, dates, budgets, plans, handoffs or done lists in files. Git is the record.
  - Exception: the timer on the first item in `docs/todo.md`.
- No new process rules or process docs, unless the user asks.
- `go` or `go ahead`, anywhere in a message -> do the work in the same turn, even when the message contains a question. Answer the question too. It wins over the rule to answer first and then stop.
- When the user rejects multiple solutions, restate your understanding of the need and what was ruled out. Then recommend a direction and ask where it is off.
- Never change a file outside the project. Put the change on the clipboard, and say which file it goes in and why.
- When the user has to do something by hand, offer a clip.
- Never merge a branch. Squash it into one commit on main.

# Working in this repo

- Run `pnpm watch` first, in its own terminal. It holds port 7689, and `pnpm ccw` refuses to start without it.
- To drive the page in a browser, start the server with `CC_WEB_NO_OPEN=1`. Only one tab can attach.
- Browser libraries come from `node_modules`, not a CDN.
- Before deleting anything, or any change that can't be undone, ask the user in ALL CAPS and wait. Git can't undo changes to a git-ignored file or a file outside the repo. Config files in use are never deleted.
- The server does not hot reload. A change to `server.mjs` or `follow-jsonl.mjs` needs a restart, which also ends the claude session. Ask the user to restart.

# Changelog

- An entry is needed for each change to app code or user-facing docs, whether or not a user can notice it.
  - Comment-only changes and dev tooling get no entry.
- Entries go under `[Unreleased]`, in a Keep a Changelog group such as Added, Changed or Fixed.
- Claude may write an entry any time, but never commits one without the user's acknowledgment.
- A released section is never modified, not even for a typo.

# Release steps

Release after each finished feature, once its commit is in, without waiting for a request.
- A finished feature is a todo item whose line was deleted in a commit that adds a changelog entry.
- The user's acknowledgment of the entry at commit time covers the release.

Run the following steps in order. If a step fails or can't run in order, stop and report.

1. Read commits since the last release tag.
   - Git history permission override: only back to the last release tag.
2. Among them, find those that need an entry, per [Changelog](#changelog).
3. Of those, find the ones without an entry.
4. Write their entries.
5. Commit the entries after the user acknowledges them.
6. Check that the working tree is clean.
7. Run `pnpm release`.

# Laws of UX when designing UI

- Keyboard first. Every feature works from the keyboard, and the mouse is the alternative.
- No data loss. Where a loss is possible, there needs to be an easy way to revert. At the very least there should be some kind of warning, double checking or as a last resort adding some other kind of friction.
- Nothing should shift under the user's eyes, unless it is the result of a conscious and predictable user action.
- Every change in page structure should be easy on the eyes, a smooth transition, and trackable by the user's eye, as opposed to jerky motion.
