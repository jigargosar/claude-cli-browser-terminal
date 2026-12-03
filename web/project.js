// Which project this tab runs (#032): its name in the project bar at the top of the page and in the tab title, and
// its own color on the bar and the favicon. The server sends the name and a hue from the project path (server.mjs),
// so the same project always gets the same color. base.css draws the bar from --project-hue.
const bar = document.getElementById("project-bar");
const nameEl = document.getElementById("project-name");
const icon = document.querySelector('link[rel="icon"]');

// favicon.svg with the terminal half in the project's color, so tabs differ before their titles are read.
const favicon = (color) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <clipPath id="r"><rect width="32" height="32" rx="6"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="16" height="32" fill="${color}"/>
    <rect x="16" width="16" height="32" fill="#f4ecd8"/>
  </g>
  <path d="M4 11l5 5-5 5" fill="none" stroke="#16181d" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M20 11h8M20 16h8M20 21h5" stroke="#3b2f22" stroke-width="2.5" stroke-linecap="round"/>
</svg>`)}`;

export const show = ({ name, path, hue }) => {
  document.documentElement.style.setProperty("--project-hue", hue);
  nameEl.textContent = name;
  bar.title = path;
  bar.classList.add("known");
  document.title = `${name} · Claude Code`;
  // The color as the bar computes it, so the favicon and the bar always match.
  icon.href = favicon(getComputedStyle(bar).getPropertyValue("--project").trim());
};
