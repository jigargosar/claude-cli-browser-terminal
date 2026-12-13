// The current task's clock, shared by the page (current-task.js) and the hook (.claude/hooks/current-task.mjs).
// A task is { task, startedAt, budgetMs }.
import prettyMs from "pretty-ms";

export const minutes = (ms) => (ms < 60_000 ? "<1m" : prettyMs(ms, { hideSeconds: true }));
// 4:59, for a clock that ticks every second.
export const seconds = (ms) => prettyMs(Math.floor(ms / 1000) * 1000, { colonNotation: true });

// state: ok, wrap-up (the last fifth of the budget) or over. format: minutes or seconds.
export const readClock = ({ startedAt, budgetMs }, format = minutes, now = Date.now()) => {
  const spent = Math.max(0, now - startedAt);
  const left = budgetMs - spent;
  const time = left > 0 ? `${format(left)} left` : `${format(-left)} over`;
  const state = left <= 0 ? "over" : spent >= budgetMs * 0.8 ? "wrap-up" : "ok";
  return { state, time };
};
