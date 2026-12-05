# Project understanding

- g1: QN intent.
- r1: Understanding of the project.
- r2: Pitch to readers.
- r3: Comprehensive feature list.

# g1: QN intent

This is my reading of the QN item at `CLAUDE.md:12-14`, inferred from the text and not confirmed:

- `CLAUDE.md:4` says ccw exists to make it easy to author other apps. QN, the `quick-notes-v2` project, is the next such app.
- The next task is to build QN with ccw. Using ccw on a real project other than itself shows whether it does its job.
- Over time, your daily development moves from ccw to QN. ccw then becomes the tool rather than the project.
- What QN holds explains why it matters to you. It is where your general knowledge goes: UX principles, references, notes on products and ideas, AI tool docs, and web clippings.

# r1: Understanding of the project

This is my understanding of the project, read from `CLAUDE.md:1-12` and not confirmed:

- ccw runs Claude Code in a browser tab. The real terminal is on the left. Claude's last reply is on the right, rendered as markdown.
- Its purpose is to make working with Claude more pleasant and effective than the plain terminal. The scope is developer experience around the conversation: the tooling, how replies read, and how your input reaches Claude.
- Its features are small refinements. Many are details you notice only after trying other AI tools.
- Daily use is the test. ccw succeeds when you pick it over the plain terminal every day, and that has been reached.
- Its main feature is a review loop. You comment on parts of a reply, much like reviewing code, and send all the comments back as one message with context. That has been reached too.
- ccw is built with ccw, so every session is also a test.
- The next step is to use ccw daily on other apps, not only on itself. That shows it is a general tool rather than a self-referential one. QN is the first of those apps.

# r2: Pitch to readers

If you spend your day in Claude Code, you know the plain terminal.
A long reply is a wall of scrolling text.
To answer one point in it, you copy it or type it out again.

ccw keeps that terminal and adds what it lacks.
Claude's last reply sits beside it as clean markdown.
You select any part, comment on it, and move on.
Then you send every comment back as one message, with context.
It is a code review, pointed at Claude.

Many of its features are details I noticed in other AI tools and wanted in Claude Code.
None is big alone.
Together they make the plain terminal feel bare.

It is my daily driver, and I build ccw inside ccw.

Next, I'm taking it beyond itself by building quick notes, my knowledge app, with it.
If ccw carries a second project, it is a real tool and not a self-portrait.

# r3: Comprehensive feature list

I read the code in `server.mjs`, `follow-jsonl.mjs`, `web/` and `web/views/`. These are all the features I found, grouped by area.

## Launch and session (`server.mjs`)

- `ccw` (the `bin` in `package.json`) starts a local server on 127.0.0.1 and opens the browser.
- Claude starts when the first tab connects, at that tab's terminal size.
- Arguments pass through to `claude` as they are.
- `CC_WEB_PORT` fixes the port, and `CC_WEB_NO_OPEN` stops the browser from opening.
- One claude runs for the server's lifetime. Tabs only attach and detach.
- Only one tab can attach. A second tab is refused with a message.
- Reloading the tab restores the terminal screen from a headless mirror.
- When claude exits, the server stops and the tab is told why.
- When the server crashes, its stack shows in the tab and the server stops.
- `GET /status` shows which transcript is followed, for debugging.

## Terminal pane (`web/terminal.js`)

- The terminal is xterm.js with the WebGL renderer, Unicode 11 and auto fit.
- The font is Atkinson Hyperlegible Mono at weight 300, with bold at 500, bundled.
- Shift+Enter inserts a newline, as Ctrl+J does.
- Ctrl+V pastes text, as in Windows Terminal.
- The terminal refits on resize, but only once a divider drag ends, so claude doesn't re-wrap on every move.

## Layout and focus (`web/divider.js`, `web/main.js`, `web/base.css`)

