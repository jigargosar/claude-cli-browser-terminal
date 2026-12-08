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

## 2026-12-08, later

- Decision: an in-memory merged page ships first, before the foundation. It fixes the stated bug alone, and its rendering stays when the foundation arrives. Only the source of "pending" changes.
- Built: while comments are pending, a new turn appends a section below the page instead of replacing it. The label shows the range, such as "Turns 5–6 of 12". Sending the comments, or deleting them all, lets the next turn replace the page as before.
- Still open: refresh loses pending comments, and a misfired send loses them. Both wait for the foundation.

## 2026-12-08, agent findings

- Raw findings and live test procedures: `docs/icebox-task-references/comment-delivery-data.md`.
- A received send takes one of three shapes, and matching must read all of them.
    - A `user` entry, typed or pasted.
    - A `user` entry with `promptSource` "queued", when a queued send runs as its own turn.
    - An `attachment` entry of type "queued_command", when a queued send is absorbed into the running turn. ccw shows it as a raw item today.
- A send while Claude is busy is logged at once as a `queue-operation` "enqueue" entry, with no `uuid`. It is an early sign that Claude Code took the send.
- Content matching is unreliable: one session stored a paste only as "[Pasted text #6 +40 lines]". So the ID marker is the plan, and it stands or falls with the marker live test.
- Reply anchors can use the entry `uuid`, which is stable. Text offsets must skip the code bars, whose labels "Wrap" and "Copy" sit in the reply's text.
- There is no clean "not received" signal yet. An Esc usually ends a turn with no turn end, and the waiting flag covers dialogs only.
- A new loss path: `Up` takes queued sends back into the input, and clearing the input drops them. Same class as the misfire.
- Next: the live tests, marker first, since the design leans on it most.

## 2026-12-08, hooks instead of transcript matching

- ccw already runs a UserPromptSubmit hook that POSTs to the server (`HOOK_SETTINGS` in `server.mjs`). Today it sends only the session id, transcript path and event.
- Hooks docs: the hook's `prompt` field holds the submitted text, with collapsed `[Pasted text #N]` content expanded in place. So the placeholder problem doesn't reach the hook.
- Plan: the server appends `<!-- ccw:ID -->` to each comment send and logs the send. The hook forwards only the ID it finds in `prompt`. The server marks that send received. No transcript parsing, no content matching.
- Why the marker should survive: it's plain text inside the paste, and pastes reach the hook expanded. Inference from the docs, not yet seen live.
- Open: does UserPromptSubmit fire for a send queued while Claude is busy and absorbed mid-turn? The docs don't say. If not, a mod's `prompt.submit` hook or the transcript's "queued_command" entry is the fallback.
- A mod's `prompt.submit` hook could also strip the marker, so Claude and the transcript never see it. Not needed for a first version.
