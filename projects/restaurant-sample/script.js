// ---------- Change these for a real restaurant ----------
const RESTAURANT = "Karara";
const WHATSAPP = ""; // the restaurant's number like 923001234567. Empty: WhatsApp asks who to send it to.
const OPENS = 12;    // 12 noon
const CLOSES = 2;    // 2 at night

// "photo" is a file in the images folder, without ".webp"
const MENU = [
  { id: "double",   type: "Burgers", photo: "double-smash",   name: "Double smash burger",  about: "Two patties, double cheese, crisps",  price: 690 },
  { id: "patty",    type: "Burgers", photo: "crispy-patty",   name: "Crispy patty burger",  about: "Cucumber, tomato and white sauce",    price: 350 },
  { id: "quarter",  type: "Broast",  photo: "quarter-broast", name: "Leg broast",           about: "Four legs with fries and red sauce",  price: 890 },
  { id: "full",     type: "Broast",  photo: "full-broast",    name: "Broast basket",        about: "Eight pieces, enough for a family",   price: 1950 },
  { id: "shawarma", type: "Rolls",   photo: "shawarma",       name: "Chicken shawarma",     about: "Grilled chicken, pickles and salad",  price: 320 },
  { id: "pizza",    type: "Pizza",   photo: "pizza",          name: "Tomato cheese pizza",  about: "Fresh tomato and basil, medium",      price: 1150 },
  { id: "fries",    type: "Sides",   photo: "masala-fries",   name: "Garlic herb fries",    about: "Hot, salty and full of garlic",       price: 200 },
  { id: "drink",    type: "Sides",   photo: "cold-drink",     name: "Cold drink",           about: "Large, with ice",                     price: 120 },
  { id: "tray",     type: "Deals",   photo: "tray-deal",      name: "The tray deal",        about: "Crispy patty burger, fries and drink", price: 590 },
];
// --------------------------------------------------------

const SAVE_KEY = "karara-order";
const $ = (id) => document.getElementById(id);
const rupees = (amount) => "Rs " + amount.toLocaleString("en");

let order = {};      // how many of each item, like { zinger: 2 }
let shownType = "All";

try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
  for (const item of MENU) if (Number.isInteger(saved[item.id]) && saved[item.id] > 0) order[item.id] = saved[item.id];
} catch { /* nothing saved yet */ }

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function makePhoto(name, width, height) {
  const image = new Image(width, height);
  image.loading = "lazy";
  image.alt = ""; // the dish name is written right next to it
  image.src = `images/${name}.webp`;
  return image;
}

// ---------- Menu ----------
function drawFilters() {
  const types = ["All", ...new Set(MENU.map((item) => item.type))];
  const photoOf = (type) => (type === "All" ? "burger-cutout-small" : MENU.find((item) => item.type === type).photo);
  $("filters").replaceChildren(...types.map((type) => {
    const button = make("button");
    button.type = "button";
    button.append(makePhoto(photoOf(type), 76, 76), type);
    button.setAttribute("aria-pressed", String(type === shownType));
    button.addEventListener("click", () => {
      shownType = type;
      for (const other of $("filters").children) other.setAttribute("aria-pressed", String(other === button));
      drawMenu();
    });
    return button;
  }));
}

function drawMenu() {
  const items = MENU.filter((item) => shownType === "All" || item.type === shownType);
  $("items").replaceChildren(...items.map((item) => {
    const row = make("li");
    const buy = make("div", "buy");
    const stepper = make("div", "stepper");
    stepper.dataset.id = item.id;
    buy.append(make("p", "price", rupees(item.price)), stepper);
    row.append(makePhoto(item.photo, 720, 540), make("h3", "", item.name), make("p", "about", item.about), buy);
    drawStepper(stepper, item);
    return row;
  }));
}

function changeOrder(item, change) {
  const next = Math.min(20, Math.max(0, (order[item.id] || 0) + change));
  if (next) order[item.id] = next;
  else delete order[item.id];
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(order)); } catch { /* saving is optional */ }
  drawOrder();
  $("order-status").textContent = `${item.name}: ${next} in your order`;
}

