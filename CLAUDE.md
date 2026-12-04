# claude-cli-browser-terminal

- Run Claude Code in a browser tab: the terminal on the left, Claude's last reply on the right as readable markdown.
- ccw was made to make it easy to author other apps, and it is used to develop itself too.
- Scope: developer experience (DX) when working with AI tools. That covers the tooling around the conversation, how Claude's replies read, and how the user's input reaches Claude. Why: the features built so far are small, and many are details you notice only after trying other tools. Each one serves this scope.

# Primary Goal

- [x] Goal 1: when you use this daily instead of the plain terminal.
- [x] Goal 2: select text in a reply, comment on it, repeat, then send all to Claude with context included.
- [x] Goal 3: many comments, sent to Claude as one message.
- [ ] Secondary aim, for your information: quick notes (QN), the `quick-notes-v2` project.
    -  QN is such an app, and the work moves there sooner or later.
    - QN is where the user's general knowledge goes: UX principles, references, leisure activities, notes on other products and ideas, extension development, RAG, docs on how AI tools work, and pages from its web clipper extension.

# Files

- `package.json`: each script is explained in its `<name>:about` entry.
- `server.mjs`: runs claude in a pseudo-terminal and sends what claude prints to the one browser tab.
- `web/`: the page.
- `published-versions/`: release tarballs. The install command in `README.md` points here.
- @docs/WORKFLOW.md: workflow, releasing.
- @docs/corrections-log.md: the user's corrections, workflow changes, and information to gather.
- `docs/fvp-list.md`: tasks.
- `docs/journals/`: activity journal for reflection, one folder per day, one file per session.
- `docs/tasks/`: details files, one per item, `<number>-<name>.md`.
- `docs/reference/`: research kept for reference, not tied to a task.
- `docs/mockups/`: HTML mockups, approved before the page implements them.
- `docs/spikes/`: spikes, inactive, kept for reuse.
- `docs/mods/`: how to use mods in Claude Code. Research, plan and design notes.
- `docs/vendor-library-documentation/`: downloaded Claude Code docs and FVP articles.
- `CHANGELOG.md`: the only release notes, no GitHub Release.

# pnpm scripts

- `process-task-list`: opens a page for dotting the tasks in `docs/fvp-list.md`.

# Working in this repo

- Never ever start implementing before its task in `docs/fvp-list.md` has a `Pain:` line.
- Browser libraries come from `node_modules`, not a CDN.
- The server does not hot reload. Only the page rebuilds on change. Before testing a change to `server.mjs`, ask the user to restart the server.

# Known bugs

- The focus marker sometimes disappears completely. When is unknown.
- `docs/manual-checks-backup.md`: backup of the 2026-12-04 manual check results.

# UX principles

- No data loss. Where a loss is possible, there is an easy way to revert.
- Nothing shifts under the user's eyes.
- Whatever changes the page's content or layout, or opens or hides something, does it with a transition.
