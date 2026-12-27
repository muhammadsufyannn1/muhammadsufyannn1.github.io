/* Thand shop: pages, temperature picker, bag and checkout. No libraries. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const byId = id => PRODUCTS.find(p => p.id === id);
  const rs = n => "Rs " + n.toLocaleString("en-PK");
  const deg = n => (n < 0 ? "−" + -n : n) + "°";
  const range = p => deg(p.lo) + " to " + deg(p.hi);
  const img = f => (window.THAND_IMG && window.THAND_IMG[f]) || "images/" + f;

  /* Small helper to build elements. Text always goes in as text, never as HTML. */
  function el(tag, props = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || (v === false && !k.startsWith("aria-"))) continue;
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true && !k.startsWith("aria-") ? "" : v);
    }
    n.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false));
    return n;
  }

  /* Saved in the browser, so the bag is still there tomorrow. */
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem("thand-" + k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem("thand-" + k, JSON.stringify(v)); } catch { /* private window */ } }
  };
  const list = v => Array.isArray(v) ? v : [];
  let bag = list(store.get("bag")).filter(l => l && byId(l.id) && byId(l.id).sizes.includes(l.size) && Number.isInteger(l.qty) && l.qty > 0 && l.qty < 11);
  let saved = list(store.get("saved")).filter(byId);

  const count = () => bag.reduce((n, l) => n + l.qty, 0);
  const subtotal = () => bag.reduce((n, l) => n + l.qty * byId(l.id).price, 0);
  const delivery = () => !bag.length || subtotal() >= SHOP.freeOver ? 0 : SHOP.delivery;
  const total = () => subtotal() + delivery();

  let toastTimer;
  function toast(text) { const t = $("#toast"); t.textContent = text; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 2600); }

  /* ---------- pieces ---------- */
  const photo = (p, n, sizes, alt, lazy = true) => el("img", {
    /* The first photo comes in two sizes, the closer one in a single size. */
    src: img(n === 1 ? `${p.id}-1-s.webp` : `${p.id}-2.webp`), srcset: n === 1 ? `${img(`${p.id}-1-s.webp`)} 480w, ${img(`${p.id}-1.webp`)} 960w` : null,
    sizes: n === 1 ? sizes : null, width: 960, height: 1280, alt, loading: lazy ? "lazy" : null });
  const price = p => el("span", { class: "price" + (p.was ? " cut" : "") }, el("span", {}, rs(p.price)), p.was ? el("s", {}, el("span", { class: "vh" }, "was "), rs(p.was)) : null);

  function heart(p) {
    const b = el("button", { type: "button", class: "save", "data-save": p.id });
    paintHeart(b); return b;
  }
  function paintHeart(b) {
    const on = saved.includes(b.dataset.save);
    b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", `Save ${byId(b.dataset.save).name}`); b.textContent = on ? "Saved" : "Save";
  }
  function card(p, sizes = "(max-width: 700px) 50vw, 25vw") {
    return el("article", { class: "card" },
      el("a", { href: "#/p/" + p.id },
        el("div", { class: "pic" }, photo(p, 1, sizes, ""), p.one ? null : photo(p, 2, sizes, "")),
        el("h3", {}, p.name), price(p), el("span", { class: "note" }, "Good for " + range(p))),
      heart(p));
  }

  /* ---------- temperature picker ---------- */
  const lines = [
    [1, "Water-in-the-pipes cold. Wear the shawl indoors too."],
    [6, "Proper cold. Start with wool and keep going."],
    [12, "Fine in the sun. Freezing on a motorbike."],
    [18, "One layer by day, two after sunset."],
    [26, "That isn't cold. But since you're here."]
  ];
  let who = store.get("who") === "men" ? "men" : "women";
  function outfitFor(t, w) { return ["outer", "top", "bottom", "feet"].map(l => PRODUCTS.find(p => p.layer === l && p.who.includes(w) && t >= p.lo && t <= p.hi)).filter(Boolean); }
  let shown = "";
  function drawTemp() {
    const t = +$("#slider").value, box = $("#temp"), fit = outfitFor(t, who), key = fit.map(p => p.id).join();
    $("#degrees").textContent = deg(t);
    $("#slider").setAttribute("aria-valuetext", t + " degrees");
    $("#temp-line").textContent = lines.find(l => t <= l[0])[1];
    box.style.setProperty("--heat", Math.round((t + 2) / 28 * 100) + "%");
    $$("[data-who]").forEach(b => b.setAttribute("aria-pressed", b.dataset.who === who));
    if (key !== shown) { shown = key; $("#outfit").replaceChildren(...fit.map(p => card(p, "(max-width: 900px) 42vw, 16vw"))); }
  }
  $("#slider").addEventListener("input", drawTemp);
  $$("[data-who]").forEach(b => b.addEventListener("click", () => { who = b.dataset.who; store.set("who", who); drawTemp(); }));
  for (let t = -2; t <= 26; t += 2) $("#marks").append(el("span", { class: t % 4 ? "minor" : null }, deg(t)));

  /* ---------- home ---------- */
  const fresh = ["trench", "lace-boots", "marl-cardigan", "joggers", "rib-jumper", "chambray-shirt", "light-jeans", "deck-shoes", "field-jacket", "check-trousers"];
  $("#mosaic").append(...fresh.map((id, i) => { const c = card(byId(id), i === 0 || i === 5 ? "(max-width: 700px) 100vw, 50vw" : undefined); if (i === 0 || i === 5) c.classList.add("big", i ? "right" : "left"); return c; }));
  const floor = [["lace-boots", 24, 52], ["belt", 50.6, 30], ["check-trousers", 70, 22], ["sunglasses", 73, 51], ["sweatshirt", 76, 83]];
  floor.forEach(([id, x, y], i) => {
    const p = byId(id), li = el("li", {}, el("a", { href: "#/p/" + id }, el("span", {}, p.name), price(p)));
    const pin = el("a", { class: "pin", href: "#/p/" + id, style: `left:${x}%;top:${y}%`, "aria-label": `${p.name}, ${rs(p.price)}` }, el("span", {}, String(i + 1)));
    const mark = on => () => { pin.classList.toggle("on", on); li.classList.toggle("on", on); };
    [pin, li].forEach(n => { n.addEventListener("mouseenter", mark(true)); n.addEventListener("mouseleave", mark(false)); });
    $("#pins").append(pin); $("#floor-list").append(li);
  });

  /* ---------- shop pages ---------- */
  const SECTIONS = {
    all: ["Everything", () => true], women: ["Women", p => p.who.includes("women")], men: ["Men", p => p.who.includes("men")],
    shoes: ["Shoes", p => p.type === "Shoes"], sale: ["Sale", p => p.was], saved: ["Saved", p => saved.includes(p.id)]
  };
  const COLD = { any: ["Any weather", () => true], hard: ["Below 5°", p => p.lo < 5], mid: ["5° to 14°", p => p.lo <= 14 && p.hi >= 5], soft: ["Above 14°", p => p.hi > 14] };
  const filters = { type: "All", cold: "any", sort: "new", size: "any" };

  function shopPage(key) {
    const [title, test] = SECTIONS[key], all = PRODUCTS.filter(test);
    const types = ["All", ...new Set(all.map(p => p.type))], sizes = [...new Set(all.flatMap(p => p.sizes))].filter(s => s !== "One size");
    Object.assign(filters, { type: "All", cold: "any", sort: "new", size: "any" });
    const grid = el("div", { class: "grid" }), num = el("p", { class: "num", role: "status" });
    const pick = (label, name, options) => el("label", { class: "pick" }, el("span", {}, label), el("select", { name, onchange: e => { filters[name] = e.target.value; draw(); } }, options.map(([v, t]) => el("option", { value: v }, t))));
    const chips = el("div", { class: "chips", role: "group", "aria-label": "Type" }, types.map(t => el("button", { type: "button", "aria-pressed": t === "All", onclick: e => { filters.type = t; $$("button", chips).forEach(b => b.setAttribute("aria-pressed", b === e.currentTarget)); draw(); } }, t)));
    function draw() {
      let out = all.filter(p => (filters.type === "All" || p.type === filters.type) && COLD[filters.cold][1](p) && (filters.size === "any" || (p.sizes.includes(filters.size) && !p.out.includes(filters.size))));
      if (filters.sort === "low") out = [...out].sort((a, b) => a.price - b.price);
      if (filters.sort === "high") out = [...out].sort((a, b) => b.price - a.price);
      if (filters.sort === "warm") out = [...out].sort((a, b) => a.lo - b.lo || a.hi - b.hi);
      num.textContent = out.length === 1 ? "1 piece" : out.length + " pieces";
      grid.replaceChildren(...(out.length ? out.map(p => card(p)) : [el("p", { class: "empty" }, key === "saved" && !all.length ? "Nothing saved yet. Press Save under anything you like and it will wait here." : "Nothing matches all of that. Try taking one filter off.")]));
    }
    draw();
    return el("div", { class: "shop" },
      el("div", { class: "wrap" }, el("h1", {}, title),
        all.length ? el("div", { class: "bar" }, types.length > 2 ? chips : el("span"),
          el("div", { class: "picks" }, pick("Weather", "cold", Object.entries(COLD).map(([v, [t]]) => [v, t])),
            sizes.length ? pick("Size", "size", [["any", "Any"], ...sizes.map(s => [s, s])]) : null,
            pick("Sort", "sort", [["new", "Newest"], ["warm", "Warmest"], ["low", "Price, low to high"], ["high", "Price, high to low"]]))) : null, num),
      grid);
  }

  /* ---------- product page ---------- */
  function productPage(p) {
    let size = p.sizes.length === 1 ? p.sizes[0] : null;
    const err = el("p", { class: "err", role: "alert" });
    const picker = el("div", { class: "sizes", role: "radiogroup", "aria-label": "Size" }, p.sizes.map((s, i) => {
      const off = p.out.includes(s);
      return el("label", { class: off ? "off" : null }, el("input", { type: "radio", name: "size", value: s, disabled: off, checked: s === size, onchange: () => { size = s; err.textContent = ""; wa(); } }), el("span", {}, s, off ? el("span", { class: "vh" }, ", sold out") : null));
    }));
    const need = () => { if (size) return true; err.textContent = "Pick a size first."; const f = $("input:not(:disabled)", picker); if (f) f.focus(); return false; };
    const waBtn = el("a", { class: "btn line", target: "_blank", rel: "noopener", href: "#", onclick: e => { if (!need()) e.preventDefault(); } }, "Order this on WhatsApp");
    const wa = () => waBtn.href = waLink([{ id: p.id, size: size || "?", qty: 1 }]);
    wa();
    const scale = el("div", { class: "scale", role: "img", "aria-label": `Comfortable from ${range(p)}` }, el("i", { style: `left:${(p.lo + 2) / 28 * 100}%;right:${(26 - p.hi) / 28 * 100}%` }));
    const back = p.who.length > 1 ? "all" : p.who[0];
    const goes = outfitFor(Math.round(Math.max(p.lo, Math.min(p.hi, (p.lo + p.hi) / 2))), p.who[0]).filter(o => o.id !== p.id).concat(PRODUCTS.filter(o => o.id !== p.id && o.who.includes(p.who[0]))).filter((o, i, a) => a.indexOf(o) === i).slice(0, 4);
    return el("div", { class: "product" },
      el("div", { class: "wrap product-grid" },
        el("div", { class: "gallery" + (p.one ? " one" : "") }, photo(p, 1, "(max-width: 900px) 88vw, 36vw", `${p.name}, ${p.colour.toLowerCase()}`, false), p.one ? null : photo(p, 2, "(max-width: 900px) 88vw, 36vw", `${p.name}, closer`)),
        el("div", { class: "buy" },
          el("a", { class: "back", href: "#/" + back }, "Back to " + SECTIONS[back][0].toLowerCase()),
          el("h1", {}, p.name), price(p), el("p", {}, p.text),
          el("div", { class: "warm" }, el("p", {}, "Comfortable from ", el("b", {}, range(p))), scale, el("div", { class: "ends", "aria-hidden": "true" }, el("span", {}, "−2°"), el("span", {}, "26°"))),
          el("div", { class: "size-row" }, el("span", {}, "Size"), el("button", { type: "button", "data-open": "sizes" }, "Size guide")), picker, err,
          el("button", { class: "btn", type: "button", onclick: () => { if (need()) { add(p.id, size); open("bag"); } } }, "Add to bag"), waBtn, heart(p)),
        el("dl", { class: "facts" }, el("dt", {}, "Colour"), el("dd", {}, p.colour), ["Fabric", "Fit", "Care"].flatMap((t, i) => [el("dt", {}, p.layer !== "top" && p.layer !== "bottom" && p.type !== "Jackets" && i === 0 ? "Made of" : p.type === "Extras" && i === 1 ? "Details" : t), el("dd", {}, p.facts[i])]), el("dt", {}, "Delivery"), el("dd", {}, `${rs(SHOP.delivery)}, free over ${rs(SHOP.freeOver)}. Pay cash at the door.`))),
      el("section", {}, el("div", { class: "wrap head-row" }, el("h2", {}, "Wear it with")), el("div", { class: "grid" }, goes.map(o => card(o)))));
  }

  /* ---------- bag ---------- */
  function add(id, size) {
    const l = bag.find(x => x.id === id && x.size === size);
    if (l) l.qty = Math.min(10, l.qty + 1); else bag.push({ id, size, qty: 1 });
    changed();
  }
  function changed() { store.set("bag", bag); $("[data-count]").textContent = count(); drawBag(); if (location.hash === "#/checkout") drawSummary(); }
  function setQty(i, n, back) { if (n < 1) bag.splice(i, 1); else bag[i].qty = Math.min(10, n); changed(); if (back) { const b = $(`[data-line="${i}"][data-step="${back}"]`) || $("#bag .close"); b.focus(); } }
  const sums = () => el("dl", { class: "sums" }, el("dt", {}, "Clothes"), el("dd", {}, rs(subtotal())), el("dt", {}, "Delivery"), el("dd", {}, delivery() ? rs(delivery()) : "Free"), el("dt", { class: "tot" }, "Total"), el("dd", { class: "tot" }, rs(total())));
  function bagLines(edit) {
    return el("ul", { class: "lines" }, bag.map((l, i) => { const p = byId(l.id); return el("li", {},
      el("a", { href: "#/p/" + p.id, tabindex: -1, "aria-hidden": "true" }, photo(p, 1, "96px", "")),
      el("div", {}, el("a", { href: "#/p/" + p.id }, p.name), el("p", {}, l.size === "One size" ? "One size" : "Size " + l.size, edit ? null : `, quantity ${l.qty}`),
        edit ? el("div", { class: "qty" },
          el("button", { type: "button", "data-line": i, "data-step": "less", "aria-label": l.qty > 1 ? `One less ${p.name}` : `Remove ${p.name}`, onclick: () => setQty(i, l.qty - 1, "less") }, "−"),
          el("span", { "aria-label": "Quantity" }, String(l.qty)),
          el("button", { type: "button", "data-line": i, "data-step": "more", disabled: l.qty > 9, "aria-label": `One more ${p.name}`, onclick: () => setQty(i, l.qty + 1, "more") }, "+"),
          el("button", { type: "button", class: "text", "aria-label": `Remove ${p.name}`, onclick: () => setQty(i, 0, "less") }, "Remove")) : null),
      el("b", {}, rs(p.price * l.qty))); }));
  }
  function drawBag() {
    const left = SHOP.freeOver - subtotal();
    $("#bag-body").replaceChildren(...(bag.length ? [
      bagLines(true),
      el("div", { class: "bag-foot" }, left > 0 ? el("p", {}, `Add ${rs(left)} more and delivery is free.`) : el("p", {}, "Delivery is free on this one."), sums(),
        el("a", { class: "btn", href: "#/checkout" }, "Check out, pay cash"), el("a", { class: "btn line", target: "_blank", rel: "noopener", href: waLink(bag) }, "Order on WhatsApp"))
    ] : [el("div", { class: "bag-empty" }, el("p", {}, "Nothing in here yet. It's cold out, have a look."), el("a", { class: "btn", href: "#/all" }, "See everything"))]));
  }

  /* ---------- WhatsApp ---------- */
  function waLink(lines, d) {
    const sum = lines.reduce((n, l) => n + byId(l.id).price * l.qty, 0), fee = sum >= SHOP.freeOver ? 0 : SHOP.delivery;
    const text = ["TEST ORDER from the Thand sample shop", "", ...lines.map(l => `${l.qty} × ${byId(l.id).name}, ${l.size === "One size" ? "one size" : "size " + l.size}: ${rs(byId(l.id).price * l.qty)}`), "", `Delivery: ${fee ? rs(fee) : "free"}`, `Total: ${rs(sum + fee)}, cash on delivery`];
    if (d) text.push("", `Name: ${d.name}`, `Phone: ${d.phone}`, `Address: ${d.address}, ${d.city}`, ...(d.note ? [`Note: ${d.note}`] : []));
    return `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text.join("\n"))}`;
  }

  /* ---------- checkout ---------- */
  const CHECKS = {
    name: [v => v.length >= 3, "Write your full name."],
    phone: [v => /^(?:\+?92|0)3\d{9}$/.test(v.replace(/[\s-]/g, "")), "Write a mobile number like 0300 1234567."],
    city: [v => v.length >= 3, "Write your city."],
    address: [v => v.length >= 10, "Write the house, street and area so the rider can find you."]
  };
  let order = null;
  const summary = el("aside", { class: "summary", "aria-label": "Your order" });
  function drawSummary() {
    summary.replaceChildren(el("h2", {}, "Your order"), bagLines(false), sums());
    const b = $("#place"); if (b) b.textContent = `Place order, pay ${rs(total())} at the door`;
    if (!bag.length && location.hash === "#/checkout") route();
  }
  function checkoutPage() {
    if (!bag.length) return el("div", { class: "wrap plain" }, el("h1", {}, "Your bag is empty"), el("p", {}, "Put something warm in it first."), el("a", { class: "btn", href: "#/all" }, "See everything"));
    const field = (id, label, extra = {}, tag = "input") => el("div", { class: "field" + (extra.half ? " half" : "") }, el("label", { for: id }, label), el(tag, { id, name: id, "aria-describedby": id + "-e", ...extra, half: null, onblur: e => { if (e.target.value) check(e.target); }, oninput: e => { if (e.target.getAttribute("aria-invalid") === "true") check(e.target); } }), el("p", { class: "err", id: id + "-e" }));
    function check(n) { const c = CHECKS[n.name]; if (!c) return true; const ok = c[0](n.value.trim()); n.setAttribute("aria-invalid", !ok); $("#" + n.name + "-e").textContent = ok ? "" : c[1]; return ok; }
    const read = () => Object.fromEntries(["name", "phone", "city", "address", "note"].map(k => [k, form.elements[k].value.trim()]));
    const valid = () => { const bad = $$("input,textarea", form).filter(n => !check(n)); if (bad[0]) bad[0].focus(); return !bad.length; };
    const form = el("form", { novalidate: true, onsubmit: e => {
      e.preventDefault(); if (!valid()) return;
      order = { no: "T" + (1000 + Math.floor(Math.random() * 9000)), who: read(), lines: bag, total: total() };
      bag = []; changed(); location.hash = "#/done";
    } },
      field("name", "Full name", { autocomplete: "name" }), field("phone", "Mobile number", { type: "tel", inputmode: "tel", autocomplete: "tel", placeholder: "0300 1234567", half: true }), field("city", "City", { autocomplete: "address-level2", half: true }),
      field("address", "Address", { rows: 3, autocomplete: "street-address" }, "textarea"), field("note", "Note for the rider (optional)"),
      el("p", { class: "cash" }, "You pay in cash when the parcel arrives. No card, no account."),
      el("button", { class: "btn", type: "submit", id: "place" }, `Place order, pay ${rs(total())} at the door`),
      el("a", { class: "btn line", target: "_blank", rel: "noopener", href: "#", onclick: e => { if (valid()) e.currentTarget.href = waLink(bag, read()); else e.preventDefault(); } }, "Send this order on WhatsApp"));
    drawSummary();
    return el("div", { class: "wrap checkout" }, el("div", {}, el("h1", {}, "Where should we send it?"), form), summary);
  }
  function donePage() {
    if (!order) return checkoutPage();
    return el("div", { class: "wrap plain" }, el("h1", {}, `Done, ${order.who.name.split(" ")[0]}. Stay warm.`),
      el("p", {}, `Order ${order.no} would go to ${order.who.city}. Keep ${rs(order.total)} ready for the rider.`),
      el("ul", { class: "got" }, order.lines.map(l => el("li", {}, `${l.qty} × ${byId(l.id).name}${l.size === "One size" ? "" : ", size " + l.size}`))),
      el("p", { class: "note" }, "This is a sample shop, so nothing was sent and nobody will call."), el("a", { class: "btn", href: "#/" }, "Back to the shop"));
  }

  /* ---------- moving between pages ---------- */
  let first = true;
  function route() {
    const [key, id] = location.hash.replace(/^#\/?/, "").split("/"), home = $("#home"), page = $("#page");
    if (location.hash && !location.hash.startsWith("#/")) return;
    $$("dialog[open]").forEach(d => d.close());
    let node = null, title = "Winter clothes, picked by temperature";
    if (key === "p" && byId(id)) { node = productPage(byId(id)); title = byId(id).name; }
    else if (SECTIONS[key]) { node = shopPage(key); title = SECTIONS[key][0]; }
    else if (key === "checkout") { node = checkoutPage(); title = "Checkout"; }
    else if (key === "done") { node = donePage(); title = "Order placed"; }
    home.hidden = !!node; page.hidden = !node; page.replaceChildren(...(node ? [node] : []));
    document.title = `Thand | ${title}`;
    $$(".links a").forEach(a => a.getAttribute("href") === "#/" + key ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    if (!first) { window.scrollTo(0, 0); $("#view").focus({ preventScroll: true }); }
    first = false;
  }
  addEventListener("hashchange", route);

  /* ---------- drawers ---------- */
  function open(id) { $$("dialog[open]").forEach(d => { if (d.id !== id) d.close(); }); const d = $("#" + id); if (!d.open) d.showModal(); if (id === "search") { $("#q").focus(); search(); } }
  document.addEventListener("click", e => {
    const o = e.target.closest("[data-open]"), s = e.target.closest("[data-save]"), d = e.target.closest("dialog");
    if (o) return open(o.dataset.open);
    if (e.target.closest("[data-close]") || (d && e.target === d)) return d.close();
    if (s) {
      const id = s.dataset.save; saved = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id];
      toast(byId(id).name + (saved.includes(id) ? " is saved" : " is off your list")); store.set("saved", saved); $$("[data-save]").forEach(paintHeart); drawSaved();
      if (location.hash === "#/saved") { route(); }
      return;
    }
    const a = e.target.closest("dialog a[href^='#/']"); if (a) a.closest("dialog").close();
  });
  function drawSaved() { $$("[data-saved]").forEach(n => n.textContent = saved.length || ""); }
  function search() {
    const words = $("#q").value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const out = words.length ? PRODUCTS.filter(p => { const t = [p.name, p.type, p.colour, p.text, ...p.facts, ...p.who].join(" ").toLowerCase(); return words.every(w => t.includes(w)); }) : [];
    $("#q-note").textContent = !words.length ? "" : out.length ? `${out.length} found` : "Nothing by that name. Try jeans, wool or boots.";
    $("#q-out").replaceChildren(...out.slice(0, 8).map(p => card(p)));
  }
  $("#q").addEventListener("input", search);

  drawTemp(); changed(); drawSaved(); route();
})();
