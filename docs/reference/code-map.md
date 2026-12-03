# Code map

- A map of ccw's code, for a session or agent about to refactor or write browser tests.
- Written from a full read of `server.mjs`, `follow-jsonl.mjs`, `package.json`, `vite.config.mjs` and every file in `web/`.
- Points to files and function names, never to line numbers.
- Claims marked "inferred" come from reading, not from running the page.

## 1. Module map

### Server side

| File | Job | Imports | Exports | Called by |
|---|---|---|---|---|
| `server.mjs` | Runs claude in a pty, mirrors its screen, follows its transcript, serves `dist/`, answers `/refs/*`, talks to the one tab over a WebSocket. | node builtins, `@lydell/node-pty`, `@xterm/headless`, `@xterm/addon-serialize`, `chokidar`, `get-port`, `globby`, `launch-editor`, `open`, `simple-git`, `sirv`, `write-file-atomic`, `ws`, `./follow-jsonl.mjs` | nothing | the `ccw` bin, `pnpm ccw`, `pnpm test` |
| `follow-jsonl.mjs` | Follows a JSONL file as it grows and hands over each JSON value once, in order. | `node:fs`, `@discoveryjs/json-ext` (`parseChunked`), `chokidar` | `followJsonl` | `server.mjs` (`followTranscript`), `test/follow-jsonl.test.mjs` |
| `vite.config.mjs` | Builds `web/` into `dist/`. | `vite` | default config | `pnpm watch` (through `scripts/build-watch/start-build-watch-holding-port.mjs`), `pnpm release`, `pnpm test` |
| `package.json` | Scripts, each explained in its `<name>:about` entry. | | | |

Inside `server.mjs`, by function:

- `hookScript`, `HOOK_SETTINGS`: the hooks passed to claude with `--settings`, each POSTing to `sessionPath`.
- `REPLY_PROMPT`: appended to claude's system prompt, so replies write file references the page can link.
- `readConfig`, `writeConfig`: page settings in `<project>/.ccw-cache/config.json`.
- `reloadLog`: dev loop diagnostics in `.ccw-cache/reload.log`.
- `itemsOf`, `knownItemsOf`, `lineId`, `clip`, `textOnly`: one transcript line to one or more items.
- `followTranscript`, `onHook`: which transcript is followed, and when the list resets.
- `setWaiting`: the waiting flag, set by the PermissionRequest and Notification hooks, cleared by the next item.
- `resolveRef`, `projectFiles`, `headText`, `refsRequest`: the `/refs/*` endpoints.
- `startClaude`: spawns claude on the first tab's size, and the headless `mirror`.
- `closeClients`, `crash`: close codes 4000, 4001, 4002.
- The WebSocket `connection` handler: one tab only, and the message switch.

### Page side

