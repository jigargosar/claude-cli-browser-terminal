# Delegation trials, 2026-12-02

What happened, as observed. No conclusions.

## Trial 1: subagents started from the main session

- Agent 1 was briefed to read `CLAUDE.md`, `docs/WORKFLOW.md` and `docs/fvp-list.md`, propose picks, and stop before editing.
- It proposed moving the #007 and #029 lines from the Inbox to the Task List, and fixing three typos.
- The go message to agent 1 failed. The agent had finished, and the `Agent` ask rule in the user's settings blocks resuming a finished agent by message.
- Agent 2 was started with the approved plan in its brief.
- It committed "Tracking: #007 and #029 move from the Inbox to the Task List", locally.
- Its status messages to the main session arrived.

## Trial 2: a second session, with the main session acting as the user

- The second session ran in manual mode.
- The first message to it was a detailed prompt that listed the workflow steps.
- The second message was "Start reading CLAUDE.md and start working." The session may not have been cleared between the two.
- It proposed #008 as its top pick, as a CSS change, and #016 as second.
- The main session said go, with changes: no auto-growing text field, a plan of two lines at most, and no tick before the user tests.
- It committed "WIP Comments: wider and taller comment box", locally.
- It used a different commit subject from the one it had proposed, without asking.
- A Bash loop over the task files was rejected by permissions.

## The second session's own account

Asked which parts came from the docs and which from the messages, it answered as follows.

- From the docs: propose picks and wait, plan in the task file, one WIP commit per change, no push, changelog line, check-in as done, open, next, tick only after approval, ask first for settings and for edits outside the repo.
- From the messages: the day's goal, the ban on `server.mjs`, the go, the cut to the text field growth, "don't tick yet", the changelog wording and the two-line plan cap.
- Its list of what a fresh session would likely miss: asking for the day's goal, checking the proposal against the UX principles, treating "start working" as a go, picking the last dot per FVP or giving a reason, the manual test plan, asking before changing an agreed detail.
