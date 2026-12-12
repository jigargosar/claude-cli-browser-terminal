// Shared by the page (web/refs.js) and the reply check (reply-hook.mjs), so both see the same references.
// A path with an extension, with an optional drive, ./ or ~/ start, then an optional line or range: `:83`, `:83-90`,
// `#L83`, `#L83-L90`. Not inside a longer word or a URL.
export const REF =
  /(?<![\w@/\\.:-])((?:[A-Za-z]:[\\/]|\.{1,2}[\\/]|~[\\/])?(?:[\w@.-]+[\\/])*[\w@-][\w@.-]*\.[A-Za-z]\w{0,7})(?:(?::|#L)(\d+)(?:-L?(\d+))?)?(?![\w/\\])/g;
