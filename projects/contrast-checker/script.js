const SAVE_KEY = "contrast-checker";

// Both colours are kept as "#RRGGBB". Everything on the page is drawn from this object.
let colours = { text: "#14130F", back: "#A9C9B4" };

const $ = (id) => document.getElementById(id);

// "#abc", "abc" and "#aabbcc" are all fine. Returns null when it is not a colour.
function cleanHex(value) {
  let hex = value.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(hex)) hex = [...hex].map((c) => c + c).join("");
  return /^[0-9a-f]{6}$/i.test(hex) ? "#" + hex.toUpperCase() : null;
}

// How bright a colour looks to the eye, from 0 (black) to 1 (white). Formula from WCAG 2.
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function draw() {
  const ratio = contrast(colours.text, colours.back);

  // Round down, so 4.499 is never shown as a passing 4.50.
  $("ratio").textContent = (Math.floor(ratio * 100 + 1e-9) / 100).toFixed(2);
  $("preview").style.color = colours.text;
  $("preview").style.backgroundColor = colours.back;

  for (const cell of document.querySelectorAll("td[data-min]")) {
    const passes = ratio >= Number(cell.dataset.min);
    cell.textContent = passes ? "Pass" : "Fail";
    cell.className = passes ? "" : "fail";
  }

  $("text-picker").value = colours.text.toLowerCase();
  $("back-picker").value = colours.back.toLowerCase();

  try { localStorage.setItem(SAVE_KEY, JSON.stringify(colours)); } catch { /* saving is optional */ }
}

function fillHexFields() {
  for (const name of ["text", "back"]) {
    $(name + "-hex").value = colours[name];
    setError(name, "");
  }
}

function setError(name, message) {
  $(name + "-error").textContent = message;
  $(name + "-hex").setAttribute("aria-invalid", String(Boolean(message)));
}

for (const name of ["text", "back"]) {
  $(name + "-picker").addEventListener("input", (event) => {
    colours[name] = event.target.value.toUpperCase();
    fillHexFields();
    draw();
  });

  $(name + "-hex").addEventListener("input", (event) => {
    const hex = cleanHex(event.target.value);
    if (!hex) return;
    colours[name] = hex;
    setError(name, "");
    draw();
  });

  // Only complain once the person has finished typing.
  $(name + "-hex").addEventListener("change", (event) => {
    if (cleanHex(event.target.value)) event.target.value = colours[name];
    else setError(name, "Use a hex colour like #1f3b31.");
  });
}

$("swap").addEventListener("click", () => {
  colours = { text: colours.back, back: colours.text };
  fillHexFields();
  draw();
});
$("form").addEventListener("submit", (event) => event.preventDefault());

// ---------- Start ----------
try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
  // These pairs were earlier examples, so they are not a choice anyone made.
  const oldExample = ["#F4F1FA #4B2FA8", "#102326 #70E0B9", "#121116 #B3A4E0"].includes(saved.text + " " + saved.back);
  if (!oldExample && cleanHex(saved.text) && cleanHex(saved.back)) colours = saved;
} catch { /* nothing saved yet */ }
fillHexFields();
draw();
