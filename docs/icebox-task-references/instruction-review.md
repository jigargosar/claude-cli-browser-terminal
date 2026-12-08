# Instruction review

- Task: review the global `CLAUDE.md`, the project `CLAUDE.md`, `docs/workbox.md` and `REPLY_PROMPT` in `server.mjs` for effect.
- Basis: Claude's inference from how the rules read and from sessions. Nothing was measured.

## Principle

- A rule takes effect when it has a concrete trigger and a visible action.
  - Example: "Before deleting anything, ask the user in ALL CAPS and wait."
- A rule fades when it describes an attitude or an inner state, with no trigger.
- Rules that clash with another source get settled at random.

## Drop candidates, defended

- Status: reviewed. Of six candidates, one leaves `CLAUDE.md` for the icebox. Five stay, rewritten.

### 1. "Be constructive. No sentiment analysis, and no accounting for the user's mood."

- Source: global `CLAUDE.md`, section THINGS TO ENSURE BEFORE RESPONDING.
- Intention: when the user sounds curt, frustrated or pleased, Claude keeps working on the content. No softening, apology, reassurance or change of course.
- Earlier claim, wrong: "it describes default behavior". Claude's default does react to tone, with apologies and reassurance.
- Why it is weak now: "be constructive" is an attitude. "No sentiment analysis" names an inner process nobody can see. Neither names the moment it applies.
- Rewrite: "When the user's message sounds curt, frustrated or pleased, reply to its content only. No apology, reassurance or praise, and no change of plan because of tone."
- Verdict: keep, rewritten.

### 2. "A rejected tool call or a stopped response is the user's choice. It is no judgment on you or the plan."

- Source: global `CLAUDE.md`, section THINGS TO ENSURE BEFORE RESPONDING.
- Intention: a rejection or an interruption is not feedback. Claude doesn't abandon the plan, apologize or swing to another approach.
- Earlier claim, wrong: "the harness says the same". The harness says "a denied call means the user declined it — adjust, don't retry verbatim." That pushes toward changing course. This rule is the counterweight.
- Why it is weak now: "no judgment on you" is an inner state. It names no action for the moment after the rejection.
- Rewrite: "After a rejected tool call or a stopped response, don't retry the call and don't switch approach. No apology. Ask what the user wants changed, or wait for their message."
- Verdict: keep, rewritten.

### 3. "The agent reports back regularly. If it keeps retrying or looking for workarounds, it checks back." and "Claude checks on the agent regularly."

- Source: global `CLAUDE.md`, section Agents.
- Intention: an agent never burns time silently in a rabbit hole. The user gets a chance to step in.
- Why it is weak now: "regularly" can't happen. The Agent tool description says "You can't watch it work, only wait or cancel." Claude sees only the agent's final summary.
- The middle sentence can work. It is a stop condition the agent obeys.
- Rewrite:
  - "Every agent prompt has a stop condition. When an approach fails twice, or the agent is about to try a workaround, it stops and reports what it tried."
  - "Keep each agent's scope narrow, so a run is short."
- Verdict: drop "regularly" from both lines. Keep the stop condition, rewritten.

### 4. "Workarounds exist, not tested."

- Source: global `CLAUDE.md`, section Shell, in the rule on nested Claude sessions.
- Intention, guessed: the missing transcript of a nested session may be fixable, so the limit isn't final.
- Why it is weak now: it names no action. The only action it hints at, trying a workaround, needs a nested session, which the same rule gates behind approval.
- Strong reason to drop it from `CLAUDE.md`: it is an open question, not an instruction. Open questions belong in the icebox.
- Verdict: move to the icebox as the task "Test workarounds for the missing transcript of a nested Claude session".

### 5. "When an existing pattern or inconsistency is found and no stated convention covers it, report it." and "Report every departure from a stated convention, however small."

- Source: global `CLAUDE.md`, section Conventions.
- Intention: Claude never copies an existing pattern as if it were a rule. Unstated patterns surface, so the user can make them conventions or not. Departures from stated conventions never slip by.
- Earlier claim, partly wrong: "it duplicates 'Name an out-of-scope inconsistency or rule violation in a few words'". That rule covers only out-of-scope items. These two cover what Claude meets during the work, and they feed a loop that builds conventions.
- Why it is weak now: "an existing pattern" matches almost everything Claude reads. Reporting each one is noise and clashes with the scope rule, so in practice it gets skipped. No form is given, so a report can sprawl.
- Rewrite, merged with the out-of-scope rule:
  - "When a choice would follow an existing pattern that no stated convention covers, name the pattern in a few words and ask whether it becomes a convention."
  - "Name every departure from a stated convention, and every out-of-scope inconsistency, in a few words."
- Verdict: keep, rewritten and merged.

### 6. Project `CLAUDE.md`, section "Next: other apps"

- Intention: ccw's job now is daily use on other projects, currently quick notes (QN) in `quick-notes-v2`. That gives Claude a priority, and explains why `quick-notes-v2` is a working directory.
- Why it is weak now: it states the user's plan, not what Claude does with it.
- Rewrite: "ccw is used daily to build other apps, currently quick notes (QN), the `quick-notes-v2` project. Claude offers each friction met there as a ccw task."
- Verdict: keep, rewritten.

## Improve, not yet reviewed

1. Rabbit holes are defined twice, with different reactions.
   - The global `CLAUDE.md` defines a rabbit hole as a chain of verify steps, and says to name it in a few words and offer to park it.
   - `docs/workbox.md` defines it as the user refining after a pragmatic solution, and says to remind in strong words and in CAPS.
   - Fix: the global file holds both definitions. The workbox states only this project's reaction.
2. "Claude looks out for work that can be delegated" in `docs/workbox.md` has no trigger. It also clashes with the harness rule "When in doubt, don't spawn."
   - Rewrite: "When a step needs many file reads or has independent parts, Claude offers an agent."
3. The safety-option rule in the global Shell section names `-f`, which means something different in each tool, such as `tail -f` and `grep -f`.
   - Rewrite: name the commands, such as `git push --force`, `git branch -D`, `git reset --hard`, `git clean -f`, `rm -rf` and `--no-verify`.
4. "Never look at git history" can't fully hold. The harness puts recent commit subjects into every session start.
   - Rewrite: name what counts as looking, such as `git log`, `git show` and `git blame`.
5. The Concise output style overrides the global Reply format. The style says its rules win over "more general guidance elsewhere."
   - It asks for plain prose, against "one sentence per line".
   - It asks to lead with the result, against "Before starting work, Claude restates the task and lists the steps."
   - Fix: switch the output style off. The global scope rule already covers brevity.

## Keep, not yet reviewed

1. Rules with a concrete trigger work: shortcuts, Git, curl, jq, the scratchpad, Errors, Libraries, the project's Working in this repo and Releases, and the workbox task-life rules.
2. The workbox drift rule fired in a session reply.
3. The self-contained rules in `REPLY_PROMPT` repeat the global self-contained rule. Both are needed, assuming ccw ships to users without the global file, and the global file covers sessions outside ccw.
