# Sheep pet

Built as a spike in `docs/spikes/turn-step-pieces/`, then removed on 2026-12-02 because it took too much time.
The code is in commits 7dfe926 and 225e80c.

## What it did

- A sheep sat in the reply pane's bottom-left corner. A speech bubble showed one line per reply.
- Claude made it speak by starting a reply with one line of the form `⟦pet: <text>⟧`.
- A mod stripped that line before it reached the screen and the transcript. It then posted `<text>` to ccw.
- The server broadcast the text to the page as a `pet` socket message, and the bubble faded in.
- The job given to the sheep: flag sidetracks from the focus the user named.

## Pieces

- Mod: a `turn.step` hook in `docs/spikes/turn-step-pieces/mod/hooks/register.js`.
    - It looped over the `next(e)` stream itself, instead of `yield* next(e)`, so each piece passed through it before being yielded on.
    - It held back pieces from the first text piece until the first line ended. Then it checked that line against `/^⟦pet:\s*(.*?)⟧\s*$/`.
    - On a match it blanked the line's text in the held pieces, so the pieces' order stayed intact.
    - Only main-conversation replies were checked. A step with `e.agentId` set passed through untouched.
    - It read `CC_WEB_SESSION_URL` with `$.env.get` and posted with `$.http.fetch` to `<session url>/pet`.
    - It also logged every piece and the finished result to `pieces.json`.
- Server: `server.mjs` appended a `<pet>` system prompt only when the mod path was in its arguments. Without the mod, the line would have shown in every reply.
- Server: a `POST <session path>/pet` route broadcast `{ t: "pet", text }`.
- Page: `web/pet.js` added the sheep and bubble, and `say(text)` showed the bubble for a few seconds.

## The prompt

```
<pet>
The reply pane shows a sheep that can say one line per reply. To make it speak, start the reply with one line of the form ⟦pet: <text>⟧. A mod removes that line before anyone sees the reply, and <text> appears in the sheep's speech bubble.

- The focus is what the user last named as the focus, in their own words. With none named, there is no focus and no pet line.
- When the user's message doesn't serve the focus, the reply starts with: ⟦pet: Sidetrack: <what>. Inbox it?⟧
- Otherwise the reply has no pet line.
</pet>
```

## Seen in use

- Claude followed the sidetrack rule when the user named a focus with `focus: <text>`.
- `pieces.json` logged the finished result's `answer` with the pet line still in it. The hook returned `r.value` unchanged, so only the streamed pieces were stripped.
