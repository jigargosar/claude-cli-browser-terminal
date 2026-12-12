// The current task's clock, shared by the page (current-task.js) and the hook (.claude/hooks/current-task.mjs).
// A task is { task, step, startedAt, usedMs, budgetMs }. startedAt is null while it is paused, and usedMs then holds the
// time spent so far.
import prettyMs from "pretty-ms";

export const minutes = (ms) => (ms < 60_000 ? "<1m" : prettyMs(ms, { hideSeconds: true }));

// state: ok, wrap-up (the last fifth of the budget), over or paused.
export const readClock = ({ startedAt, usedMs, budgetMs }, now = Date.now()) => {
  const spent = usedMs + (startedAt === null ? 0 : Math.max(0, now - startedAt));
  const left = budgetMs - spent;
  const time = left > 0 ? `${minutes(left)} left` : `${minutes(-left)} over`;
  const running = left <= 0 ? "over" : spent >= budgetMs * 0.8 ? "wrap-up" : "ok";
  return { state: startedAt === null ? "paused" : running, time };
};
