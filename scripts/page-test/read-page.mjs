// Ad hoc check for docs/icebox-task-references/automated-page-tests.md: opens the test server's page in a visible
// Chrome and prints what the reply pane shows, as one JSON line. It sends nothing to claude.
// Needs the test server from phase-0-spawn-server.mjs on port 7683, with no other tab attached.
import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({ channel: "chrome", headless: false, slowMo: 250, defaultViewport: null });
const page = (await browser.pages())[0];
await page.goto("http://localhost:7683");
// Either the reply pane fills, or the server refuses this tab and the status line says why.
await page.waitForFunction(
  () => {
    const status = document.getElementById("reply-status").textContent;
    return status.includes("another tab") || !document.querySelector("#reply .empty");
  },
  { timeout: 30000 },
);
const seen = await page.evaluate(() => ({
  status: document.getElementById("reply-status").textContent,
  turnLabel: document.getElementById("turn-label").textContent,
  states: [...document.querySelectorAll("#reply .state")].map((e) => e.textContent),
  prompts: [...document.querySelectorAll("#reply .prompt")].map((e) => e.innerText),
  replyText: document.getElementById("reply").innerText,
}));
console.log(JSON.stringify(seen));
await browser.close();
