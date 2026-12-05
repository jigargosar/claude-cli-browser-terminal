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
- `follow-jsonl.mjs`: follows the transcript file and feeds the reply pane.
- `web/`: the page source. Vite builds it into `dist/`, which the server serves.
- `published-versions/`: release tarballs. The install command in `README.md` points here.
- `docs/reference/`: research kept for reference.
- `docs/mockups/`: HTML mockups, approved before the page implements them.
- `docs/vendor-library-documentation/`: downloaded Claude Code docs and FVP articles.
- `CHANGELOG.md`: the only release notes, no GitHub Release.
- @docs/workbox.md: what we work on now, and how items come and go.
- `docs/icebox.md`: everything parked.

# Working in this repo

- Run `pnpm watch` first, in its own terminal. It holds port 7689, and `pnpm ccw` refuses to start without it.
- Tests: `pnpm test:unit`. Never run `pnpm test`, which starts a real claude session.
- `pnpm release` commits, tags and pushes. Run it only when the user asks.
- To drive the page in a browser, start the server with `CC_WEB_NO_OPEN=1`. Only one tab can attach.
- Browser libraries come from `node_modules`, not a CDN.
- The server does not hot reload. A change to `server.mjs` or `follow-jsonl.mjs` needs a restart, which also ends the claude session. Ask the user to restart.

# Laws of UX when desiging UI

- No data loss. Where a loss is possible, there needs to be an easy way to revert. At the very least there should be some kind of warning, double checking or as a last resort adding some other kind of friction.
- Nothing should shifts under the user's eyes. Unless it is result of concious and predictable user action.
- Every change in page structure should be easy on the eyes, smooth transition, and tractable by users eye. As opposed to jerky motion.
- 
