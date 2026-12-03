# Reply pane lag

Measured 2026-12-03 on Windows 11, Claude Code 2.1.334, against this project's transcripts.
Question: why does output show in the terminal well before it shows in the reply pane, and did the transcript change?

## Short answer

- Claude Code writes every line of one API response to the transcript at once, about 0.2 to 0.3 s after the response's last block ends.
- A text line therefore lands only after the whole text has streamed, plus any blocks after it in the same response.
- The terminal shows the same text token by token while it streams.
- The server and the page add 15 to 40 ms.
- No change in the transcript between Claude Code 2.1.317 and 2.1.334 explains a recent slowdown.

## How it was measured

- Scripts lived in the scratchpad, read the transcripts only, and never started claude or the server.
- Static: every transcript of this project, 67 files, 2.1.317 to 2.1.334, parsed line by line.
- Live: `follow-jsonl.mjs`, imported as the server runs it, followed two growing transcripts of a running session for 3 to 5 minutes per run.
- Each delivered line was logged with its delivery time, its `timestamp`, its type, its block types and its `requestId`.
- Run "watch": nothing else touched the file, as in the real server.
- Run "poll": the same, plus a 5 ms size poll, to learn when the bytes actually landed.
- Synthetic: a scratch file appended at set gaps, followed by `follow-jsonl.mjs`, to test chokidar's event throttling.

## Live results

- Every new line was delivered in both runs. None was stuck at the end.
- Poll run: delivery came 18 ms after the bytes landed at the median, 37 ms at most, over 164 lines.
- All lines of one API response were delivered within 2 ms of each other, in 20 of 20 multi-line responses across both runs.
- Their `timestamp` values spread up to 25.6 s within one response.
- The last line of a response landed about 0.2 to 0.3 s after its own `timestamp`.
- Earlier lines waited for the rest of the response.
- Measured waits, delivery minus `timestamp`: thinking up to 28.7 s, tool_use up to 23.1 s, a text line followed by three tool_use blocks 3.2 s.
- Text lines of about 700 output tokens landed 175 to 310 ms after their `timestamp`.
- Inference: the `timestamp` is taken when the block or response is complete, not when it starts streaming.
- So a final reply reaches the pane after its full streaming time, which the terminal shows live.

## Static results

- Lines written after a later-stamped `queue-operation` show the same whole-response write in 2.1.322, 2.1.326, 2.1.332, 2.1.333 and 2.1.334.
- Example: in 2.1.322, a thinking line stamped 7.0 s before a `queue-operation` sits after it in the file.
- Inside one response, only the response's own tool results ever sit between its lines, in every version checked.
- Text lines that waited 1 s or more for their response, from the stamps: 15 percent in 2.1.319, 4 percent in 2.1.332, 1 percent in 2.1.333, 9 percent in 2.1.334.
- Final replies, request start to reply on disk, median: 6.2 s in 2.1.332, 4.7 s in 2.1.333, 5.1 s in 2.1.334.
- Final replies, output tokens, median: 410 in 2.1.332, 399 in 2.1.333, 457 in 2.1.334.
- New in 2.1.333 and 2.1.334: `toolResultScreened` on user lines, `session-owner.via`, `staysIfReplyIsCut` and `serverClassifierInputRewrite*` on assistant lines, `attachment/thinking_drop`, `attachment/remote_session_change`.
- Gone or rarer: `agent-color`, `worktree-state`, `system/away_summary`, fewer `cost-state` lines.
- None of these reach the parser in a way that holds or reorders lines.
- `itemsOf` turns unknown lines into raw items, and `knownItemsOf` ignores extra fields.
- `thinkingDisplay`, `toolInputStreamMs`, `requestRef` and `apiBlockIndex` have the same shape in every file from 2.1.326 to 2.1.334, the range listed.

## The server and the page

- `follow-jsonl.mjs` reads to the end of the file on each chokidar change event.
- `@discoveryjs/json-ext` emits each root value as soon as its closing brace is read, so the parser holds nothing back.
- `server.mjs` `followTranscript` broadcasts each item as it is parsed.
- `web/main.js` `onItem` and `web/views/last.js` `show` append the item at once. `web/refs.js` `linkify` resolves links after the text is on the page.
- Latent risk, found in the synthetic test: chokidar 5.0.0 drops a change event that comes within 50 ms of the previous one, in `_emit` in `node_modules/chokidar/index.js`.
- If a write lands after a read has started and within that window, its lines wait for the next write.
- Synthetic result: with two writes 10, 30 and 45 ms apart, the second line waited about 1.5 s, until the next write, in 8, 9 and 4 of 10 rounds.
- At 70 ms apart, no line waited.
- In 3 of 5 runs, the last line never arrived, since nothing was written after it.
- Live, the worst follower delay was 215 ms, for one batch of turn-end lines.
- Live, 3 of 82 gaps between Claude Code's writes were under 50 ms.
- Synthetic, not live: appends through a handle that stays open fired no change event at all until something called stat on the file.
- Live, every Claude Code write fired an event, so Claude Code is not seen writing that way.

## Likely cause

- The lag is Claude Code's write timing: a response's lines reach the file only after the whole response is complete.
- The transcript never holds partial text, so the pane cannot show a reply while it streams.
- Nothing measured changed between versions. The recent feel is not explained by the transcript.

## Proposed fix

- The text itself cannot come sooner from the transcript.
- Page: show that a response is being written while it streams.
- File and function: `web/views/turn.js`, in `newTurnPage`, `add` and `drawStatus`.
- The `api-request` line lands about 0.12 s after a request starts, and the page already gets it as a raw item.
- From that item until the response's first assistant item, the status would say that Claude is writing, as shown in the terminal.
- Follower: close the 50 ms window.
- File and function: `follow-jsonl.mjs`, `followJsonl`, in `chunks()`.
- After each read to the end of the file, mark it dirty once more about 60 ms later, so a write whose event chokidar dropped is still read.

## Unverified

- Whether the `timestamp` marks the block's end or the response's end. Both fit the numbers.
- Whether some Claude Code version rendered the text in the terminal only when complete, which would make the gap new to the eye. Transcripts cannot show this.
- Whether a mod's `session.append` reports blocks as they complete, sooner than the file. The mods-vs-tail spike measured only small `claude -p` responses.
- Browser-side render time. The page code appends synchronously, but nothing was timed in a browser.
- The user's running server was not observed. Its follower was assumed to behave like the imported one.
