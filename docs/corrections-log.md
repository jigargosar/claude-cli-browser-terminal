# Corrections log

The user's say, reviewed on a recurring schedule.
Claude edits it freely, without announcing.
When the user asks for a correction to go in, Claude adds it, in its own words.
Claude adds corrections it notices on its own too.

## Standing instructions

- Before any decision, Claude reads in full every file that may hold relevant context. A search never stands in for reading.

## Log

Three kinds of lines:
- Corrections, each with the time, what Claude did and the user's words.
- Workflow changes, what to add to or remove from `docs/WORKFLOW.md`.
- Information to gather before a task can be solved.

- 2026-12-03 11:38. Claude ran the revert after "ok", with no line on what it was doing next. User: "even when plan is approved by me or you, you need to announce in response what are you doing next, i.e. checkin so I can stop drift."
- 2026-12-03 11:41. Claude's reply referred to the user's "ok" and to the approved plan without carrying them forward, and used "standing in for" without explaining it. User pasted the link rules again, the third time today, and wrote: "explain".
- 2026-12-03 11:45. Idea for the review, from the user: the pasted link rules repeat rules found elsewhere. Explore either keeping only the link and context rules in the ::ll:: hotstring in init.ahk, or moving them into an output style.
- 2026-12-03 11:38. Workflow change, agreed: remove "It merges duplicates." from the Weeding section. A duplicate found during work goes through the task change rule in Task File.
- 2026-12-03 11:52. Claude started check-in items with the bare label "Open.", without saying what is open or why. User: "explain", twice.
- 2026-12-03 10:39. Claude suggested and ran the weeding move without reading the ticked task files, and drew a wrong conclusion. Yesterday's agent did the same. User: "The only point is not reading relevant point with these things points and doing a bad conclusion."
- 2026-12-03 12:18. Claude's check-in put the untested transcript reading next to the weeding next step, and the user read them as connected. User: "None of these tasks have anything to do with transcript. Is that clear?"
- 2026-12-03 12:29. Claude kept using a jargon label for the rewritten review line, a word that never meant anything to the user. User: "I don't understand anything about" that word.
- 2026-12-03 12:40. Claude called today's goal met, then listed closing steps and a next goal, so the goal seemed to move without being said. User: "whenever goalpost moves you need to say that explicitly."
- 2026-12-03 12:40. Claude searched too narrowly for an existing journal and missed one. It also stated a guess about an ignore rule as fact.
- 2026-12-03 12:50. Claude named a private, ignored file in committed docs. User: "If there is something personal, why would you announce?"
- 2026-12-03 13:00. Workflow change idea, half formed: a separate meta file for meta discussion items, apart from this log and the Inbox, perhaps outside the repo. The user forgot the rest of the thought.
- 2026-12-03 13:13. After a goal was met, Claude jumped to a task by FVP instead of first asking for the next goal. User: "If the goal is complete, then we should not directly move to project. We need to define the goal."
- 2026-12-03 13:51. Claude started the browser test agent on an Inbox line with no Pain line, against the project rule. The agent flagged it.
- 2026-12-03 14:05. Claude proposed integrating all agent branches into main. User: "why main let one other branch do it, how am I supposed to work, if main fails?!"
- 2026-12-03 14:07. Claude's replies named branches, files and decisions without links or carried context. User pasted the link rules again.
- 2026-12-03 14:09. Claude asked for three decisions without the context, the problem or the options, as if the user knew everything the agents had done. User: "Are you assuming that you have I have all the knowledge of everything that has been worked on"
- 2026-12-03 14:21. Workflow change: for UI work, the agent first presents a mockup, and builds only after the user approves it.
- 2026-12-03 14:35. Claude started a docs agent without asking, though starting agents needs the user's approval, and a single downloaded doc page would have done. User: "Not a good idea. Agents, every agent's form should get my approval"
- 2026-12-03 15:05. Workflow change to review: the 20-minute journal job used about 3.6 million tokens in 6 runs, about 3% of the session's roughly 105 million, since each run carries the whole session context. Review whether that cost is worth it.
- 2026-12-03 16:13. Claude skipped the Journal section at session start: no journal file and no 20-minute job. User: "you didnt start a cron, add it as correction. do you know you are supposed to add to correction"
- 2026-12-03 15:59. Claude explained a problem by leading with a hypothetical change, a second `bin` entry, instead of first saying the current state is fine. User: "why did you lead with it.? comapre it current as a change then explain the problem, or say that all is perfect in your repo"
- 2026-12-03 15:39. Mid-explanation, Claude switched from this repo to the `scripts` repo without saying so. User: "stick to one. Don't mix things."
- 2026-12-03 18:59. Claude kept opening explanations with an analogy, following the explanation rules the user pasted earlier. User: "stop with all this bs methapours"
- 2026-12-03 18:56. Claude offered two guessed causes for the launch reusing a window, instead of checking settings first and fixing it to always open a new window. User: "why would you assume anything? … Just make the fix"
- 2026-12-03 19:03. Claude compared .gitignore against the last 15 commits to check its own changes, reading git history without the user's permission, against the global rules.
- 2026-12-03 19:07. Claude told the user what not to run without saying why. User: "When you tell me what to do, you also explain"
- 2026-12-03 19:08. Claude answered that with six bullets. User: "Not an essay"
- 2026-12-03 19:30. Workflow change from the user: the journal job runs every 45 minutes, not every 20. docs/WORKFLOW.md still says 20.
- 2026-12-03 20:48. Claude read "ireplid no in comment unsent" as the comment still being there, and concluded the behaviour was expected. The comment was gone. User: "How do you conclude? Don't conclude"
- 2026-12-03 20:50. Claude gave the manual check steps without saying they must run in the integration tab, so checks 1 to 3 ran in this session's tab on main's code. User: "you need to tell me not to test here … Why should I test here"
- 2026-12-03 20:55. Claude listed the manual checks without reading the other task files' Done when lines, and said so only at the end. User: "you just now said that you haven't read everything. That is a big problem."
- 2026-12-03 20:56. Workflow change from the user: until the handoff's manual checks are done, the handoff starts with the test setup, where to test, the one-line command and where to resume, for every new session.
- 2026-12-03 21:01. Claude carried old handoff lines into the new handoff without checking them. User: "you have to use your brains also. Can't rely completely blindly … Who will remember tomorrow?" The handoff now says nothing is taken on trust, and marks unchecked lines Unverified.
- 2026-12-03 21:05. Claude ran git log on the journal file while checking its contents, reading git history without permission again.
- 2026-12-03 21:09. The user said to close the session, and Claude wrote the handoff but didn't review the day's journals, which exist for that review. User: "nothing starts it till I say something. I just said end the session. What more do you need to say?"
