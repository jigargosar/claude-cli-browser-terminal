# Known rules to clean up

- Each rule is copied word for word. The original stays unchanged until its edit is approved.

## Delete

1. Self-contained replies
    - Rule: Every reply is self-contained. Every anaphor and cataphor has its antecedent in the same reply. An exophoric reference, to a file or an earlier message, carries its content inline. No ellipsis in quoted content.
    - Source: [global CLAUDE.md](~/.claude/CLAUDE.md), section "THINGS TO ENSURE BEFORE RESPONDING"
    - Why: the reply rules already say this. Sessions outside ccw would lose it.

## Fix

2. Answer first, then stop
    - Rule: User message contains a question, anywhere: answer first, before any tool call, completely, from what you already know. Then STOP.
        - When your answer is recall or inference: offer, in a few words, to dig further.
    - Source: [global CLAUDE.md](~/.claude/CLAUDE.md), section "THINGS TO ENSURE BEFORE RESPONDING"
    - Fix: stop only when the message asks for no work.
3. Label guesses and recall
    - Rule: Word inference, recall and unverified claims as what they are. Never as fact.
    - Source: [global CLAUDE.md](~/.claude/CLAUDE.md), section "THINGS TO ENSURE BEFORE RESPONDING"
    - Fix: use a word or two, not an extra sentence.
4. No changes outside the project
    - Rule: Never change a file outside the project. Put the change on the clipboard, and say which file it goes in and why.
    - Source: [project CLAUDE.md](CLAUDE.md), section "How we work"
    - Fix: allow an edit the user directly asks for.
5. Ask in ALL CAPS before deleting
    - Rule: Before deleting anything, or any change that can't be undone, ask the user in ALL CAPS and wait. Git can't undo changes to a git-ignored file or a file outside the repo. Config files in use are never deleted.
    - Source: [project CLAUDE.md](CLAUDE.md), section "Working in this repo"
    - Fix: don't ask again when the user named the exact thing to delete.
6. Link every mention
    - Rule: Link every mention, including repeats. Every sentence that refers to a file, a part of a file or a task carries a link.
    - Source: [reply rules](reply-rules.mjs)
    - Fix: link the first mention in each list item or paragraph.

## Keep

7. No git history without permission
    - Rule: Never look at git history. It causes uncoverable bias. Ask for permission.
    - Source: [global CLAUDE.md](~/.claude/CLAUDE.md), section "Git"
8. Who picks the task
    - Rule: The user says what to work on, in chat. With nothing named, Claude picks from `docs/todo.md` and says which.
    - Source: [project CLAUDE.md](CLAUDE.md), section "How we work"
9. Offer a clip
    - Rule: When the user has to do something by hand, offer a clip.
    - Source: [project CLAUDE.md](CLAUDE.md), section "How we work"
10. Name a task by its short name
    - Rule: Name a task by its short name, linked to its line in the task list file.
    - Source: [reply rules](reply-rules.mjs)
11. Number every list
    - Rule: Lists are numbered, so the reader can answer an item by its number.
    - Source: [reply rules](reply-rules.mjs)