- A divider splits the two panes. You can drag it, move it with arrow keys in 2% steps between 10% and 90%, or double click it to reset to 50%.
- The split is saved per project.
- Below 1000 px wide, the panes stack with the terminal on top.
- Alt+` moves focus between the panes.
- A focus mark on the divider points at the pane that gets the keys, and shows a diamond when neither has focus.
- Tab cycles only the reply pane's controls and wraps around. The terminal keeps Tab for claude.
- Nothing inside the reply takes focus, so Space keeps scrolling.
- A bare Alt tap doesn't open the browser menu.
- When focus is lost, it returns to the pane that last had it.

## Reading the reply (`web/views/last.js`, `web/markdown.js`, `web/reader.js`)

- The reply renders as sanitized markdown with highlighted code.
- Raw HTML shows as text, except `details`, `summary` and `small`.
- Web links open in a new tab.
- Each code block has Wrap and Copy buttons, and starts wrapped.
- A gear opens reading settings: text size from 14 to 24 px, line spacing (tight, normal, loose) and width (narrow, normal, wide). There is also a reset, and the settings are saved per project.
- A new turn crossfades in with a view transition and starts at the top.
- A growing turn only appends, so the scroll position, open folds and comments stay.
- The settings panel shows the "Updated" time.

## Turn view (`web/views/turn.js`, `web/entry-types.js`, `web/entry-filter.js`)

- Each page is one turn: your prompt with its time, Claude's text, and what happened between texts.
- Pasted-content tags are stripped from the prompt.
- A status bar shows Running, Waiting on you, Done or Stopped, plus elapsed time, tool calls, API calls, output tokens, cache reads, model, permission mode and session cost.
- Elapsed time ticks every second.
- "Waiting on you" comes from claude's PermissionRequest and Notification hooks.
- Everything between two texts folds into one group line. The line shows the tool count, duration, failures, hidden count and tool chips, or the tool running now.
- An open group lists tools, thinking and housekeeping in arrival order.
- A tool row opens to its request as a table. Edits with `old_string` and `new_string` also show a diff.
- A result row shows its response, duration or failure, and what allowed the call.
- Thinking shows its first line and folds open to the rest. Thinking with no text is flagged.
- Housekeeping covers hooks, API calls, mode, cost and any other transcript line.
- An "All" row in each group lists every entry. Each entry type has a checkbox to show or hide it, with a count, and hovering a type highlights its rows.
- Visibility per type is saved per project. Defaults cover about 75 known types, and unknown types show as "Unknown".

## Turns navigation (`web/views/last.js`)

- ← → in the reply, or ‹ › in the top bar, step through turns. The bar shows "Turn N of M".
- Older pages are read-only and hold their scroll position.
- "new" marks newer output, and clicking it returns to the latest turn.
- The latest page keeps its comments and scroll position while you look back.

## Comments (`web/views/comments.js`, `web/sentence.js`, `web/phrases.js`)

- A single click picks the sentence under the mouse. In code blocks, a line counts as a sentence.
- Dragging or keyboard selection picks any text.
- A pick opens a grid of 11 quick replies, each with its own key: F fix it, E explain, C double check, T too noisy, X remove, S research, R reply (opens the box), Y yes/ok, N no/wrong, G go ahead, D done.
- Hovering a quick reply shows the text it sends.
- Shift with a quick reply's key adds it and sends all comments.
- Esc closes the grid.
- Commented text is highlighted yellow, and the pick has its own color. The reply's DOM is never changed.
- Clicking commented text opens its comment for editing.
- In the comment box, Enter saves, Shift+Enter adds a line, and an empty comment deletes it.
- Esc in the comment box asks before discarding changes.
- A click outside the box saves it instead of losing it.
- A "Send N comments · Alt+Enter" button shows when comments exist.
- Alt+Enter or Ctrl+Enter in the reply pane sends all comments.
- Sending pastes one numbered message into the terminal, each quote as a blockquote with its comment, then presses Enter.
- A new turn clears the comments.
- Reloading or closing the tab asks first.

## Keyboard labels (`web/views/hints.js`)

- F labels every sentence and file link in view, starting from home-row letters. It uses two letters when one isn't enough.
- Typing a label picks a sentence (opens the grid) or a link (opens the peek).
- Shift on a label's last letter opens the comment box directly for a sentence, or the editor for a link.
- Shift+F cycles what F labels: sentences and links, sentences only, or links only. The mode shows in the bar and is saved.
- On older pages, F labels links only.
- F again, Esc, scrolling or toggling a fold ends labelling.
- Overlapping labels are moved apart.

## File references (`web/refs.js`, `server.mjs`)

- Paths in prose and inline code become links. Forms include `path`, `path:83`, `path:83-90`, `#L83` and `#L83-L90`, with drive, `./` and `~/` prefixes.
- Markdown links to files become references and never navigate.
- The server resolves each path from the project root, or by a unique filename match against non-gitignored files.
- A path outside the project shows red, and still opens when the file exists.
- A click opens a peek over the terminal. It shows the whole file read-only in CodeMirror, with syntax highlighting, line numbers and wrapping, scrolled to the marked lines.
- The peek header names the file and notes "uncommitted changes" when the file differs from HEAD.
- A second click, a click outside, or Esc closes the peek.
- A double click opens the file in your running editor at that line.
- References resolve even when ccw runs in a subfolder of a git repository.

## Reply instructions to Claude (`server.mjs`)

- `--append-system-prompt` passes a critical rule: paths with line numbers, a whole file as a bare path, the path repeated on each mention, short link text for runs within one file, unseen content carried inline, and no line numbers in written files.

## Transcript following (`server.mjs`, `follow-jsonl.mjs`)

- Hooks passed with `--settings` report the transcript path on SessionStart, UserPromptSubmit and EnterWorktree or ExitWorktree.
- The reply pane follows `/clear`, `/resume`, `/cd`, forks, compaction and worktrees.
- A new session clears the page. A moved file keeps the page's items without duplicates.
- New lines reach the page within milliseconds, including lines split across reads.

## Settings storage (`web/settings.js`, `server.mjs`)

- Page settings save per project in `.ccw-cache/config.json`. Writes are atomic, and the folder ignores itself in git.

## Errors (`web/errors.js`)

- Any page or server error shows its stack in a red banner, which collects errors until you dismiss it.

## Dev loop (`server.mjs`, `web/main.js`)

- A rebuild reloads the tab, but waits for the turn to end so comments aren't lost.
- Reload decisions are logged to `.ccw-cache/reload.log`.

## Where the code and the docs disagree

- `README.md:27` says links show as plain text. In the code, web links open in a new tab, and only file links are plain spans.
- `web/refs.js:158` has the peek's diff view turned off. The peek header still notes "uncommitted changes".
- `README.md:17-28` is missing the turn-view filter, reading settings, the divider, Alt+` focus, code block buttons and the waiting state.
