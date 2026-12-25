const SAVE_KEY = "budget-tracker";
const CATEGORIES = {
  expense: ["Food", "Transport", "Bills", "Home", "Fun", "Other"],
  income: ["Salary", "Freelance", "Gift", "Other income"],
};

// Amounts are whole numbers of the smallest unit (paisa, cents).
// 0.1 + 0.2 is 0.30000000000000004 in JavaScript, but 10 + 20 is always 30.
let data = { currency: "PKR", entries: [] };
let lastDeleted = null;
let toastTimer;

const $ = (id) => document.getElementById(id);

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch { /* saving is optional */ }
}

// "1,250.5" becomes 125050. Returns null when it is not a valid amount above zero.
function parseAmount(text) {
  const clean = text.trim();
  if (!/^(\d{1,9}|\d{1,3}(,\d{2,3})+)(\.\d{1,2})?$/.test(clean)) return null;
  const [whole, part = ""] = clean.replaceAll(",", "").split(".");
  const amount = Number(whole) * 100 + Number(part.padEnd(2, "0"));
  return amount > 0 && amount < 1e11 ? amount : null;
}

function money(amount) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: data.currency,
    currencyDisplay: data.currency === "PKR" ? "code" : "symbol",
    minimumFractionDigits: amount % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount / 100);
}

function localDate(daysAgo = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const two = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

function showDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const sum = (type) => data.entries.filter((e) => e.type === type).reduce((total, e) => total + e.amount, 0);

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  // textContent, never innerHTML, so a name like "<b>hi</b>" stays plain text
  if (text !== undefined) element.textContent = text;
  return element;
}

function draw() {
  const income = sum("income");
  const expense = sum("expense");
  $("total-left").textContent = money(income - expense);
  $("total-income").textContent = money(income);
  $("total-expense").textContent = money(expense);
  $("currency").value = data.currency;

  const type = $("filter-type").value;
  const category = $("filter-category").value;
  const shown = data.entries
    .filter((e) => (type === "all" || e.type === type) && (category === "all" || e.category === category))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  $("list").replaceChildren(...shown.map(makeRow));

  $("empty").hidden = shown.length > 0;
  $("sample").hidden = data.entries.length > 0;
  $("empty-text").textContent = data.entries.length
    ? "No entries match these filters."
    : "Nothing here yet. Add your first income or expense, or try it with sample entries.";
}

function makeRow(entry) {
  const row = make("li");
  const info = make("div");
  info.append(
    make("div", "entry-name", entry.name),
    make("div", "entry-meta", `${entry.category}, ${showDate(entry.date)}`)
  );
  const sign = entry.type === "income" ? "+" : "\u2212";
  const button = make("button", "", "Delete");
  button.type = "button";
  button.setAttribute("aria-label", `Delete ${entry.name}`);
  button.addEventListener("click", () => remove(entry));
  row.append(info, make("div", `entry-amount ${entry.type}`, sign + money(entry.amount)), button);
  return row;
}

// ---------- Delete and undo ----------
function remove(entry) {
  data.entries = data.entries.filter((e) => e !== entry);
  lastDeleted = entry;
  save();
  draw();
  $("toast-text").textContent = `Deleted ${entry.name}`;
  $("toast").hidden = false;
  $("undo").focus();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 10000);
}

function hideToast() {
  if ($("toast").contains(document.activeElement)) $("name").focus({ preventScroll: true });
  $("toast").hidden = true;
  lastDeleted = null;
}

$("undo").addEventListener("click", () => {
  if (lastDeleted) data.entries.push(lastDeleted);
  clearTimeout(toastTimer);
  hideToast();
  save();
  draw();
});

// ---------- Add an entry ----------
const chosenType = () => document.querySelector('input[name="type"]:checked').value;

function fillCategories() {
  $("category").replaceChildren(...CATEGORIES[chosenType()].map((name) => new Option(name)));
}

function setError(id, message) {
  $(id + "-error").textContent = message;
  $(id).setAttribute("aria-invalid", String(Boolean(message)));
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("name").value.trim();
  const amount = parseAmount($("amount").value);
  const date = $("date").value;

  setError("name", name ? "" : "Give the entry a name.");
  setError("amount", amount ? "" : "Enter an amount above zero, like 1250 or 99.50.");
  setError("date", date ? "" : "Choose a date.");
  const firstError = document.querySelector('#form [aria-invalid="true"]');
  if (firstError) return firstError.focus();

  data.entries.push({ id: nextId(), type: chosenType(), name, amount, category: $("category").value, date });
  save();
  // Show the new entry even if a filter would hide it.
  $("filter-type").value = "all";
  $("filter-category").value = "all";
  draw();
  $("name").value = "";
  $("amount").value = "";
  $("name").focus({ preventScroll: true });
});

const nextId = () => Math.max(0, ...data.entries.map((e) => e.id)) + 1;

for (const radio of document.querySelectorAll('input[name="type"]')) radio.addEventListener("change", fillCategories);
$("filter-type").addEventListener("change", draw);
$("filter-category").addEventListener("change", draw);
$("currency").addEventListener("change", (event) => {
  data.currency = event.target.value;
  save();
  draw();
});

$("sample").addEventListener("click", () => {
  const rows = [
    ["income", "Landing page for a client", 4500000, "Freelance", 9],
    ["expense", "Electricity bill", 842050, "Bills", 6],
    ["expense", "Groceries", 1265000, "Food", 4],
    ["expense", "Bus card", 150000, "Transport", 3],
    ["expense", "Dinner with friends", 310000, "Fun", 1],
  ];
  data.entries = rows.map(([type, name, amount, category, daysAgo], i) =>
    ({ id: i + 1, type, name, amount, category, date: localDate(daysAgo) }));
  save();
  draw();
});

// ---------- Start ----------
try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
  if (saved && Array.isArray(saved.entries)) data = saved;
} catch { /* nothing saved yet */ }
$("filter-category").append(
  new Option("All categories", "all"),
  ...[...CATEGORIES.expense, ...CATEGORIES.income].map((name) => new Option(name))
);
fillCategories();
$("date").value = localDate();
draw();
