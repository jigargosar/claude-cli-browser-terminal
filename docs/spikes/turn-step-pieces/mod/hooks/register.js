// Spike: a reply line for the pet. When the first line of a reply's text is `⟦pet: <text>⟧`, the line is stripped
// before it reaches the screen and the transcript, and <text> is posted to ccw, whose page shows it in the pet's bubble.
// The hook loops over the turn.step stream itself instead of yield* next(e), so each piece passes through this code
// before it is yielded on. It also logs every piece and the finished result to pieces.json.
const LOG = "C:/Users/jigar/projects/claude-cli-browser-terminal/docs/spikes/turn-step-pieces/pieces.json";
const MARKER = /^⟦pet:\s*(.*?)⟧\s*$/;

let step = 0;
const steps = [];

const post = async ($, text) => {
  const url = await $.env.get("CC_WEB_SESSION_URL");
  if (!url) return;
  $.http
    .fetch(url + "/pet", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) })
    // The pet misses one line. The log line says why.
    .catch((err) => $.ui.log("pet post failed: " + err));
};

export function register(on) {
  on("turn.step", async function* ($, e, next) {
    const record = { step: step++, eventKeys: Object.keys(e), pieces: [] };
    steps.push(record);
    const source = next(e);
    const stream = source[Symbol.asyncIterator] ? source[Symbol.asyncIterator]() : source;
    // Pieces held back from the first text piece until the first line's end, to decide whether it is a marker.
    // Only the main conversation's replies are checked.
    let held = e.agentId === undefined ? [] : null;
    let line = "";
    // Yields the held pieces. A marker line's text is blanked, so the pieces' refs stay in order.
    async function* release() {
      const marker = MARKER.exec(line.split("\n")[0]);
      if (marker) await post($, marker[1]);
      let cut = marker ? line.indexOf("\n") + 1 || line.length : 0;
      for (const piece of held) {
        if (piece.kind === "text" && cut > 0) {
          const drop = Math.min(cut, piece.text.length);
          cut -= drop;
          yield { ...piece, text: piece.text.slice(drop) };
        } else yield piece;
      }
      held = null;
    }
    let r = await stream.next();
    while (!r.done) {
      const piece = r.value;
      record.pieces.push(piece);
      if (held && (held.length > 0 || piece.kind === "text")) {
        held.push(piece);
        if (piece.kind === "text") line += piece.text;
        if (line.includes("\n")) yield* release();
      } else yield piece;
      r = await stream.next();
    }
    if (held) yield* release();
    record.result = r.value;
    await $.fs.write(LOG, JSON.stringify(steps, null, 2));
    return r.value;
  });
}
