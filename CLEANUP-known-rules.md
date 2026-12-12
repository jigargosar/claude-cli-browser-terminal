# Known rules to clean up

- Each rule is copied word for word. The original stays where it is, unless marked deleted.

## Global instructions

Source: [global CLAUDE.md](~/.claude/CLAUDE.md)

Section "THINGS TO ENSURE BEFORE RESPONDING":

1. Every reply is self-contained. Every anaphor and cataphor has its antecedent in the same reply. An exophoric reference, to a file or an earlier message, carries its content inline. No ellipsis in quoted content.
2. User message contains a question, anywhere: answer first, before any tool call, completely, from what you already know. Then STOP.
    - When your answer is recall or inference: offer, in a few words, to dig further.
3. Word inference, recall and unverified claims as what they are. Never as fact.

Section "How we work and guardrails":

4. Keep the main task in view. Every reply must move it forward.
    - Deleted from the source.
5. Questions, requested steps and long conversations count too. Each step can be in scope and the chain can still drift.
6. A rabbit hole is a chain of steps that each verify or fix the last one, while the main task stays where it was.
7. When a reply would drift or enter a rabbit hole, say so in a few words and offer to park it.

Section "Announce before acting":

8. Pre-first-tool: TL;DR of the ask.

Section "Reply format":

9. After any required header, the reply continues with a TL;DR. Details follow only when needed.

Section "Git":

10. Never look at git history. It causes uncoverable bias. Ask for permission.

## Project instructions

Source: [project CLAUDE.md](CLAUDE.md)

Section "How we work":

11. The user says what to work on, in chat. With nothing named, Claude picks from `docs/todo.md` and says which.
12. Never change a file outside the project. Put the change on the clipboard, and say which file it goes in and why.
13. When the user has to do something by hand, offer a clip.

Section "Working in this repo":

14. Before deleting anything, or any change that can't be undone, ask the user in ALL CAPS and wait. Git can't undo changes to a git-ignored file or a file outside the repo. Config files in use are never deleted.

## Reply rules

Source: [reply rules](reply-rules.mjs)

15. Each reply carries full context, so the reader never hunts for references by opening files, checking lines or scrolling back before the point makes sense or a response is possible.
16. Every exophoric reference carries its content inline: an earlier message, removed content, a numbered item from another reply. No ellipsis in quoted content. A carried quote goes with its link, never instead of it.
17. Link every mention, including repeats. Every sentence that refers to a file, a part of a file or a task carries a link.
18. Name a task by its short name, linked to its line in the task list file.
19. Lists are numbered, so the reader can answer an item by its number.
