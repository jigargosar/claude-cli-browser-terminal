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
- Current app: quick notes (QN), the `quick-notes-v2` project.

# Files

- `package.json`: each script is explained in its `<name>:about` entry.
- `server.mjs`: runs claude in a pseudo-terminal and sends what claude prints to the one browser tab.
- `follow-jsonl.mjs`: follows the transcript file and feeds the reply pane.
- `web/`: the page source. Vite builds it into `dist/`, which the server serves.
- `published-versions/`: release tarballs. The install command in `README.md` points here.
- `docs/reference/`: research kept for reference.
- `docs/writing-sources/`: dated captures, kept as written. Look here for direction when writing a README, `CLAUDE.md`, a pitch or a forum post.
- `docs/mockups/`: HTML mockups, approved before the page implements them.
- `docs/vendor-library-documentation/`: downloaded Claude Code docs.
- `CHANGELOG.md`: the only release notes, no GitHub Release.
- `docs/workbox.md`: what we work on now.
- `docs/icebox.md`: tasks set aside for later. An entry Claude adds is 3 lines at most.

# Autoloaded files

@docs/workbox.md

# Working in this repo

- Run `pnpm watch` first, in its own terminal. It holds port 7689, and `pnpm ccw` refuses to start without it.
- Tests: `pnpm test:unit`. Never run `pnpm test` without the user's approval, since it starts a real claude session. Offer it when a plan would gain from it.
- To drive the page in a browser, start the server with `CC_WEB_NO_OPEN=1`. Only one tab can attach.
- Browser libraries come from `node_modules`, not a CDN.
- Before deleting anything, or any change that can't be undone, ask the user in ALL CAPS and wait. Git can't undo changes to a git-ignored file or a file outside the repo.
- The server does not hot reload. A change to `server.mjs` or `follow-jsonl.mjs` needs a restart, which also ends the claude session. Ask the user to restart.

# Releases

- A release runs these steps in order. Claude never skips a step or starts from the middle, unless it asks the user in ALL CAPS and gets a yes.
    1. The user asks for a release.
    2. Claude finds the last release tag. Git history is allowed in steps 2 to 4 only.
    3. Claude lists the commits since that tag that change code or user-facing docs. Commits before 2026-12-09, and dev tooling, tests and their scripts, don't count.
    4. Claude checks that each listed commit also changes `CHANGELOG.md`. On a miss, Claude stops and shows the user the commit.
    5. Claude runs `pnpm release`. It builds, commits, tags and pushes.

# Laws of UX when designing UI

- No data loss. Where a loss is possible, there needs to be an easy way to revert. At the very least there should be some kind of warning, double checking or as a last resort adding some other kind of friction.
- Nothing should shift under the user's eyes, unless it is the result of a conscious and predictable user action.
- Every change in page structure should be easy on the eyes, a smooth transition, and trackable by the user's eye, as opposed to jerky motion.
