// The dotting page. The server owns the state and saves every dot at once (server.mjs). The page only shows it.
const $ = (id) => document.getElementById(id);
let current = null;
let busy = false;

const call = async (url, data) => {
  const res = await fetch(url, data ? { method: "POST", body: JSON.stringify(data) } : undefined);
  if (!res.ok) {
    const text = await res.text();
    document.body.innerHTML = `<pre style="padding:2rem;white-space:pre-wrap">${text.replace(/</g, "&lt;")}</pre>`;
    throw new Error(text);
  }
  return res.json();
};

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const taskHtml = (t, role) => `
  <span class="dot"></span>
  <p class="role">${role}, #${t.id}</p>
  <p class="pain">${escape(t.pain)}</p>
  <div class="details">${t.details || '<p class="none">No details yet.</p>'}</div>`;

const draw = (s) => {
  current = s;
  $("undo").disabled = !s.canUndo;
  $("track").innerHTML = (s.dots ?? [])
    .map((d, i) => `<span class="${[d, i + 1 === s.position && !s.done ? "now" : ""].join(" ")}"></span>`)
    .join("");
  if (s.empty) {
    document.body.classList.add("finished");
    $("count").textContent = "";
    $("end-pain").textContent = "The Task List has no open tasks.";
    return;
  }
  if (s.done) {
    document.body.classList.add("finished");
    $("count").textContent = `All ${s.total} tasks seen`;
    $("end-pain").textContent = `#${s.held.id}: ${s.held.pain}`;
    return;
  }
  document.body.classList.remove("finished");
  $("count").textContent = `Task ${s.position} of ${s.total}`;
  $("held").innerHTML = taskHtml(s.held, "Last dot");
  $("next").innerHTML = taskHtml(s.next, "New task");
  const nextDot = $("next").querySelector(".dot");
  $("chain").style.setProperty("--chain-end", `${nextDot.offsetTop + $("next").offsetTop + 12}px`);
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// A dot fills first, then both tasks fade to the next pair.
const answer = async (dot) => {
  if (busy || !current || current.done) return;
  busy = true;
  const saving = call("/api/answer", { id: current.next.id, dot });
  if (dot) { $("next").classList.add("picked"); await wait(260); }
  $("held").classList.add("fading"); $("next").classList.add("fading");
  const [s] = await Promise.all([saving, wait(200)]);
  $("next").classList.remove("picked");
  draw(s);
  window.scrollTo({ top: 0 });
  $("held").classList.remove("fading"); $("next").classList.remove("fading");
  busy = false;
};

const undo = async () => {
  if (busy || !current?.canUndo) return;
  busy = true;
  draw(await call("/api/undo", {}));
  busy = false;
};

$("yes").addEventListener("click", () => answer(true));
$("no").addEventListener("click", () => answer(false));
$("undo").addEventListener("click", undo);
document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === "k" || k === "y") answer(true);
  if (k === "j" || k === "n") answer(false);
  if (k === "z") undo();
});
window.addEventListener("resize", () => current && !current.done && draw(current));

draw(await call("/api/state"));