| File | Job | Imports | Exports | Called by |
|---|---|---|---|---|
| `web/index.html` | Static DOM: `#terminal-pane`, `#divider` with `#focus-mark`, `#reply-pane` with `#turn-nav`, the gear and `#settings` popover, `#reply`, `#comment-submit`, `#comment-pick`, `#comment-box`. | the three CSS files, `main.js` | | the browser |
| `web/main.js` | Wiring, plus all pane focus logic: Alt+\`, the Tab trap, the focus mark, the focus restore, the bare Alt swallow, the reply mousedown. | `errors.js`, `terminal.js`, `divider.js`, `socket.js`, `reader.js`, `settings.js`, `views/last.js`, `views/comments.js`, `tabbable` | nothing | `index.html` |
| `web/errors.js` | Red error banner for page and server errors. | | `showError` | `main.js` (`onError`), its own `window` listeners |
| `web/socket.js` | The WebSocket and its message switch. | | `connect` | `main.js` |
| `web/terminal.js` | xterm with fit, WebGL, Unicode 11, and the custom key handler. | `@xterm/*`, fonts | `refit`, `size`, `write`, `focus`, `paste`, `onResize`, `onInput` | `main.js` only |
| `web/divider.js` | Drag, arrow keys and double click on the divider, and the saved split. | `settings.js` | `initDivider` | `main.js` |
| `web/settings.js` | One settings object, pushed by the server, sent back whole on each change. | | `get`, `set`, `onLoad`, `load`, `onSave` | `main.js` (`load`, `onSave`), `divider.js`, `reader.js`, `entry-filter.js`, `views/comments.js` |
| `web/reader.js` | Reading settings: size, line spacing, width, in the gear panel. | `settings.js` | nothing, side effects only | `main.js` (bare import) |
| `web/markdown.js` | Markdown to sanitized HTML, highlighted code, non-web links become `.file-ref` spans. | `marked`, `marked-highlight`, `@highlightjs/cdn-assets`, `dompurify` | `render`, `highlight` | `views/last.js` (`render`). `highlight` is used only inside the file. |
| `web/refs.js` | File references: wraps them in spans, resolves them, the peek (CodeMirror in `#terminal-pane`), opening in the editor. | `@codemirror/*`, `views/hints.js` (`inView`) | `linkify`, `follow`, `edit`, `linksInView` | `views/last.js` (`linkify`), `views/comments.js` (`follow`, `edit`, `linksInView`) |
| `web/sentence.js` | Sentences as Ranges, with `Intl.Segmenter`. | | `sentenceAt`, `sentencesIn` | `views/comments.js` |
| `web/phrases.js` | The phrase grid's entries and their keys. | `lucide` | `PHRASES` | `views/comments.js` |
| `web/entry-types.js` | Every transcript entry type, and whether it shows by default. | | `ENTRY_TYPES`, `entryType`, `isKnown` | `entry-filter.js`, `views/turn.js` |
| `web/entry-filter.js` | Which entry types show, saved as overrides in settings. | `entry-types.js`, `settings.js` | `isTypeShown`, `isShown`, `setShown`, `onChange` | `views/turn.js`. `isShown` has no caller. |
| `web/views/last.js` | The reply pane's pages: `live` (latest turn, holds comments) and `old` (an older turn, read-only), turn navigation, code bars. | `markdown.js`, `refs.js`, `views/turn.js` | `show`, `reset`, `setWaiting`, `init` | `main.js` |
| `web/views/turn.js` | One turn as a page: prompt, text, tool groups, "All" with type checkboxes, the status line. Append-only. | `entry-types.js`, `entry-filter.js` | `newTurnPage` | `views/last.js` |
| `web/views/comments.js` | Picks, the phrase grid, the comment box, highlights, Send, the F label modes, and the reply pane's key modes. | `@floating-ui/dom`, `lucide`, `sentence.js`, `phrases.js`, `refs.js`, `settings.js`, `views/hints.js` | `setReadOnly`, `clear`, `init` | `main.js` |
| `web/views/hints.js` | Labels: draws them and handles keys while they show. | | `active`, `hide`, `inView`, `show`, `key` | `views/comments.js`, `refs.js` (`inView`) |
| `web/base.css` | Layout, focus mark, gear panel, peek, labels, phrase grid, comment box, narrow layout. | | | `index.html` |
| `web/reader.css` | The `.md` reading column. | | | `index.html` |
| `web/turn.css` | The turn page inside `#reply`. | | | `index.html` |
| `web/favicon.svg` | The icon. | | | `index.html` |

- Not covered: `scripts/process-task-list/`, a separate tool for `docs/fvp-list.md`.

## 2. Data flow

### Terminal bytes

1. claude writes to the pty.
2. `server.mjs` `startClaude`: `pty.onData` writes into the headless `mirror` and broadcasts `{t: "o"}`.
3. `web/socket.js` `connect` calls `onOutput`, which is `terminal.write`.
4. On connect, the server sends `mirror` serialized as one `o`, so a reload gets the screen back.

### Typed input

1. `web/terminal.js` `onInput`: xterm `onData`, plus Shift+Enter as LF from the custom key handler.
2. `main.js` passes it to `server.input`, which sends `{t: "i"}`.
3. `server.mjs` writes it to the pty.
4. Comments take the same road: `main.js` `comments.init` `send` calls `terminal.paste`, which goes out through `onData`, then sends `\r`.

### Size

1. The server sends `settings` first on connect.
2. `socket.js` calls `onSettings`, which runs `settings.load` (the split applies) and `terminal.refit`, then sends `{t: "r"}`.
3. The first `r` runs `startClaude` at that size, later ones resize the pty and the mirror.
4. `terminal.onResize` sends later sizes. The ResizeObserver in `terminal.js` skips refits while `body.dragging` is set.

### Transcript to items

1. claude's hooks (`HOOK_SETTINGS`) POST the session ID and transcript path to `sessionPath`.
2. `onHook`: PermissionRequest and Notification call `setWaiting(true)`. Others call `followTranscript` when the path changed.
3. `followTranscript` starts `followJsonl`. On start, a new session ID empties `items` and broadcasts `{t: "items"}`. The same session at a new path is a move, and `seen` skips repeated lines.
4. Each JSON value goes through `itemsOf`. Each new item is pushed to `items`, broadcast as `{t: "item"}`, and clears waiting.
5. On connect, the tab gets `settings`, the screen, the whole `items`, and `waiting`.

### Items to views

1. `main.js` keeps its own copy, `items`.
2. `onItems`: `last.reset`, `last.show(items)`, `comments.clear`.
3. `onItem`: push, then `last.show(items)`. A new turn returns true, and `comments.clear` runs.
4. `views/last.js` `show`: `turnsOf` splits items at each prompt. `drawLive` appends to the live page when the turn grew, or builds a new page in a view transition.
5. `views/turn.js` `newTurnPage().add`: prompt and reply nodes always, other kinds as rows in groups. `replyNode` in `last.js` renders markdown, adds code bars, runs `refs.linkify`.
6. `refs.linkify` wraps references in spans before the node is on the page, then POSTs `/refs/resolve`, which only adds classes and data attributes.
7. `onWaiting` goes to `last.setWaiting`, which reaches `page.update`. A one-second `tick` in `last.js` keeps the elapsed time moving.

### Settings

1. Server: `readConfig` on connect, `writeConfig` on each `{t: "s"}`.
2. Page: `settings.load` runs every `onLoad` callback: `divider.js` (split), `reader.js` (reading settings), `entry-filter.js` (redraw), `comments.js` (label mode).
3. Any `settings.set` sends the whole object back.

### Reload

1. A rebuild rewrites `dist/index.html`. The server's chokidar watcher broadcasts `{t: "reload"}`.
2. `main.js` `onReload` reloads now, or after the next `turn_end` when `midTurn` is true.
3. `comments.js` always asks before unload, because comments live only in page memory.

### File references

1. A click on `.file-ref.ok` calls `refs.follow` after 250 ms. A double click calls `refs.edit`.
2. `follow` toggles the peek: `openPeek` GETs `/refs/file`, which returns the text and the HEAD text, then builds a read-only CodeMirror view inside `#terminal-pane`.
3. `edit` closes the peek and POSTs `/refs/open`, which runs `launch-editor`.

### Socket messages

- Server to page: `settings`, `o`, `items`, `item`, `waiting`, `reload`, `error`.
- Page to server: `i`, `r`, `s`, `l`.
- The protocol is described twice: the header of `web/socket.js` and the handlers in `server.mjs`.

## 3. Focus and keys as a state machine

### Two axes

- Focus is where DOM focus is. It decides which listeners see a key.
- Mode is which overlay is open in the reply pane. It decides what a key does once it reaches `#reply-pane`.
- Both axes are independent: an overlay can stay open while focus is in the terminal.

### Who decides

- `main.js` classifies focus by DOM containment: inside `#terminal-pane` is "terminal", inside `#reply-pane` is "reply", anything else is "none".
- The same test appears in four listeners in `main.js`: the Alt+\` handler, the Tab trap, `markFocus`, and the `lastPane` tracker.
- The peek is appended to `#terminal-pane` (`refs.js`), so focus in the peek counts as "terminal".

### Focus states

| State | Element with DOM focus | `body[data-focus]` | `lastPane` | How you get there |
|---|---|---|---|---|
| Terminal | xterm's helper textarea in `#term` | terminal | terminal | page start, Alt+\` from anywhere outside `#terminal-pane`, after Send, focus restore when `lastPane` is terminal, a click on the terminal |
| Reply text | `#reply` (tabindex -1) | reply | reply | Alt+\` from the terminal when the pane has no stop, a click on reply text, a click on a reply button, summary, input or link (the mousedown in `main.js` redirects it), focus restore when `lastPane` is reply |
| Reply stop | a tabbable element in `#reply-pane` outside `#reply`: `#comment-submit`, open `#settings` buttons, `#comment-pick` buttons, the textarea | reply | reply | Alt+\` from the terminal when a stop exists (first stop in DOM order), Tab or Shift+Tab inside the pane |
| Bar button | `#turn-prev`, `#turn-next`, `#turn-new`, `#settings-button` (tabindex -1) | reply | reply | a mouse click (inferred: Chrome focuses a clicked button even with tabindex -1) |
| Comment box | the textarea in `#comment-box` | reply | reply | `openBox` in `comments.js` calls `input.focus` |
| Divider | `#divider` (tabindex 0) | none | unchanged | a press or drag on the divider (inferred: the pointerdown does not prevent the default focus) |
| Peek | `.cm-scroller` in the peek (CodeMirror sets its tabindex to -1) | terminal | terminal | a click inside the peek (inferred from `@codemirror/view` setting `scrollDOM.tabIndex`) |
| Banner | `.error-banner` (tabindex -1) | none | unchanged | a click on the banner |
| Body | `document.body` | none | unchanged | a focused element hides or is removed. `main.js` restores focus on the next tick |

### Overlay modes in the reply pane

| Mode | Open when | DOM focus | Keys handled by |
|---|---|---|---|
| Reading | nothing below is open | wherever it was | `comments.js` pane keydown (F, Shift+F), `last.js` reply keydown (← →), native scrolling |
| Labels | `hints.active()` | unchanged | `hints.key`, called from `comments.js` pane keydown |
| Phrase grid ("popup pills", assumed to mean `#comment-pick`) | `!pick.hidden` | unchanged. Alt+\` from the terminal lands on its first button when no Send button shows | `comments.js` pane keydown |
| Comment box | `!box.hidden` | the textarea | the textarea keydown in `comments.js`, then the Alt or Ctrl+Enter listener from `comments.init` |
| Peek | `!peek.hidden` | unchanged. It never takes focus by itself. | `refs.js` document keydown (Esc), document mousedown |
| Settings popover | `#settings` open | the gear button after the click | the browser's popover light dismiss |
| Older page | `viewing !== null` in `last.js` | unchanged | as Reading, but picks are off and F labels links only |

- The order of checks in the `comments.js` pane keydown is the mode priority: comment box, then labels, then phrase grid, then reading.
- The peek and the popover sit outside that order.

### Diagram: focus

```mermaid
stateDiagram-v2
  [*] --> Terminal: page start
  Terminal --> ReplyStop: Alt+backquote, a stop exists
  Terminal --> ReplyText: Alt+backquote, no stop
  ReplyText --> Terminal: Alt+backquote
  ReplyStop --> Terminal: Alt+backquote
  CommentBox --> Terminal: Alt+backquote, box stays open
  ReplyText --> ReplyStop: Tab, a stop exists
  ReplyStop --> ReplyStop: Tab, wraps
  ReplyText --> CommentBox: R in the grid, capital label, click on a comment
  CommentBox --> Body: Enter saves, Esc cancels
  Body --> ReplyText: restore, lastPane is reply
  Body --> Terminal: restore, lastPane is terminal
  CommentBox --> Terminal: Alt+Enter sends
  ReplyText --> Terminal: Shift+phrase key sends
  Terminal --> Divider: press on the divider
  ReplyText --> Divider: press on the divider
  Divider --> Terminal: Alt+backquote
  Divider --> ReplyStop: Tab
  Peek --> ReplyStop: Alt+backquote, counts as terminal
  Peek --> Body: Esc closes the peek
  Peek --> Divider: Tab, not trapped (inferred)
  ReplyText --> Peek: click inside an open peek
```

### Diagram: overlay modes

```mermaid
stateDiagram-v2
  [*] --> Reading
  Reading --> Labels: F
  Labels --> Reading: F, Esc, no match, scroll, fold toggle, any mousedown
  Labels --> Grid: lower-case label on a sentence
  Labels --> Box: capital label on a sentence
  Labels --> Reading: label on a link opens the peek or the editor
  Reading --> Grid: click on a sentence, a selection
  Grid --> Reading: Esc, phrase key, mousedown outside
  Grid --> Box: R
  Reading --> Box: click on a commented range
  Box --> Reading: Enter, Esc, mousedown outside saves
  Reading --> Reading: Shift+F changes what F labels
```

## 4. Key map by layer

Listeners run in this order for one keydown: document capture, then the target, then bubbling up to the pane, then the document.

### Layer 1: document, capture phase (`main.js`)

| Key | Where it acts | What it does | Handler |
|---|---|---|---|
| Alt+\` | everywhere | Into the reply pane from `#terminal-pane`, else to the terminal. Stops propagation, so xterm never sees it. | the Alt+\` keydown listener in `main.js` |
| Tab, Shift+Tab | outside `#terminal-pane` | Cycles `paneStops` and wraps. Nothing inside `#reply` is a stop. No stop: does nothing. | the Tab keydown listener in `main.js` |
| bare Alt | everywhere | Default prevented, so the browser menu never takes focus. | the keydown and keyup loop in `main.js` |

### Layer 2: the terminal (`terminal.js` `onInput`, then xterm)

| Key | What it does |
|---|---|
| Shift+Enter | Sends LF, Claude Code's newline. |
| Ctrl+V | Skipped by xterm, so the browser pastes. |
| Esc | Goes to claude. xterm's `cancel` calls `stopPropagation`, so no document listener sees it. |
| every other key | Goes to claude, same `stopPropagation`. |
| Tab | Goes to claude. The Tab trap returns early for the terminal. |
| Ctrl+W | Closes the browser tab. The page never sees it. |

### Layer 3: elements in the reply pane

| Key | Where | What it does | Handler |
|---|---|---|---|
| Enter | comment box | Saves the comment. | textarea keydown in `comments.js` |
| Shift+Enter | comment box | New line. | browser default |
| Esc | comment box | Cancels. It asks first when the text changed. | textarea keydown in `comments.js` |
| ← → | focus on `#reply` | Previous or next turn. Ignored with any modifier. | reply keydown in `last.js` |
| ↑ ↓ PgUp PgDn Space Home End | focus on `#reply` | Native scrolling. A scroll ends the labels. | browser, `hints.js` scroll listener |

### Layer 4: the reply pane (`#reply-pane`, bubbling)

The `comments.js` pane keydown returns early while the comment box is open, or with Ctrl, Alt or Meta.

| Mode | Key | What it does |
|---|---|---|
| Labels | a label's letters | Picks the target: a sentence opens the grid, a link opens the peek. |
| Labels | Shift with the last letter | Secondary: a sentence opens the box, a link opens the editor. |
| Labels | F or Esc | Ends the labels. |
| Labels | any other key | Swallowed (default prevented). |
| Grid | F E C T X S Y N G D | Adds that phrase as a comment. |
| Grid | R | Opens the comment box. |
| Grid | Shift with a phrase key | Adds the phrase and sends all comments. |
| Grid | Esc | Closes the grid and clears the selection. |
| Reading | F | Shows labels: sentences and links, by label mode. |
| Reading | Shift+F | Next label mode, saved. |
| any, box included | Alt+Enter or Ctrl+Enter | Saves an open box, then sends all comments. Listener added in `comments.init`. |

### Layer 5: the divider (`divider.js`)

| Key | What it does |
|---|---|
| ← → | Moves the split by 2 percent, between 10 and 90, saved. |
| double click | Resets to 50 percent. |

### Layer 6: document, bubbling (`refs.js`)

| Key | What it does |
|---|---|
| Esc | Closes the peek, unless an earlier handler prevented the default. |

### Mouse-only controls

- The turn bar (‹ › "new") and the gear have tabindex -1 and no keys of their own.
- Code bar Wrap and Copy, folds, and the "All" checkboxes work by click. The mousedown in `main.js` keeps focus on `#reply`.

### Conflicts and dead ends

1. Peek open, terminal focused: the peek covers the terminal, so typed keys reach claude unseen.
    - Esc then interrupts claude instead of closing the peek, though the peek's head says "Esc closes".
    - The xterm part is verified in `@xterm/xterm` `CoreBrowserTerminal.ts`, `_keyDown` and `cancel`.
2. Focus in the peek counts as terminal: the focus mark points at the terminal, and Alt+\` goes to the reply pane.
    - Tab from the peek is not trapped and lands on the divider (inferred).
3. After a divider drag, focus stays on the divider (inferred).
    - The mark shows the diamond, typed keys are lost, and Tab jumps into the reply pane, not the terminal.
4. F means two things: in reading mode it shows labels, with the grid open it adds "fix it".
5. Shift+F means two things: in reading mode it changes the label mode, with the grid open it adds "fix it" and sends every comment to claude at once.
6. Alt+\` with the grid open and no Send button lands on the "Fix it" button, where Enter or Space adds a "fix it" comment.
7. Alt+\` from the comment box leaves the box open.
    - Alt+\` back lands on the Send button when comments exist, not on the textarea.
8. Labels stay drawn after Alt+\` to the terminal.
    - Only a scroll, a fold toggle, a mousedown or a pane key ends them.
    - A window resize leaves them at stale positions.
9. Esc in the comment box also closes an open peek, since the textarea handler does not prevent the default.
10. After a click on a turn bar button or the gear, ← → do nothing: the turn keys listen on `#reply` only (inferred).
11. A double click on a file link may open the phrase grid on the selected word: `comments.js` reads the selection on mouseup before `refs.js` clears it on dblclick (inferred, untested).
12. Esc with the settings popover open may also close the peek (doubtful: depends on whether the browser's light dismiss prevents the default).

## 5. Hot spots, ranked by risk

1. Focus routing is spread over six files.
    - `main.js`: Alt+\`, the Tab trap, `markFocus`, the `lastPane` restore, the reply mousedown.
    - `comments.js`: `input.focus`, and `send`, which refocuses the terminal through `main.js`.
    - `refs.js`: the peek lives inside `#terminal-pane`, so focus in it counts as "terminal".
    - `terminal.js`: xterm stops propagation of every key it handles.
    - `divider.js`: a tabindex 0 element in neither pane.
    - `errors.js`: a focusable banner in neither pane.
    - The pane test by containment is copied in four listeners in `main.js`.
2. Key modes are implicit.
    - The priority order lives in the `comments.js` pane keydown.
    - The labels state lives in `hints.js`.
    - Esc is shared by xterm, `hints.key`, the grid, the textarea, `refs.js` and the popover, through the `defaultPrevented` convention.
    - A new key or a reordered check changes what Esc and F do in several modes.
3. The append-only invariant spans four files.
    - Comments hold Ranges on live text nodes (`comments.js`).
    - So `last.js` must never replace live nodes, `turn.js` must only append or update in place, and `refs.linkify` must wrap before insertion.
    - Turn and read-only state is split between `last.js` (`viewing`, `shownTurn`, `livePage`, `leftAt`), `comments.js` (`readOnly`, `comments`) and `main.js` (`items`, `midTurn`, `reloadPending`).
4. Closing on outside presses uses four separate mousedown listeners.
    - Two in `comments.js`: the `pressed` flag, and closing the grid or saving the box.
    - One in `refs.js`: closing the peek.
    - One in `main.js`: redirecting focus to `#reply`.
    - Their order and their exemptions (`.file-ref.ok`, the floats, the peek) decide what a click closes.
5. The item model is defined three times.
    - `server.mjs` `knownItemsOf` makes the kinds.
    - `entry-types.js` `entryType` renames `mode` and `cost` to match raw types.
    - `turn.js` `add` dispatches on kind.
    - The waiting flag also lives in three places: `server.mjs` `setWaiting`, `last.js` `waiting`, `turn.js` `context.waiting`.

- Smaller: `settings.js` is one shared object written by four modules.
- A `set` before `onSave` would throw, since `send` is null until `main.js` wires it.
- Smaller: `refs.js` imports `unifiedMergeView` and leaves it unused.
- `entry-filter.js` exports `isShown` with no caller.
