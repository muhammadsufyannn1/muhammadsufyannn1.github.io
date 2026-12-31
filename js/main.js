// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Phone menu ----------
const header = document.getElementById("header");
const menuButton = document.getElementById("menu-button");

function setMenu(open) {
  header.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  document.getElementById("menu-label").textContent = open ? "Close" : "Menu";
}
menuButton.addEventListener("click", () => setMenu(!header.classList.contains("open")));
// Close it after a link is chosen, after a tap outside, or with the Escape key.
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

// ---------- Order demo ----------
// The dishes and prices are in index.html. This counts them and writes the message.
const dishes = [...document.querySelectorAll("#demo li")];
const orderText = document.getElementById("order-text");
const orderLink = document.getElementById("order-link");
const rupees = (amount) => "Rs " + amount.toLocaleString("en");
const countOf = (dish) => Number(dish.querySelector("output").textContent);

function writeOrder() {
  const chosen = dishes.filter((dish) => countOf(dish) > 0);
  orderLink.hidden = chosen.length === 0;
  if (chosen.length === 0) {
    orderText.textContent = "Nothing here yet. Add a dish and your order is written out in this message.";
    return;
  }

  let total = 0;
  const lines = chosen.map((dish) => {
    const cost = countOf(dish) * Number(dish.dataset.price);
    total += cost;
    return `${countOf(dish)} x ${dish.dataset.name} = ${rupees(cost)}`;
  });
  const message = ["Assalam o alaikum Karara, I would like to order:", "", ...lines, "", `Total: ${rupees(total)}`].join("\n");
  orderText.textContent = message;
  orderLink.href = "https://wa.me/?text=" + encodeURIComponent(message);
}

for (const dish of dishes) {
  dish.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const next = countOf(dish) + Number(button.dataset.step);
    dish.querySelector("output").textContent = Math.min(20, Math.max(0, next));
    writeOrder();
  });
}
writeOrder();

// ---------- Tools: open one, close the others, show its picture ----------
const toolButtons = [...document.querySelectorAll("#tools h3 button")];

function openTool(chosen) {
  for (const button of toolButtons) {
    const open = button === chosen;
    button.setAttribute("aria-expanded", String(open));
    document.getElementById(button.getAttribute("aria-controls")).hidden = !open;
    document.getElementById("shot-" + button.dataset.shot).hidden = !open;
  }
}
for (const button of toolButtons) button.addEventListener("click", () => openTool(button));
openTool(toolButtons[0]);

// ---------- Contact form ----------
// Without JavaScript the browser checks the fields and Formspree shows its own page.
const form = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const sendButton = form.querySelector("button");
const fields = [...form.querySelectorAll(".field input, .field textarea")];
const emptyMessages = {
  name: "Please write your name.",
  email: "Please write your email, so I can reply.",
  message: "Please write a line about your business.",
};

form.noValidate = true; // we show our own messages instead of the browser's

// The message in the bubble is exactly what is sent.
function writeMessage() {
  const answers = new FormData(form);
  return ["Hi Sufyan,", `I need ${answers.get("need")}.`, answers.get("message").trim(), answers.get("name").trim()]
    .filter(Boolean)
    .join("\n\n");
}

function showMessage() {
  document.getElementById("preview-subject").textContent = "I need " + new FormData(form).get("need");
  document.getElementById("preview-text").textContent = writeMessage();
}
form.addEventListener("input", showMessage);
showMessage();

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

  const answers = new FormData(form);
  answers.set("message", writeMessage());

  sendButton.disabled = true;
  sendButton.textContent = "Sending";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: answers,
      headers: { Accept: "application/json" },
    });
    // Only say "sent" when Formspree confirms it.
    if (!response.ok) throw new Error("Formspree answered " + response.status);
    form.reset();
    showMessage();
    formStatus.dataset.state = "sent"; // only sets the colour of the message
    formStatus.textContent = "Your message was sent. Thank you.";
  } catch {
    // The text stays in the form, so nothing has to be typed again.
    formStatus.dataset.state = "failed";
    formStatus.textContent = "Your message was not sent. Please try again, or email me at msufyannn1@gmail.com.";
  }
  sendButton.disabled = false;
  sendButton.textContent = "Send message";
});
