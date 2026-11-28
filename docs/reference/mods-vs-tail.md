# Mods vs tail

Measured 2026-11-18, in the spike `docs/spikes/mods-vs-tail/`. Full numbers: `docs/spikes/mods-vs-tail/results.md`. From task #012.

- Question: does a mod's `session.append` hook report a conversation row sooner than tailing the transcript file?
- Answer: yes. The mod leads by a median 165 ms, p95 462 ms, over 138 rows.
- Rows arrive one by one, not in bursts. No slowdown seen in 4 noisy runs.
- The mod row has the same `uuid` as the transcript line. Assistant and tool result content match. Prompts and attachments differ in shape.
- The mod gives 4 fields per row against about 35 in the transcript, and misses the lines without a `uuid`.
- Limits: measured with `claude -p` only, not in a pty, and without subagents.
