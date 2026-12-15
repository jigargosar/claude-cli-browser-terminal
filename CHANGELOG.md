# Changelog

The format is based on [Keep a Changelog](http://keepachangelog.com/en/1.0.0/)
and this project adheres to [Semantic Versioning](http://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.25] - 2026-12-15
### Added
- A bar over the reply shows the time left for the current task, ticking every second, and then the task. Links in the
  task work as in a reply. An emoji shows whether the task is running, in the last fifth of its budget, or over it. With
  no timed task, the bar shows how long it has been idle. The bar shows only in a project whose hook prints the task, as
  `.claude/hooks/current-task.mjs` does here.
- P in the reply pane moves the pane divider back and forth: a small terminal, equal panes, a small reply pane, equal
  panes, and so on.
- Either pane can shrink to a tenth of the window. The terminal used to stop at 480px and the reply pane at 380px.
- Tab moves between the terminal and the reply. Ctrl+I toggles this, and Tab in the terminal then goes to Claude. A label
  by the turn arrows shows which one is on.

### Changed
- Claude's replies link to the exact lines they refer to, and repeat the content only when a link can't show it.
- The reply rules live in their own file, `reply-rules.mjs`. The server and the page share one file reference pattern, in
  `file-ref-pattern.mjs`.

### Fixed
- Narrowing the terminal pane no longer fills the red error banner with "ResizeObserver loop completed with undelivered
  notifications".

## [0.1.24] - 2026-12-09
### Changed
- The disconnect message no longer says to restart the server when a reload alone is enough.
- File links in Claude's replies are a few words inside the sentence, never a whole sentence or quote.
- Claude's replies link every file and task they mention, give back-to-back lines one range, and number their lists.
- Claude's replies are self-contained. Each one carries quoted content inline instead of pointing to an earlier
  message.

### Fixed
- Comments no longer vanish when a message is sent from the terminal before them. While comments are pending, the
  new turn joins the page below the commented one, and the label shows the range, such as "Turns 5–6 of 12".
- Comments no longer vanish when sent after the page has disconnected from the server. They stay on the page, and
  the Send button becomes Copy, which puts the message on the clipboard to paste once reconnected.
- A message of an unknown type between the page and the server now shows in the red error banner. Before, it was
  ignored silently.

## [0.1.23] - 2026-12-06
### Changed
- The Send button never takes the focus. Tab and Alt+` skip it, and a click on it leaves the focus where it is.
- A sentence label on a sentence you already commented on opens that comment for editing, as a click does. Before, it started a second comment on the same sentence.

## [0.1.22] - 2026-12-05
### Changed
- The reply pane has the focus when the page opens or reloads. Before, the terminal had it.
- Opening the file view moves the focus from the terminal to the reply pane, since the file view covers the terminal.
- Moving the focus to the terminal, by Alt+` or a click, closes the file view.
- Sending the comments keeps the focus in the reply pane.

## [0.1.21] - 2026-12-04
### Changed
- Improved comment box sizing.

## [0.1.20] - 2026-11-30
### Added
- F now labels links as well as sentences. Type a link's label to view the file. Hold Shift on the label's last letter to open the file in your editor instead.
- Hold Shift on a sentence label's last letter to start a comment on that sentence right away, skipping the quick responses.
- Press Shift+F to choose what F labels: sentences and links, sentences only, or links only. The top bar shows the current choice.
- Hold Shift with a quick response's key to add it and send all comments at once.

### Changed
- Tab and clicks no longer put the focus on the reply's folds, code buttons or links, so Space keeps scrolling the reply.
- ccw's reply instructions to Claude are stricter and marked as a critical rule. A whole file is written as its bare path, not `path:1`. A file mentioned again is written as its path again. Content the reader can't see is carried inline, with its link. Files Claude writes never point to line numbers.

### Fixed
- The comment box shows above the file view. Before, the file view hid what was being typed.
- Labels no longer cover each other.

## [0.1.19] - 2026-11-24
### Changed
- ccw asks Claude to make every reference resolve on its own: a file reference, or the referenced content repeated inline. A whole file is written as `path:1`.

### Fixed
- A file reference to a committed file opens when ccw runs in a subfolder of a git repository. Before, the file view showed an error.

## [0.1.18] - 2026-11-22
### Added
- A file reference in a reply, such as `web/main.js:83`, is a link. A click shows the file over the terminal, with the lines marked. A double click opens it in your editor at that line. A file outside the project shows in red, and opens the same way.
- ccw asks Claude to write every file reference as `path:line`, so each one links to its lines.

## [0.1.17] - 2026-11-12
### Added
- The reply pane shows what Claude does during a turn, live. A status bar shows running or done, time, tool calls, tokens, model and mode. Your prompt and Claude's text show as is. Thinking, tool calls and housekeeping fold into one line per group. Open a group for one row per tool, and a row for its request, response and why it was allowed.

### Changed
- New lines from the transcript reach the page in milliseconds, instead of up to 200 ms.

## [0.1.16] - 2026-11-12
### Fixed
- The end of a reply scrolls up to the middle of the pane, instead of stopping at its bottom edge.
- Resuming a session no longer shows an "AbortError: Transition was skipped" banner.

## [0.1.15] - 2026-11-10
### Fixed
- The reply pane follows the conversation after `/cd`, `/clear`, `/resume`, and when Claude enters or leaves a worktree. After `/cd`, it catches up at the next prompt.

## [0.1.14] - 2026-11-09
### Removed
- The reply pane shows only Claude's text. Thinking, tool calls, hooks and the rule above the answer no longer show.

## [0.1.13] - 2026-11-08
### Added
- Pick a sentence without the mouse. F in the reply puts a short label on every sentence in view. Type a label to pick its sentence and open the reply icons. F or Esc ends it.

## [0.1.12] - 2026-11-08
### Changed
- Picking a sentence opens a grid of 11 reply icons right above it, at the mouse, instead of Reply, Yes, No and Done. One key sends each: F fix it, E explain, C double check, T too noisy, X remove, S research, R reply, Y yes/ok, N no/wrong, G go ahead, D done. Hover an icon for the text it sends.

## [0.1.11] - 2026-11-08
### Added
- npm install and run commands in the README, next to the pnpm ones.

## [0.1.10] - 2026-11-07
### Added
- Step back and forward through the turns with ‹ › beside the gear, or ← → in the reply. An older page stays put while Claude works, and "new" marks newer output. Older pages are read-only, and the latest page keeps its comments while you look back.

### Changed
- The reply pane shows the whole last turn as one page. Thinking, tool calls with their results, and hooks are collapsed blocks. The answer follows below a rule. The page grows as Claude works without redrawing, so comments and opened blocks stay until a new turn.

## [0.1.9] - 2026-11-07
### Fixed
- The focus arrow no longer covers the comment popup or the comment box.

## [0.1.8] - 2026-11-04
### Added
- While the comment popup shows, the keys R, Y, N and D press Reply, Yes, No and Done.
- Esc closes the comment popup.
- Each popup button underlines its key letter.

### Changed
- The comment popup shows Reply, Yes, No and Done. Yes, No and Done send their word as the comment.
- Picked text is highlighted in the selection color, so it stands apart from the yellow of commented text.

## 0.1.7 - 2026-10-31
### Added
- Alt+Enter sends the comments, beside Ctrl+Enter.
- Esc in the comment box asks before it discards changed text.
- Every reload or tab close asks first, because comments live only in the page.

### Changed
- The terminal font is Atkinson Hyperlegible Mono at weight 300, with bold at 500. The font ships inside the package.
- Links in a reply show as plain text, so a click can no longer leave the page and lose the comments.

[Unreleased]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.25...HEAD
[0.1.25]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.24...v0.1.25
[0.1.24]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.23...v0.1.24
[0.1.23]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.22...v0.1.23
[0.1.22]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.21...v0.1.22
[0.1.21]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.20...v0.1.21
[0.1.20]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.19...v0.1.20
[0.1.19]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.18...v0.1.19
[0.1.18]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.17...v0.1.18
[0.1.17]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.16...v0.1.17
[0.1.16]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.15...v0.1.16
[0.1.15]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.14...v0.1.15
[0.1.14]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.13...v0.1.14
[0.1.13]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.12...v0.1.13
[0.1.12]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.11...v0.1.12
[0.1.11]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.10...v0.1.11
[0.1.10]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.9...v0.1.10
[0.1.9]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.8...v0.1.9
[0.1.8]: https://github.com/jigargosar/claude-cli-browser-terminal/compare/v0.1.7...v0.1.8
