# Session Handover: Global CLAUDE.md Audit and Refactor

## 1. Root Causes Identified

- Premature scope-cutting on uninspected work happened because the global stop rule forced Claude to answer immediately whenever a message contained a question anywhere, blocking file reads before replying.
- Claude then used the old assumption loophole to recommend deleting features from uncommitted code after only checking git status.
- Blanket bans on narration and self-correction suppressed mistake reporting and conflicted with the wrong-guess rule.
- The jq rule banned Read on JSON files completely, which breaks the Edit tool because Edit requires Read first.
- The scope rule banned all unrequested output without carving out an exception for mandatory convention-violation reports.
- Metaphors and idioms in instructions underperform literal wording, while negative lists dilute model attention.

## 2. Changes Already Prepared (CLAUDE-v1.md)

- Split the stop rule: pure questions still answer immediately and stop, while messages containing both a question and a task answer the question first and execute the task in the same turn.
- Replaced the assumption loophole with two strict rules: propose actions, plans, or recommendations only after reading relevant files or running checks, and report only verified facts without direct inspection.
- Added an explicit rule suppressing announcements of skipped rules, missing context, or self-corrections to save output tokens and prevent cascading errors.
- Narrowed the scope ban list to stories, apologies, and defending work, and added an explicit exception for required rule-violation reports.
- Replaced the generic options filler with your tested phrasing: explain how each option solves the problem with reasoning and end with a recommendation.
- Updated subagent instructions to stop and report when blocked, and steer off-course subagents via SendMessage instead of impossible polling.
- Updated the jq rule to allow Read strictly on lines about to be edited.
- Removed the unverified transcript claim from the nested session rule while keeping the user-approval gate.
- Preserved your house style throughout: no bold in markdown, one idea per sentence, and no comma or semicolon splices.

## 3. Recommended Next Steps

1. Back up your current `~/.claude/CLAUDE.md` and replace it with `CLAUDE-v1.md`.
2. Run a full-scope audit inside an interactive Opus 5.5 session using `/doctor prompt-audit` with no path argument so it checks `~/.claude/CLAUDE.md`, project `CLAUDE.md`, `.claude/rules/`, and skills together.
3. Run `/skill-doctor` in an interactive session to audit token overhead and unused skills across your setup.
4. Check `.claude/hooks/current-task.mjs` in `claude-cli-browser-terminal` to ensure its injected task/timer prompt does not pressure Claude into offering status or choice menus during pure Q&A turns.
5. Re-enable your `skillOverrides` or `disableBundledSkills` setting afterward if you had disabled bundled skills to save startup context.
6. Test the updated rules against your two real failure prompts (the DCDCDC question and the unread todo dashboard state) to confirm zero unverified proposals.

## 4. Further Suggestions for Long-Term Maintenance

- Move domain-specific or directory-specific rules out of global `~/.claude/CLAUDE.md` into project `CLAUDE.md` files or path-scoped `.claude/rules/*.md` files with `paths:` YAML frontmatter so they load on demand instead of on every turn.
- Remember that `@path` imports in `CLAUDE.md` always expand at session startup and do not save startup context tokens; use plain markdown file pointers (without `@`) or skills for on-demand loading.
- Move hard safety boundaries (such as blocking `git push` or destructive flags) out of markdown and into `settings.json` deny rules or `PreToolUse` hooks for deterministic enforcement.
