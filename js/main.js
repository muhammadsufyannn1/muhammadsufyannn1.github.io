// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Copy email button ----------
const emailLink = document.getElementById("email-link");
const copyButton = document.getElementById("copy-email");
const copyStatus = document.getElementById("copy-status");
let copyTimer;

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(emailLink.textContent);
    showCopyResult("Copied");
  } catch {
    // Some browsers block the clipboard. Select the text so it can be copied by hand.
    window.getSelection().selectAllChildren(emailLink);
    showCopyResult("Selected, now copy it");
  }
});

function showCopyResult(message) {
  copyButton.textContent = message;
  copyStatus.textContent = message;
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyButton.textContent = "Copy email";
    copyStatus.textContent = "";
  }, 2000);
}

// ---------- Contact form ----------
// Without JavaScript the browser checks the fields and Formspree shows its own page.
const form = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const sendButton = form.querySelector("button");
const fields = [...form.querySelectorAll("input, textarea")];
const emptyMessages = {
  name: "Please write your name.",
  email: "Please write your email, so I can reply.",
  message: "Please write a message.",
};

form.noValidate = true; // we show our own messages instead of the browser's

// Shows a message under the field when something is wrong. Returns true when it is fine.
function checkField(field) {
  let problem = "";
  if (field.value.trim() === "") problem = emptyMessages[field.name];
  else if (!field.validity.valid) problem = "This email looks incomplete. Example: name@example.com";
  document.getElementById(field.id + "-error").textContent = problem;
  field.setAttribute("aria-invalid", String(problem !== ""));
  return problem === "";
}

// Clear an error as soon as it is fixed.
for (const field of fields) {
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") checkField(field);
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sendButton.disabled) return; // already sending
  formStatus.textContent = "";

  const wrong = fields.filter((field) => !checkField(field));
  if (wrong.length > 0) return wrong[0].focus();

  sendButton.disabled = true;
  sendButton.textContent = "Sending";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    // Only say "sent" when Formspree confirms it.
    if (!response.ok) throw new Error("Formspree answered " + response.status);
    form.reset();
    formStatus.textContent = "Your message was sent. Thank you.";
    formStatus.dataset.state = "sent"; // only sets the colour of the message
  } catch {
    // The text stays in the form, so nothing has to be typed again.
    formStatus.dataset.state = "failed";
    formStatus.textContent = "Your message was not sent. Please try again, or email me at msufyannn1@gmail.com.";
  }
  sendButton.disabled = false;
  sendButton.textContent = "Send message";
});

// ---------- Phone menu ----------
const header = document.getElementById("header");
const menuButton = document.getElementById("menu-button");

function setMenu(open) {
  header.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "Close" : "Menu";
}
menuButton.addEventListener("click", () => setMenu(!header.classList.contains("open")));
document.getElementById("menu").addEventListener("click", () => setMenu(false));
document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});

// ---------- Header: underline the section being read ----------
const links = document.querySelectorAll("#menu a");

const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const link = document.querySelector(`#menu a[href="#${entry.target.id}"]`);
    if (entry.isIntersecting) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
}, { rootMargin: "-45% 0px -54% 0px" }); // a thin line across the middle of the screen

links.forEach((link) => observer.observe(document.querySelector(link.getAttribute("href"))));

// ---------- Header: lighter at the top, page colour once the first block has scrolled away ----------
const hero = document.getElementById("top");
function paintHeader() {
  header.classList.toggle("past", hero.getBoundingClientRect().bottom < header.offsetHeight);
}
paintHeader();
window.addEventListener("scroll", paintHeader, { passive: true });
window.addEventListener("resize", paintHeader);
