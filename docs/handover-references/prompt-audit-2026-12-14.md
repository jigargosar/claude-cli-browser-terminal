# Prompt audit: `~/.claude/CLAUDE.md`, 2026-12-14

Reference copy of the audit, made before any fix. Compare the next `/doctor prompt-audit ~/.claude/CLAUDE.md` run against it.

Line numbers are left out, since they drift once the file is fixed. Each finding quotes its text instead.

Nothing was edited. The global instructions are mostly sound. There are five proposed edits, and four flags for the user to decide.

Assumptions:

1. Scope is only that file. Any edit to it affects every project.
2. The target model is Claude Opus 5.5, which ran this audit.
3. Git history was not used. The file is outside the project, and the user's git rule says to ask first.
4. The absolute scratchpad path in the scratchpad rule was not checked.

.env files, credential files, private keys, and a coding agent's settings and MCP files are outside this audit, so a prompt or model ID kept in one may not have been checked.

The two findings that matter most:

1. The stop rule halts work the user asked for whenever the message also holds a question.
2. The scope rule bans self-correction and narration, so Claude may hide a mistake or go silent on long work.

Counts: Group 1 (dated text) has 5, Group 2 (configuration files) has 4. Groups 3 (tool descriptions) and 4 (request code) are not applicable.

This audit did not run your code or prompts, so it has not measured what any change does on your project. Test each change before you rely on it.

## Findings

1. The jq rule (Shell)
   - Evidence: "read JSON and JSONL with jq, not with Read, Grep or cat" and "keep truncating".
   - Pattern: Group 2, contradicts a tool contract.
   - Why: the Edit tool refuses a file that hasn't been opened with Read. Truncating at every step also means a long value is never read in full.
   - Confidence: high. Action: flag, since the fix loosens a restriction.
   - Suggested wording: "Use Read only for the lines you are about to edit. Read a value in full when the task depends on it."

2. The scope rule against the out-of-scope rule and the reporting rules (Things to ensure, Conventions)
   - Evidence: "Anything beyond that is unrequested. Leave it out" against "Name an out-of-scope inconsistency or rule violation in a few words" and "Report every departure from a stated convention, however small."
   - Pattern: Group 2, instructions that contradict each other.
   - Why: one says to omit what the others say to report.
   - Confidence: high. Action: flag. The user decides whether reporting is an exception to the scope rule. If so, say that in the scope rule.

3. The stop rule (Things to ensure)
   - Evidence: "User message contains a question, anywhere: answer first, before any tool call, completely, from what you already know. Then STOP."
   - Pattern: Group 2, blanket approval requirement.
   - Why: "anywhere" is followed literally, so routine work in the same message waits for another go-ahead. The `do:` shortcut is a patch for that.
   - Confidence: medium. Action: rewrite.

4. The scope rule's ban list (Things to ensure)
   - Evidence: "No clutter, stories, conclusions, self-correction, self-importance, self-justification, narration or apologies."
   - Pattern: Group 1d, update suppressors.
   - Why: Opus 5.5 under-reports progress when told not to narrate. A literal ban on self-correction also works against the wrong-guess rule: "When a reply turns out to rest on a wrong guess, go back to the last verified point."
   - Confidence: medium. Action: rewrite.

5. The subagent check-ins (Subagents)
   - Evidence: "tell it to report back to Claude regularly" and "Check on the subagent regularly."
   - Pattern: Group 1b, progress choreography.
   - Why: a subagent's report arrives when it finishes, and the Agent tool says "You can't watch it work, only wait or cancel." A stop condition in the prompt serves the same purpose.
   - Confidence: medium. Action: rewrite.

6. The overcorrection rule (Things to ensure)
   - Evidence: "Never overcorrect on user feedback. Never swing from one extreme to another, such as from an essay to a bare A or B question. Stay pragmatic."
   - Pattern: Group 1e, style prohibition with no reason.
   - Why: it names the failure, not the behavior the user wants.
   - Confidence: medium. Action: rewrite.

7. The options rule (Things to ensure)
   - Evidence: "They must be useful, practical and correct. No padding."
   - Pattern: Group 1c, generic virtues.
   - Why: the model already aims for this. "Meet every stated requirement" does the real work.
   - Confidence: medium. Action: remove those two sentences.

8. The nested session rule (Shell)
   - Evidence: "A nested session doesn't generate a transcript file. Workarounds exist, not tested."
   - Pattern: Group 2, volatile specifics.
   - Why: it's a claim about Claude Code with no date, and it was not verified.
   - Confidence: low. Action: flag. Re-check it, and keep the approval rule either way.

9. The bold rule (Files)
   - Evidence: "Markdown files should never have bold formatting."
   - Pattern: Group 1d, anti-formatting rules.
   - Why: such rules are often leftovers, but the documented harm is for Fable 5.1, not Opus 5.5.
   - Confidence: low. Action: flag. Keep it if it's the house style.

## Proposed diff

There is one hunk per finding, so each can be taken separately.

```diff
--- ~/.claude/CLAUDE.md
+++ ~/.claude/CLAUDE.md
@@ finding 4: scope rule @@
-- The request sets the scope. Whatever a complete answer needs is in scope. Anything beyond that is unrequested. Leave it out, since it pulls the conversation away from the user's work and costs time. No clutter, stories, conclusions, self-correction, self-importance, self-justification, narration or apologies.
+- The request sets the scope. Whatever a complete answer needs is in scope. Anything beyond that is unrequested. Leave it out, since it pulls the conversation away from the user's work and costs time. That includes stories, apologies and defending your own work.
+- Correct an earlier statement only when the error would change the user's code, conclusions or decisions. State the correction plainly and move on.
@@ finding 6: overcorrection rule @@
-- Never overcorrect on user feedback. Never swing from one extreme to another, such as from an essay to a bare A or B question. Stay pragmatic.
+- On feedback, change what the feedback names and keep the rest. When a reply was too long, trim it. Don't cut it to a bare A or B question.
@@ finding 3: stop rule @@
-- User message contains a question, anywhere: answer first, before any tool call, completely, from what you already know. Then STOP.
+- When a message only asks questions, answer before any tool call, completely, from what you already know. Then stop.
     - When your answer is recall or inference: offer, in a few words, to dig further.
+- When a message asks a question and also asks for work, answer the question first, then do the work in the same turn.
@@ finding 7: options rule @@
-- When the user asks for options, offer only ones that meet every stated requirement. They must be useful, practical and correct. No padding. Recommend one when genuine multiple options remain.
+- When the user asks for options, offer only ones that meet every stated requirement. Recommend one when genuine multiple options remain.
@@ finding 5: subagent check-ins @@
-- In the subagent's prompt, tell it to report back to Claude regularly.
-- Check on the subagent regularly. When it keeps retrying or looking for workarounds, guide it in the proper direction. If it still misbehaves, kill it.
+- In the subagent's prompt, tell it to stop and report when it is blocked, instead of retrying or looking for workarounds.
+- When its report shows it went off course, send it a correction. If it still misbehaves, stop it.
```

To test, take one hunk at a time and try it on a few real requests. For the stop rule, use messages that mix a question with a task.
