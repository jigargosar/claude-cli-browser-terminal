# Rabbit-hole hook

- Problem: the rabbit-hole rule in `docs/workbox.md` didn't fire on 2026-12-08.
    - Claude rewrote one reply about six times, on the user's corrections, while the workbox rules were already in a working state.
- The reference point is the whole task list. Drift is work that serves no task in the list.
- The trigger must be measurable. A rule that needs Claude to judge "the user is correcting Claude's reply" fails the same way, even when a hook injects it.

## Design

- A UserPromptSubmit hook measures progress, instead of Claude judging corrections.
    - Progress means HEAD changed, which is a commit.
    - The hook stores HEAD and its timestamp each turn, with `git rev-parse HEAD`. This avoids reading git history.
    - The hook counts turns and minutes since HEAD last changed.
- Time needs no cron. Every prompt already carries a timestamp from the user's UserPromptSubmit hook.
- The 2026-12-08 session would have fired. Between two commits it had about 10 turns and roughly 55 minutes, spent rewriting one reply.
- Assumption: commits mark progress. A long code task without commits gives false alarms.

## Escalation

- The user wants a shout and an outcry, not a nudge, escalating gradually.
- Level 1, at 5 turns or 15 minutes: Claude opens its reply with one CAPS line naming the stall.
- Level 2, at 10 turns or 30 minutes: a big CAPS outcry block. Claude does no other work until the user answers it.
- Level 3, at 15 turns: the hook blocks the prompt until the user types an override word.
    - Unverified: whether a UserPromptSubmit hook can block a prompt. Check the Claude Code hooks docs.
- The thresholds are placeholders to tune.

## Rejected

- An output style: static text, which fades the same way the rule did.
- Counting the user's words: a long correction and a long task request look the same.
