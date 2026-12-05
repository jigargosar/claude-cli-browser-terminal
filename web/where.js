// The smoke: on every switch into this tab, the reply pane names the project, the worktree and branch, and the
// session, then fades fast. Names and colors that stay put get tuned out, so this interrupts on purpose
// (docs/workbox.md). The server sends where the session works (server.mjs, updateWhere).
const smoke = document.getElementById("smoke");
let where = null;

export const set = (next) => {
  where = next;
};

const line = (className, text) => {
  const el = document.createElement("div");
  el.className = className;
  el.textContent = text;
  return el;
};

const puff = () => {
  if (!where) return;
  const place = [where.worktree && `worktree ${where.worktree}`, where.branch].filter(Boolean).join(" · ");
  smoke.replaceChildren(
    line("project", where.project),
    ...(place ? [line("place", place)] : []),
    ...(where.title ? [line("title", where.title)] : []),
  );
  // A quick second switch restarts the fade.
  smoke.classList.remove("puff");
  void smoke.offsetWidth;
  smoke.classList.add("puff");
};

// Only a switch into the tab. A reload or a window switch within the same tab shows nothing.
document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && puff());