function drawStepper(box, item, focus) {
  const count = order[item.id] || 0;
  const button = (label, spoken, change, className) => {
    const element = make("button", className, label);
    element.type = "button";
    element.setAttribute("aria-label", spoken);
    element.addEventListener("click", () => {
      changeOrder(item, change);
      drawStepper(box, item, change);
    });
    return element;
  };
  if (count === 0) {
    box.replaceChildren(button("Add", `Add ${item.name}`, 1, "add"));
    if (focus) box.firstChild.focus();
  } else {
    box.replaceChildren(
      button("\u2212", `One less ${item.name}`, -1),
      make("output", "", count),
      button("+", `One more ${item.name}`, 1)
    );
    if (focus) (focus > 0 ? box.lastChild : box.firstChild).focus();
  }
}

// The big buttons in the hero and the deal add one dish and say so.
function connectAddButton(buttonId, itemId) {
  const button = $(buttonId);
  const item = MENU.find((dish) => dish.id === itemId);
  const label = button.textContent;
  let timer;
  button.addEventListener("click", () => {
    changeOrder(item, 1);
    const stepper = document.querySelector(`.stepper[data-id="${itemId}"]`);
    if (stepper) drawStepper(stepper, item);
    button.textContent = `Added, ${order[itemId]} in your order`;
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = label; }, 2000);
  });
}

// ---------- Order ----------
const chosen = () => MENU.filter((item) => order[item.id]);
const total = () => chosen().reduce((sum, item) => sum + item.price * order[item.id], 0);
const way = () => document.querySelector('input[name="way"]:checked').value;

function drawOrder() {
  const items = chosen();
  const count = items.reduce((sum, item) => sum + order[item.id], 0);
  $("order-list").replaceChildren(...items.map((item) => {
    const row = make("li");
    row.append(make("span", "", `${order[item.id]} x ${item.name}`), make("span", "", rupees(item.price * order[item.id])));
    return row;
  }));
  $("total").textContent = $("bar-total").textContent = rupees(total());
  $("bar-count").textContent = `View order (${count})`;
  $("order-empty").hidden = count > 0;
  for (const id of ["order-total", "order-form", "order-bar"]) $(id).hidden = count === 0;
}

function check(id, message) {
  const wrong = $(id).value.trim() === "";
  $(id + "-error").textContent = wrong ? message : "";
  $(id).setAttribute("aria-invalid", String(wrong));
  return !wrong;
}

for (const radio of document.querySelectorAll('input[name="way"]')) {
  radio.addEventListener("change", () => { $("address-box").hidden = way() !== "Delivery"; });
}

$("order-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const nameOk = check("name", "Please write your name.");
  const addressOk = way() !== "Delivery" || check("address", "Please write your address.");
  if (!nameOk) return $("name").focus();
  if (!addressOk) return $("address").focus();

  const lines = [
    `Assalam o alaikum ${RESTAURANT}, I would like to order:`,
    "",
    ...chosen().map((item) => `${order[item.id]} x ${item.name} = ${rupees(item.price * order[item.id])}`),
    "",
    `Total: ${rupees(total())}`,
    `${way()} for ${$("name").value.trim()}`,
  ];
  if (way() === "Delivery") lines.push(`Address: ${$("address").value.trim()}`);

  // A link click works in more browsers than window.open.
  const link = make("a");
  link.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
  link.target = "_blank";
  link.rel = "noopener";
  link.click();
});

// On phones the yellow bar steps aside once the order itself is on screen.
new IntersectionObserver(([entry]) => {
  $("order-bar").classList.toggle("away", entry.isIntersecting || entry.boundingClientRect.top < 0);
}, { rootMargin: "0px 0px -80px 0px" }).observe($("order"));

// ---------- Open now? Always uses the time in Pakistan ----------
const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Karachi" }).format(new Date()));
$("open-now").textContent = hour >= OPENS || hour < CLOSES ? "Open now" : "Closed now, opens at 12 noon";

connectAddButton("hero-add", "double");
connectAddButton("deal-add", "tray");
drawFilters();
drawMenu();
drawOrder();
