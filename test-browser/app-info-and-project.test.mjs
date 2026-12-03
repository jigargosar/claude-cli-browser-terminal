// #035 app info (docs/tasks/035-app-info.md): the version label and its panel, written in at build time.
// #032 project indicator (docs/tasks/032-project-indicator.md): the project bar, the tab title and the favicon, from the
// project message server.mjs sends first on connect.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { ROOT, connectMessages, turn, useBrowser } from "./harness.mjs";

const ctx = useBrowser();
const A = turn("a", "Question", "Alpha one is first.");
const read = (file) => readFile(path.join(ROOT, file), "utf8");
// The lines of a markdown file from its "## <title>" heading to the next "## " heading.
const section = (text, title) => {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => l.startsWith(`## ${title}`));
  const end = lines.findIndex((l, i) => i > start && l.startsWith("## "));
  return lines.slice(start + 1, end === -1 ? undefined : end);
};

describe("#035 app info", () => {
  test("the label shows the version; its panel shows the Unreleased notes and README's keys; Esc closes it", async () => {
    const { version } = JSON.parse(await read("package.json"));
    const notes = section(await read("CHANGELOG.md"), "[Unreleased]")
      .filter((l) => l.startsWith("- "))
      .map((l) => l.slice(2));
    // Rows of README's key table, without its head and its separator line.
    const keys = section(await read("README.md"), "Keys").filter((l) => l.startsWith("| ")).slice(1);
    const { page, errors } = await ctx.open(connectMessages(A));
    try {
      expect(await page.$eval("#app-info-button", (b) => b.textContent)).toBe(`v${version}`);
      expect(await page.$eval("#app-info", (p) => p.matches(":popover-open"))).toBe(false);
      await page.click("#app-info-button");
      await page.waitForFunction(() => getComputedStyle(document.getElementById("app-info")).opacity === "1");
      const panel = await page.evaluate(() => ({
        title: document.getElementById("app-info-title").textContent,
        notes: document.getElementById("app-info-unreleased").textContent,
        rows: [...document.querySelectorAll("#app-info-keys tbody tr")].map((r) => r.cells[0].textContent),
        inView: (() => {
          const r = document.getElementById("app-info").getBoundingClientRect();
          return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;
        })(),
      }));
      expect(panel.title).toBe(`ccw ${version}`);
      for (const note of notes) expect(panel.notes).toContain(note.replace(/`/g, ""));
      expect(panel.rows).toHaveLength(keys.length);
      expect(panel.rows).toContain("Alt+J");
      expect(panel.inView).toBe(true);
      await page.keyboard.press("Escape");
      expect(await page.$eval("#app-info", (p) => p.matches(":popover-open"))).toBe(false);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);
});

describe("#032 project indicator", () => {
  const project = { name: "demo-project", path: "C:/work/demo-project", hue: 200 };
  // Where the panes start, and the bar's state.
  const layout = (page) =>
    page.evaluate(() => {
      const bar = document.getElementById("project-bar");
      return {
        terminalTop: document.getElementById("terminal-pane").getBoundingClientRect().top,
        replyTop: document.getElementById("reply-pane").getBoundingClientRect().top,
        barBottom: bar.getBoundingClientRect().bottom,
        known: bar.classList.contains("known"),
        name: document.getElementById("project-name").textContent,
      };
    });

  test("the bar shows the project's name in its color, and the tab title and favicon follow", async () => {
    const { page, errors } = await ctx.open(connectMessages(A, { project }));
    try {
      expect(await layout(page)).toMatchObject({ known: true, name: "demo-project" });
      const shown = await page.evaluate(() => {
        const bar = document.getElementById("project-bar");
        return {
          title: document.title,
          tooltip: bar.title,
          hue: getComputedStyle(document.documentElement).getPropertyValue("--project-hue").trim(),
          color: getComputedStyle(bar).getPropertyValue("--project").trim(),
          icon: decodeURIComponent(document.querySelector('link[rel="icon"]').href),
        };
      });
      expect(shown).toMatchObject({ title: "demo-project · Claude Code", tooltip: "C:/work/demo-project", hue: "200" });
      expect(shown.icon.startsWith("data:image/svg+xml,<svg")).toBe(true);
      expect(shown.icon).toContain(`fill="${shown.color}"`);
      expect(shown.color).toContain("200");
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);

  test("the bar's room is kept before the name comes, so nothing moves when it does; it covers neither pane", async () => {
    const { page, errors } = await ctx.open(connectMessages(A));
    try {
      const before = await layout(page);
      expect(before).toMatchObject({ known: false, name: "" });
      await page.evaluate((project) => window.serverSends({ t: "project", project }), project);
      const after = await layout(page);
      expect(after).toMatchObject({ known: true, name: "demo-project" });
      expect({ terminalTop: after.terminalTop, replyTop: after.replyTop }).toEqual({
        terminalTop: before.terminalTop,
        replyTop: before.replyTop,
      });
      expect(after.barBottom).toBeLessThanOrEqual(Math.min(after.terminalTop, after.replyTop));
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  }, 30_000);
});
