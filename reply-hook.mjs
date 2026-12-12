// Runs as claude's SessionStart and Stop hooks, set up in server.mjs.
// - SessionStart: prints the reply rules, which claude code adds to claude's context.
// - Stop: checks the finished reply's file references. Claude gets one chance to correct them.
// Only what can be checked against the disk is checked. A whole-file link that should name lines passes.
import { readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { text } from "node:stream/consumers";
import { globbySync } from "globby";
import { marked } from "marked";
import { REF } from "./file-ref-pattern.mjs";
import { REPLY_RULES } from "./reply-rules.mjs";

const input = JSON.parse(await text(process.stdin));

const isFile = (abs) => statSync(abs, { throwIfNoEntry: false })?.isFile() ?? false;

// Like resolveRef in server.mjs: a path from the folder, else a name that ends exactly one project path.
let projectFiles = null;
const findFile = (ref) => {
  const abs = path.resolve(input.cwd, ref.replace(/^~(?=[\\/])/, homedir()));
  if (isFile(abs)) return abs;
  projectFiles ??= globbySync("**", { cwd: input.cwd, gitignore: true, dot: true, ignore: [".git/**"] });
  const tail = ref.replaceAll("\\", "/").replace(/^\.\//, "");
  const hits = projectFiles.filter((f) => f.endsWith(`/${tail}`));
  return hits.length === 1 ? path.join(input.cwd, hits[0]) : null;
};

const linkProblem = (href) => {
  const m = [...href.matchAll(REF)][0];
  // A web link, or a target that is no file reference.
  if (m?.[0] !== href) return null;
  const file = findFile(m[1]);
  if (!file) return `The link target ${href} is not a file.`;
  const last = Number(m[3] ?? m[2] ?? 0);
  const count = readFileSync(file, "utf8").split("\n").length;
  return last > count ? `The link target ${href} is past the end of the file, which has ${count} lines.` : null;
};

// The text and inline code of one block, in order. Link text is linked already, so links are left out.
const leavesOf = (tokens) =>
  tokens.flatMap((t) => {
    if (t.type === "link" || t.type === "image") return [];
    if (t.tokens) return leavesOf(t.tokens);
    return t.type === "text" || t.type === "codespan" ? [t] : [];
  });

// The files one block names without a link. Text in quotation marks is someone else's words, so it is left alone.
// A quote can span several tokens, e.g. inline code inside it, so quotes are found in the block's whole text.
const QUOTE = /"[^"]*"|“[^”]*”/g;
const unlinkedIn = (tokens) => {
  const leaves = leavesOf(tokens);
  // Quotation marks inside inline code are code. The blanks keep every position the same.
  const prose = leaves.map((t) => (t.type === "codespan" ? t.text.replace(/["“”]/g, " ") : t.text)).join("");
  const quotes = [...prose.matchAll(QUOTE)].map((m) => ({ from: m.index, to: m.index + m[0].length }));
  const found = [];
  let start = 0;
  for (const leaf of leaves) {
    for (const m of leaf.text.matchAll(REF)) {
      const at = start + m.index;
      // Inline code with more than the path is a command or code, not a reference.
      if (leaf.type === "codespan" && m[0] !== leaf.text) continue;
      if (quotes.some((q) => q.from <= at && at < q.to)) continue;
      if (findFile(m[1])) found.push(m[0]);
    }
    start += leaf.text.length;
  }
  return found;
};

// The inline content a block holds, one list per table cell. Containers such as lists hold blocks instead.
const inlineOf = (token) => {
  if (token.type === "table") return [...token.header, ...token.rows.flat()].map((cell) => cell.tokens);
  return token.tokens && ["paragraph", "heading", "text"].includes(token.type) ? [token.tokens] : [];
};

const problemsOf = (reply) => {
  const problems = new Set();
  const skipped = new Set();
  marked.walkTokens(marked.lexer(reply), (token) => {
    if (skipped.has(token)) return;
    // A block quote is someone else's words.
    if (token.type === "blockquote") marked.walkTokens(token.tokens, (inner) => skipped.add(inner));
    else if (token.type === "link") problems.add(linkProblem(token.href));
    else for (const ref of inlineOf(token).flatMap(unlinkedIn)) problems.add(`${ref} is not a link.`);
  });
  problems.delete(null);
  return [...problems];
};

if (input.hook_event_name === "SessionStart") process.stdout.write(REPLY_RULES);

// stop_hook_active: claude is already correcting, so a second miss goes through instead of looping.
if (input.hook_event_name === "Stop" && !input.stop_hook_active) {
  const problems = problemsOf(input.last_assistant_message ?? "");
  if (problems.length) {
    const reason = `<reply-check-failed>
<problems>
${problems.map((p) => `- ${p}`).join("\n")}
</problems>
<what-to-do>
Send the whole reply again with these references corrected, and nothing else changed.
Each file reference is an inline link whose text is a few words of the sentence, and whose target names the lines the sentence is about.
Don't mention this check.
</what-to-do>
</reply-check-failed>`;
    process.stdout.write(JSON.stringify({ decision: "block", reason }));
  }
}
