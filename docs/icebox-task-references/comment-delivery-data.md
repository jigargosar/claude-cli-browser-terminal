# Comment delivery: raw findings

## 2026-12-08

Scope: 142 top-level transcripts in `~/.claude/projects/*/*.jsonl`, 134706 lines, all parsed.

- Every prompt becomes a user entry with a `uuid`: Refuted, for prompts queued while Claude is busy.
    - A queued prompt absorbed into the running turn is an `attachment` entry with `attachment.type` "queued_command", its text in `attachment.prompt` (200 entries). It has a `uuid`. It is not a `user` entry.
    - The queue is logged as `queue-operation` entries (no `uuid`): enqueue 539, dequeue 321, remove 208 (reason "absorbed_mid_turn" 205, "delivered_to_agent" 3), popAll 3.
    - Of 142 enqueued plain-text prompts, 55 match a `user` entry's text and 80 match a queued_command attachment.
    - A queued prompt sent as its own turn is a `user` entry with `promptSource` "queued" (53).
    - `server.mjs` `knownItemsOf` maps only `user` entries to prompt items, so a queued_command attachment becomes a raw item.
    - Esc: 239 `user` entries start with "[Request interrupted", content is an array, parent is a tool result (200), an attachment (25) or an assistant entry (14).
    - For 236 of those 239, the `parentUuid` chain reaches a prompt entry written earlier in the file. For 3 it reaches none.
    - Docs, interactive-mode page: a message queued during tool calls "passes to Claude as soon as those tool calls finish, within the same turn".
    - Compaction: no data, see the compaction item.
- Our text reaches the entry intact at any size: Refuted, a placeholder-only entry exists.
    - Session c7d316cf in this project, CLI 2.1.322: two sibling `user` entries (same `parentUuid`, `promptSource` "typed") whose whole content is "[Pasted text #6 +40 lines]", length 26.
    - The assistant entry that follows also contains "[Pasted text", and no entry nearby contains `<pasted_content`.
    - Otherwise 781 `user` entries hold `<pasted_content`, longest 11156 characters.
    - What triggers the placeholder is unknown. Whether text is byte-exact at large sizes needs a live test.
- A server-appended ID marker survives into the entry text: Needs live test.
    - Only 4 `user` entries contain "<!--", all `promptSource` "sdk", none typed or pasted.
- Compaction and rewind leave earlier entries in the file: Rewind consistent, compaction Needs live test.
    - Rewind: 103 parents have 2 or more prompt children, in 37 files, and every sibling branch stays in the file. The cause of each branch is not recorded.
    - Docs, checkpointing page: "Claude Code saves the rewound conversation together with that prompt."
    - Compaction: no `compact_boundary` entry in any transcript, subagent files included. Docs show the entry shape only for subagent transcripts.
- A reply entry's `uuid` is stable, and when `lineId` is used: Confirmed.
    - Every `user` (14806), `assistant` (23370), `system` (8473) and `attachment` (21883) entry has a `uuid`. No `uuid` repeats within a file.
    - The 25 types without `uuid` are bookkeeping: queue-operation, last-prompt, api-request*, mode, permission-mode, cost-state, ai-title, custom-title, agent-name, relocated and others. So `lineId` never applies to a reply.
    - `server.mjs` reply item IDs are the entry `uuid`, or `uuid:i` for the i-th content block, both read from the file.
- A paste that never reaches Claude leaves no entry, or a recognizably different one: Needs live test.
    - No transcript field marks a paste into an open dialog, or an input cleared before Enter.
    - A send while Claude is busy logs `queue-operation` "enqueue" with `content` at once, before any prompt entry.
    - Docs, interactive-mode page: `Up` takes queued messages back into the input box, and clearing the box drops them. Transcripts hold 3 "popAll" operations, which may be this.
    - Of 142 enqueued plain-text prompts, 1 matches no other entry in its file.
- A point after which "no entry yet" means "not received": Needs live test.
    - `turn_end` items come from `system` entries with subtype "turn_duration" (5309).
    - Of 5342 prompts, 5046 have a turn_duration before the next prompt, 264 have none, and 32 are the last prompt of a file.
    - After 239 "[Request interrupted" entries, the next of prompt or turn_duration is a prompt 196 times, a turn_duration 38 times, end of file 5 times. So an Esc usually ends a turn with no turn_duration.
    - Docs, hooks page: the `Stop` hook "Does not run if the stoppage occurred due to a user interrupt." `server.mjs` registers no `Stop` hook.
    - The `waiting` flag in `server.mjs` covers dialogs only: set by `PermissionRequest` and `Notification` (matcher "permission_prompt|elicitation_dialog"), cleared by the next transcript line.
    - Docs, hooks page: Notification type `idle_prompt` fires about 60 seconds after Claude finished, and in terminals only when the user appears away.
    - The page infers a running turn in `web/main.js` `midTurn` and `web/views/turn.js` `running`, from the last prompt or turn_end item.
- A reply renders the same way every time: Confirmed for the reply text, with one exception in the node.
    - `web/views/last.js` `replyNode` builds one node per reply item: `render(item.text)` (marked, highlight.js, DOMPurify in `web/markdown.js`), then `addCodeBars`, then `linkify`.
    - `render` reads only `item.text` and fixed renderer options.
    - `linkify` in `web/refs.js` replaces a text node with the same text split into slices and spans, each span's `textContent` set to the match. The node's `textContent` is unchanged.
    - `resolve` in `web/refs.js` only adds `data-path` and classes `ok` or `outside`.
    - Exception: `addCodeBars` inserts buttons into the node, whose text "Wrap" and "Copy" ("Copied" for 1200 ms after a click) is part of the node's `textContent`.
    - Element structure, unlike text, depends on the marked and highlight.js versions.

## Live test procedures

- Run each in a throwaway ccw session, then inspect the new lines of the session's transcript with a node or jq script.
- Marker survives
    - Paste a short text ending in `<!-- ccw:test-1 -->` into the terminal and press Enter.
    - Check that the new `user` entry's `message.content` contains "ccw:test-1", and whether Claude's reply mentions it.
- Large paste is exact
    - Paste texts of about 5 KB, 20 KB and 100 KB, each ending in a unique marker, and press Enter.
    - Check each new `user` entry: content length, presence of "[Pasted text", and equality with the sent file.
- Compaction keeps earlier entries
    - Note the transcript's line count and its first prompt's `uuid`, then run `/compact`.
    - Check that the line count only grew, the old `uuid` is still present, and which new entry types appear.
- Paste that never reaches Claude
    - Paste text while a permission dialog is open. Separately, paste text and clear the input before Enter.
    - Separately, paste while Claude is busy, then press `Up` and clear the input.
    - After each, check for new `user`, `attachment` "queued_command" and `queue-operation` entries holding the text.
- Point of "not received"
    - Send a prompt, press Esc mid-reply, and note which entries follow: "[Request interrupted", turn_duration, or neither.
    - Send a paste while Claude is busy, and note the order of enqueue, remove or dequeue, the prompt entry and turn_duration.
