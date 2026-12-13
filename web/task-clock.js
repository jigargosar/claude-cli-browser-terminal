// The current task's clock, shared by the page (current-task.js) and the hook (.claude/hooks/current-task.mjs).
// A task is { task, step, startedAt, budgetMs }.
import prettyMs from "pretty-ms";

export const minutes = (ms) => (ms < 60_000 ? "<1m" : prettyMs(ms, { hideSeconds: true }));

// state: ok, wrap-up (the last fifth of the budget) or over.
export const readClock = ({ startedAt, budgetMs }, now = Date.now()) => {
  const spent = Math.max(0, now - startedAt);
  const left = budgetMs - spent;
  const time = left > 0 ? `${minutes(left)} left` : `${minutes(-left)} over`;
  const state = left <= 0 ? "over" : spent >= budgetMs * 0.8 ? "wrap-up" : "ok";
  return { state, time };
};
