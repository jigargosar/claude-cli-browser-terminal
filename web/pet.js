// A sheep in the reply pane's bottom-left corner. It says the lines that the mod in docs/spikes/turn-step-pieces strips
// from Claude's replies. The bubble fades in, stays a while, and fades out.
const SHOW_MS = 8000;

const pet = document.createElement("div");
pet.id = "pet";
pet.innerHTML = '<span class="pet-sheep" aria-hidden="true">🐑</span><span class="pet-bubble" role="status"></span>';
document.getElementById("reply-pane").append(pet);
const bubble = pet.querySelector(".pet-bubble");

let timer = null;
export const say = (text) => {
  bubble.textContent = text;
  pet.classList.add("talking");
  clearTimeout(timer);
  timer = setTimeout(() => pet.classList.remove("talking"), SHOW_MS);
};
