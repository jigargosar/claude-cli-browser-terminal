# Comment delivery: no data loss

- How this file is kept: short, to save tokens. New entries go in dated sections, so a blind split by date stays possible. Raw data and results go in separate files, never mixed with conclusions or instructions.

- Task: "Data loss" in `docs/workbox.md`.
- Problem: a new turn clears the comments, in `onItem` in `web/main.js`. They live only in memory, so they can't be recovered.
- No data loss means: preserve all data whose loss is a real loss.

## 2026-12-08

### Decisions so far

- `/clear` clears everything. It is a conscious act, not an edge case.
- Implement only what the current problem needs. Design for related problems too, when they share a root.
- Don't declare anything out of scope before checking it. Divide only with a reason.
- Foundation first: no data loss. The merged page and comment navigation are plain reads of the stored data.

### Foundation: the server keeps the comments

- Today Send pastes into xterm. xterm sends an `i` message over the socket, and the server writes it to the pty. The server can't tell comments from typing.
- Proposal: a new socket message carries the comments. The server appends them to a file, then writes the paste to the pty as today.
- Pending comments are saved on every change, so they survive a refresh.
- Text already typed in the terminal is kept. The paste appends to it, as today.

### Relationships needed

- A comment points to the reply it quotes: that reply's transcript entry, plus the position in it.
- A comment points to the send it went out in. ccw creates this link.
- A send points to the transcript prompt entry that received it, or is known as not received yet.
- Comment states: pending, submitted (Send pressed), delivered (its prompt entry appeared). Only delivered comments leave the page.

### Evidence so far

- One text paste, checked in this session's transcript: Claude Code stores the body verbatim, wrapped as `\n\n<pasted_content id="c411">` plus the text plus a closing tag.
- So a match checks that the prompt contains the message, not that it equals it.
- The `c411` id was the same in every paste of the session, so it can't serve as a key.
- `/resume` keeps the session id and the transcript file, per the user. ccw already follows the right file.

### To confirm before building

- Transcript side
    - Every prompt Claude receives becomes a user entry with a `uuid`, including prompts queued while Claude is busy, and around Esc, `/rewind` and compaction.
    - Our text reaches the entry intact at any size. A large paste may be stored as a placeholder such as "[Pasted text #1]".
    - An ID marker appended by the server survives into the entry text. Then the match is by ID, never by content. Claude sees the marker too; decide whether that is acceptable.
    - Compaction and rewind leave earlier entries in the file.
- Send side
    - A paste that never reaches Claude leaves no entry, or a recognizably different one. Examples: a paste into an open dialog, or an input cleared before Enter.
    - A point, or a signal, after which "no entry yet" safely means "not received". Example: Claude going idle.
- Reply side
    - A reply entry's `uuid` is stable across a refresh and a server restart. The item base in `server.mjs` falls back to a line id when `uuid` is missing; when that happens is unknown.
    - A reply renders the same way every time, so a stored position maps back to the same text.
- Once these hold, every comment traces to its reply, and every send is matched by ID to one received prompt or known as not received.

### After the foundation

- Merged page: every turn with undelivered comments shows as one scrollable page. New turns append below it. Once everything is delivered, the next turn opens a fresh page.
    - The page keeps context: each comment sits right where its text is.
- Comment navigation, for jumping between pending comments.
- Linkage view: going back, see which comments went into which message. Design only for now.
- Safe to send: a separate task. See the misfire item in `docs/icebox.md`.
