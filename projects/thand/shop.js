/* Thand shop: pages, outfit picker, filters, bag and checkout. No libraries. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const byId = id => PRODUCTS.find(p => p.id === id);
  /* Two ways to shop: "pakistan" (rupees, cash at the door) and "world" (US dollars, card).
     The first visit goes by the clock on the visitor's device. A link ending in ?to=world or ?to=pakistan decides it for them. */
  let region = "pakistan";
  const world = () => region === "world";
  const rs = n => (world() ? "US$" : "Rs ") + n.toLocaleString("en-US");
  const cost = p => world() ? p.usd : p.price;
  const before = p => world() ? p.usdWas : p.was;
  const minus = n => n < 0 ? "−" + -n : String(n);
  const deg = n => minus(n) + "°";
  const heat = c => Math.round(c * 9 / 5 + 32);
  const range = p => deg(p.lo) + " to " + deg(p.hi) + (world() ? `C (${heat(p.lo)}° to ${heat(p.hi)}°F)` : "");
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
  const REGIONS = ["pakistan", "world"], asked = new URLSearchParams(location.search).get("to");
  let clock = ""; try { clock = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* old browser */ }
  region = [asked, store.get("region")].find(r => REGIONS.includes(r)) || (/Karachi/.test(clock) ? "pakistan" : "world");
  let bag = list(store.get("bag")).filter(l => l && byId(l.id) && byId(l.id).sizes.includes(l.size) && Number.isInteger(l.qty) && l.qty > 0 && l.qty < 11);
  let saved = list(store.get("saved")).filter(byId);

  const count = () => bag.reduce((n, l) => n + l.qty, 0);
  const subtotal = () => bag.reduce((n, l) => n + l.qty * cost(byId(l.id)), 0);
  const delivery = () => !bag.length || subtotal() >= SHOP[region].freeOver ? 0 : SHOP[region].delivery;
  const total = () => subtotal() + delivery();

  let toastTimer;
  function toast(text) { const t = $("#toast"); t.textContent = text; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 2600); }

  /* ---------- pieces ---------- */
  const NS = "http://www.w3.org/2000/svg";
  function icon(name) { const s = document.createElementNS(NS, "svg"), u = document.createElementNS(NS, "use"); u.setAttribute("href", "#i-" + name); s.setAttribute("aria-hidden", "true"); s.append(u); return s; }
  const photo = (p, n, sizes, alt, lazy = true) => el("img", {
    /* The first photo comes in two sizes, the closer one in a single size. */
    src: img(n === 1 ? `${p.id}-1-s.webp` : `${p.id}-2.webp`), srcset: n === 1 ? `${img(`${p.id}-1-s.webp`)} 480w, ${img(`${p.id}-1.webp`)} 960w` : null,
    sizes: n === 1 ? sizes : null, width: 960, height: 1280, alt, loading: lazy ? "lazy" : null });
  const price = p => el("span", { class: "price" + (p.was ? " cut" : "") }, el("span", {}, rs(cost(p))), p.was ? el("s", {}, el("span", { class: "vh" }, "was "), rs(before(p))) : null);

  const off = p => p.was ? "−" + Math.round((1 - cost(p) / before(p)) * 100) + "%" : null;

  function heart(p, words = false) {
    const b = el("button", { type: "button", class: "save" + (words ? " words" : ""), "data-save": p.id }, icon("heart"), words ? el("span", {}) : null);
    paintHeart(b); return b;
  }
  function paintHeart(b) {
    const on = saved.includes(b.dataset.save), t = $("span", b);
    b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", `Save ${byId(b.dataset.save).name}`); if (t) t.textContent = on ? "Saved" : "Save for later";
  }

  /* The round button on a card. One size goes straight in the bag, otherwise the sizes open over the photo. */
  function quick(p) {
    const btn = el("button", { type: "button", class: "quick", "aria-label": `Add ${p.name} to bag`, "aria-expanded": p.sizes.length > 1 ? false : null, onclick: () => p.sizes.length === 1 ? put(p.sizes[0]) : show(box.hidden) }, icon("bag"));
    const box = el("div", { class: "pick-size", role: "group", "aria-label": `Size for ${p.name}`, hidden: true, onkeydown: e => { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); show(false); btn.focus(); } } },
      el("span", {}, "Pick a size"), p.sizes.map(s => el("button", { type: "button", disabled: p.out.includes(s), "aria-label": p.out.includes(s) ? `${s}, sold out` : s, onclick: () => put(s) }, s)));
    function show(on) { $$(".pick-size:not([hidden])").forEach(o => { if (o !== box) { o.hidden = true; $(".quick", o.closest(".card")).setAttribute("aria-expanded", false); } }); box.hidden = !on; btn.setAttribute("aria-expanded", on); if (on) $("button:not(:disabled)", box).focus(); }
    function put(s) { add(p.id, s); if (p.sizes.length > 1) show(false); open("bag"); }
    return [box, btn];
  }
  function card(p, sizes = "(max-width: 760px) 50vw, 25vw") {
    const [box, btn] = quick(p);
    return el("article", { class: "card" },
      el("div", { class: "pic" },
        el("a", { href: "#/p/" + p.id, tabindex: -1, "aria-hidden": "true" }, photo(p, 1, sizes, ""), p.one ? null : photo(p, 2, sizes, "")),
        p.was ? el("span", { class: "off" }, off(p)) : null, heart(p), box),
      el("div", { class: "about" }, el("a", { href: "#/p/" + p.id }, el("h3", {}, p.name)), price(p), btn));
  }

  /* ---------- home ---------- */

  const TYPES = [...new Set(PRODUCTS.map(p => p.type))];
  const front = ["cord-jacket", "suit", "roll-neck", "cap-boots", "leather-jacket", "chambray-shirt", "snap-vest", "derby-shoes"];
  let styleOn = "All", lookOn = 0;
  function drawStyle(type) {
    styleOn = type;
    const list = type === "All" ? front.map(byId) : PRODUCTS.filter(p => p.type === type);
    $("#style-grid").replaceChildren(...list.map(p => card(p)));
    $$("#pills button").forEach(b => b.setAttribute("aria-pressed", b.textContent === type));
    const key = type === "All" ? "all" : Object.keys(SECTIONS).find(k => SECTIONS[k][0] === type);
    $("#see-all").setAttribute("href", "#/" + key); $("#see-all").textContent = type === "All" ? `See all ${PRODUCTS.length} pieces` : `Open ${type.toLowerCase()}`;
  }

  /* The words on the home page that depend on where the parcel goes. */
  function drawHome() {
    const { delivery, freeOver } = SHOP[region];
    $$("[data-price]").forEach(n => { n.textContent = rs(cost(byId(n.dataset.price))); });
    $("#promise-title").textContent = world() ? "We send it to you, wherever you are." : "You pay when it reaches your door.";
    $("#promise-list").replaceChildren(...(world() ? [
      ["Prices in dollars", "One price for every country. Your bank changes it into your own money when you pay by card."],
      ["Delivery", `${rs(delivery)} by tracked courier. Free once your bag passes ${rs(freeOver)}. Your country may add import tax.`],
      ["Wrong size", "We write to check your size before we send it. The size guide has inches and centimetres, and EU, UK and US shoe sizes."]
    ] : [
      ["Cash on delivery", "No card and no account. Keep the money ready and give it to the rider."],
      ["Delivery", `${rs(delivery)} anywhere in Pakistan. Free once your bag passes ${rs(freeOver)}.`],
      ["Wrong size", "We call to check your size before we send it. If it still doesn’t fit, swap it within seven days."]
    ]).map(([t, d]) => el("div", {}, el("dt", {}, t), el("dd", {}, d))));
    $("#cold-note").textContent = "Pick a day and we’ll dress you for it." + (world() ? " The big numbers are Celsius." : "");
    $$("#steps button span").forEach((n, i) => { n.textContent = LOOKS[i].name + (world() ? `, ${heat(LOOKS[i].t)}°F` : ""); });
    drawStyle(styleOn); drawLook(lookOn);
  }

  function drawLook(i) {
    lookOn = i;
    const l = LOOKS[i], list = l.ids.map(byId);
    $$("#steps button").forEach((b, n) => b.setAttribute("aria-pressed", n === i));
    $("#look-line").replaceChildren(l.line + " ", el("b", {}, `All four: ${rs(list.reduce((n, p) => n + cost(p), 0))}`));
    $("#look-grid").replaceChildren(...list.map(p => card(p)));
  }

  /* ---------- shop pages ---------- */
  const kind = name => [name, p => p.type === name];
  const SECTIONS = {
    all: ["Everything", () => true], coats: kind("Coats and jackets"), tailoring: kind("Tailoring"), knitwear: kind("Knitwear"), shirts: kind("Shirts and tees"),
    trousers: kind("Trousers"), shoes: kind("Shoes"), extras: kind("Extras"), sale: ["Sale", p => p.was], saved: ["Saved", p => saved.includes(p.id)]
  };
  const COLD = { any: [() => "Any weather", () => true], hard: [() => world() ? "Below 5°C (41°F)" : "Below 5°", p => p.lo < 5], mid: [() => world() ? "5° to 14°C (41° to 57°F)" : "5° to 14°", p => p.lo <= 14 && p.hi >= 5], soft: [() => world() ? "Above 14°C (57°F)" : "Above 14°", p => p.hi > 14] };
  const SORT = { new: "Newest first", low: "Price, low to high", high: "Price, high to low", warm: "Warmest first" };

  function shopPage(key) {
    const [title, test] = SECTIONS[key], all = PRODUCTS.filter(test), f = { type: "All", cold: "any", sort: "new", size: "any" };
    const types = [...new Set(all.map(p => p.type))];
    const grid = el("div", { class: "grid three" }), num = el("p", { class: "num", role: "status" });
    /* Sizes only make sense inside one kind: a 40 is a chest in tailoring and a foot in shoes. */
    const sizeBox = el("div");
    function drawSizes() {
      const list = types.length === 1 ? all : f.type === "All" ? [] : all.filter(p => p.type === f.type);
      const sizes = [...new Set(list.flatMap(p => p.sizes))].filter(s => s !== "One size");
      f.size = "any"; sizeBox.replaceChildren(...(sizes.length ? [group("Size", "size", [["any", "Any"], ...sizes.map(s => [s, s])], "boxes")] : []));
    }
    /* One group of buttons where exactly one is on. */
    function group(label, name, options, cls = "") {
      const g = el("div", { class: "filter " + cls, role: "group", "aria-label": label }, el("h2", {}, label), el("div", {}, options.map(([v, t]) =>
        el("button", { type: "button", value: v, "aria-pressed": f[name] === v, onclick: e => { f[name] = v; if (name === "type") drawSizes(); $$("button", g).forEach(b => b.setAttribute("aria-pressed", b === e.currentTarget)); draw(); } }, t))));
      return g;
    }
    function draw() {
      let out = all.filter(p => (f.type === "All" || p.type === f.type) && COLD[f.cold][1](p) && (f.size === "any" || (p.sizes.includes(f.size) && !p.out.includes(f.size))));
      if (f.sort === "low") out = [...out].sort((a, b) => cost(a) - cost(b));
      if (f.sort === "high") out = [...out].sort((a, b) => cost(b) - cost(a));
      if (f.sort === "warm") out = [...out].sort((a, b) => a.lo - b.lo || a.hi - b.hi);
      num.textContent = out.length === 1 ? "1 piece" : out.length + " pieces";
      grid.replaceChildren(...(out.length ? out.map(p => card(p, "(max-width: 760px) 50vw, 28vw")) : [el("p", { class: "empty" }, key === "saved" && !all.length ? "Nothing saved yet. Press the heart on anything you like and it will wait here." : "Nothing matches all of that. Try taking one filter off.")]));
    }
    drawSizes(); draw();
    const side = all.length ? el("details", { class: "filters", open: matchMedia("(min-width: 901px)").matches }, el("summary", {}, "Filter and sort"),
      types.length > 1 ? group("Kind", "type", [["All", "Everything"], ...types.map(t => [t, t])], "list") : null,
      sizeBox,
      group("Weather", "cold", Object.entries(COLD).map(([v, [t]]) => [v, t()]), "list"),
      group("Sort", "sort", Object.entries(SORT), "list")) : null;
    return el("div", { class: "wrap shop" }, el("div", { class: "shop-head" }, el("h1", {}, title), num), el("div", { class: "shop-body" + (side ? "" : " bare") }, side, grid));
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
    const waBtn = el("a", { class: "btn line", target: "_blank", rel: "noopener", href: "#", onclick: e => { if (!need()) e.preventDefault(); } }, "Order on WhatsApp");
    const wa = () => waBtn.href = waLink([{ id: p.id, size: size || "?", qty: 1 }]);
    wa();
    const scale = el("div", { class: "scale", role: "img", "aria-label": `Comfortable from ${range(p)}` }, el("i", { style: `left:${(p.lo + 2) / 28 * 100}%;right:${(26 - p.hi) / 28 * 100}%` }));
    const back = Object.keys(SECTIONS).find(k => SECTIONS[k][0] === p.type), look = LOOKS.find(l => l.ids.includes(p.id));
    const goes = [...(look ? look.ids.map(byId) : []), ...PRODUCTS.filter(o => o.type !== p.type && o.lo <= p.hi && o.hi >= p.lo)].filter((o, i, a) => o.id !== p.id && a.indexOf(o) === i).slice(0, 4);
    return el("div", { class: "product" },
      el("div", { class: "wrap product-grid" },
        el("div", { class: "gallery" + (p.one ? " one" : "") }, photo(p, 1, "(max-width: 900px) 88vw, 32vw", `${p.name}, ${p.colour.toLowerCase()}`, false), p.one ? null : photo(p, 2, "(max-width: 900px) 88vw, 32vw", `${p.name}, closer`)),
        el("div", { class: "buy" },
          el("a", { class: "back", href: "#/" + back }, "Back to " + p.type.toLowerCase()),
          el("h1", {}, p.name), price(p), el("p", {}, p.text),
          el("div", { class: "warm" }, el("p", {}, "Comfortable from ", el("b", {}, range(p))), scale, el("div", { class: "ends", "aria-hidden": "true" }, el("span", {}, "−2°"), el("span", {}, "26°"))),
          el("div", { class: "size-row" }, el("span", {}, "Size"), el("button", { type: "button", "data-open": "sizes" }, "Size guide")), picker, err,
          el("button", { class: "btn", type: "button", onclick: () => { if (need()) { add(p.id, size); open("bag"); } } }, "Add to bag"), waBtn, heart(p, true)),
        el("dl", { class: "facts" }, el("dt", {}, "Colour"), el("dd", {}, p.colour), ["Fabric", "Fit", "Care"].flatMap((t, i) => [el("dt", {}, ["Shoes", "Extras"].includes(p.type) && i === 0 ? "Made of" : p.type === "Extras" && i === 1 ? "Details" : t), el("dd", {}, p.facts[i])]), el("dt", {}, "Delivery"), el("dd", {}, `${rs(SHOP[region].delivery)}${world() ? " worldwide" : ""}, free over ${rs(SHOP[region].freeOver)}. ${world() ? "Pay by card." : "Pay cash at the door."}`))),
      el("section", { class: "wrap" }, el("div", { class: "head" }, el("h2", {}, "Wear it with")), el("div", { class: "grid" }, goes.map(o => card(o)))));
  }

  /* ---------- bag ---------- */
  function add(id, size) {
    const l = bag.find(x => x.id === id && x.size === size);
    if (l) l.qty = Math.min(10, l.qty + 1); else bag.push({ id, size, qty: 1 });
    changed();
  }
  function changed() { store.set("bag", bag); $("[data-count]").textContent = count() || ""; $(".tools [data-open=bag]").setAttribute("aria-label", count() ? `Bag, ${count()} in it` : "Bag"); drawBag(); if (location.hash === "#/checkout") drawSummary(); }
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
      el("b", {}, rs(cost(p) * l.qty))); }));
  }
  function drawBag() {
    const left = SHOP[region].freeOver - subtotal();
    $("#bag-body").replaceChildren(...(bag.length ? [
      bagLines(true),
      el("div", { class: "bag-foot" }, left > 0 ? el("p", {}, `Add ${rs(left)} more and delivery is free.`) : el("p", {}, "Delivery is free on this one."), sums(),
        el("a", { class: "btn", href: "#/checkout" }, world() ? "Check out" : "Check out, pay cash"), el("a", { class: "btn line", target: "_blank", rel: "noopener", href: waLink(bag) }, "Order on WhatsApp"))
    ] : [el("div", { class: "bag-empty" }, el("p", {}, "Nothing in here yet. Put a coat in it."), el("a", { class: "btn", href: "#/all" }, "See everything"))]));
  }

  /* ---------- WhatsApp ---------- */
  function waLink(lines, d) {
    const sum = lines.reduce((n, l) => n + cost(byId(l.id)) * l.qty, 0), fee = sum >= SHOP[region].freeOver ? 0 : SHOP[region].delivery;
    const text = ["TEST ORDER from the Thand sample shop", "", ...lines.map(l => `${l.qty} × ${byId(l.id).name}, ${l.size === "One size" ? "one size" : "size " + l.size}: ${rs(cost(byId(l.id)) * l.qty)}`), "", `Delivery: ${fee ? rs(fee) : "free"}`, `Total: ${rs(sum + fee)}${world() ? ". How can I pay?" : ", cash on delivery"}`];
    if (d) text.push("", `Name: ${d.name}`, `Phone: ${d.phone}`, ...(d.email ? [`Email: ${d.email}`] : []), `Address: ${[d.address, d.city, d.postcode, d.country].filter(Boolean).join(", ")}`, ...(d.note ? [`Note: ${d.note}`] : []));
    return `https://wa.me/${SHOP.whatsapp}?text=${encodeURIComponent(text.join("\n"))}`;
  }

  /* ---------- checkout ---------- */
  const CHECKS = {
    name: [v => v.length >= 3, "Write your full name."],
    email: [v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "Write an email like name@example.com."],
    phone: [v => (world() ? /^\+[1-9]\d{7,14}$/ : /^(?:\+?92|0)3\d{9}$/).test(v.replace(/[\s().-]/g, "")), () => world() ? "Start with + and your country code, like +44 20 7946 0018." : "Write a mobile number like 0300 1234567."],
    country: [v => v.length >= 2 && !/^pakistan$/i.test(v), () => /^pakistan$/i.test($("#country").value.trim()) ? "For Pakistan, change “Deliver to” at the top of the page." : "Write your country."],
    city: [v => v.length >= 2, "Write your city."],
    address: [v => v.length >= 8, () => world() ? "Write the house number and street." : "Write the house, street and area so the rider can find you."]
  };
  let order = null;
  const summary = el("aside", { class: "summary", "aria-label": "Your order" });
  const placeText = () => world() ? `Place order, ${rs(total())}` : `Place order, pay ${rs(total())} at the door`;
  function drawSummary() {
    summary.replaceChildren(el("h2", {}, "Your order"), bagLines(false), sums());
    const b = $("#place"); if (b) b.textContent = placeText();
    if (!bag.length && location.hash === "#/checkout") route();
  }
  function checkoutPage() {
    if (!bag.length) return el("div", { class: "wrap plain" }, el("h1", {}, "Your bag is empty"), el("p", {}, "Put something warm in it first."), el("a", { class: "btn", href: "#/all" }, "See everything"));
    const field = (id, label, extra = {}, tag = "input") => el("div", { class: "field" + (extra.half ? " half" : "") }, el("label", { for: id }, label), el(tag, { id, name: id, "aria-describedby": id + "-e", ...extra, half: null, onblur: e => { if (e.target.value) check(e.target); }, oninput: e => { if (e.target.getAttribute("aria-invalid") === "true") check(e.target); } }), el("p", { class: "err", id: id + "-e" }));
    function check(n) { const c = CHECKS[n.name]; if (!c) return true; const ok = c[0](n.value.trim()); n.setAttribute("aria-invalid", !ok); $("#" + n.name + "-e").textContent = ok ? "" : typeof c[1] === "function" ? c[1]() : c[1]; return ok; }
    const read = () => Object.fromEntries($$("input,textarea", form).map(n => [n.name, n.value.trim()]));
    const valid = () => { const bad = $$("input,textarea", form).filter(n => !check(n)); if (bad[0]) bad[0].focus(); return !bad.length; };
    const form = el("form", { novalidate: true, onsubmit: e => {
      e.preventDefault(); if (!valid()) return;
      order = { no: "T" + (1000 + Math.floor(Math.random() * 9000)), who: read(), lines: bag, total: rs(total()), world: world() };
      bag = []; changed(); location.hash = "#/done";
    } },
      field("name", "Full name", { autocomplete: "name" }),
      world() ? [
        field("email", "Email", { type: "email", inputmode: "email", autocomplete: "email", half: true }), field("phone", "Phone with country code", { type: "tel", inputmode: "tel", autocomplete: "tel", placeholder: "+44 20 7946 0018", half: true }),
        field("address", "Address", { rows: 3, autocomplete: "street-address" }, "textarea"),
        field("city", "City", { autocomplete: "address-level2", half: true }), field("postcode", "Postcode or ZIP (if you have one)", { autocomplete: "postal-code", half: true }),
        field("country", "Country", { autocomplete: "country-name" }), field("note", "Note for the courier (optional)")
      ] : [
        field("phone", "Mobile number", { type: "tel", inputmode: "tel", autocomplete: "tel", placeholder: "0300 1234567", half: true }), field("city", "City", { autocomplete: "address-level2", half: true }),
        field("address", "Address", { rows: 3, autocomplete: "street-address" }, "textarea"), field("note", "Note for the rider (optional)")
      ],
      el("p", { class: "cash" }, world() ? "A real shop would ask for your card on the next page. This sample stops before that, so it never asks for card details." : "You pay in cash when the parcel arrives. No card, no account."),
      el("button", { class: "btn", type: "submit", id: "place" }, placeText()),
      el("a", { class: "btn line", target: "_blank", rel: "noopener", href: "#", onclick: e => { if (valid()) e.currentTarget.href = waLink(bag, read()); else e.preventDefault(); } }, "Send this order on WhatsApp"));
    drawSummary();
    return el("div", { class: "wrap checkout" }, el("div", {}, el("h1", {}, "Where should we send it?"), form), summary);
  }
  function donePage() {
    if (!order) return checkoutPage();
    return el("div", { class: "wrap plain" }, el("h1", {}, `Done, ${order.who.name.split(" ")[0]}. Stay warm.`),
      el("p", {}, order.world ? `Order ${order.no} would go to ${order.who.city}, ${order.who.country}. The total is ${order.total}, paid by card.` : `Order ${order.no} would go to ${order.who.city}. Keep ${order.total} ready for the rider.`),
      el("ul", { class: "got" }, order.lines.map(l => el("li", {}, `${l.qty} × ${byId(l.id).name}${l.size === "One size" ? "" : ", size " + l.size}`))),
      el("p", { class: "note" }, "This is a sample shop, so nothing was sent and nothing was charged."), el("a", { class: "btn", href: "#/" }, "Back to the shop"));
  }

  /* ---------- moving between pages ---------- */
  let first = true;
  function route() {
    const [key, id] = location.hash.replace(/^#\/?/, "").split("/"), home = $("#home"), page = $("#page");
    if (location.hash && !location.hash.startsWith("#/")) return;
    $$("dialog[open]").forEach(d => d.close());
    let node = null, title = "Winter clothes for men";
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

  /* Changing where the parcel goes changes every price. What was typed in the checkout stays. */
  $("#region").addEventListener("change", e => {
    const typed = $$("#page form input, #page form textarea").map(n => [n.id, n.value]);
    region = e.target.value; store.set("region", region);
    drawHome(); changed(); search(); first = true; route();
    typed.forEach(([id, v]) => { const n = document.getElementById(id); if (n) n.value = v; });
    toast(world() ? "Prices are in US dollars" : "Prices are in rupees");
  });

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
    const out = words.length ? PRODUCTS.filter(p => { const t = [p.name, p.type, p.colour, p.text, ...p.facts].join(" ").toLowerCase(); return words.every(w => t.includes(w)); }) : [];
    $("#q-note").textContent = !words.length ? "" : out.length ? `${out.length} found` : "Nothing by that name. Try jeans, wool or boots.";
    $("#q-out").replaceChildren(...out.slice(0, 8).map(p => card(p)));
  }
  $("#q").addEventListener("input", search);

  $("#pills").append(...["All", ...TYPES].map(t => el("button", { type: "button", onclick: () => drawStyle(t) }, t)));
  $("#steps").append(...LOOKS.map((l, i) => el("button", { type: "button", onclick: () => drawLook(i) }, el("span", {}, l.name), el("b", {}, l.t + "°"))));
  $("#region").value = region; drawHome(); changed(); drawSaved(); route();
})();
