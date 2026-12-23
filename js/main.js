/* ---------- The name effect ----------
   Letters near the pointer get wider and heavier. The others get narrower
   by the same amount, so the name always runs from edge to edge.

   Each letter has one dial, the CSS variable --t (0 = narrow, 1 = wide).
   The CSS turns that number into the font's width and weight. */

const nameEl = document.querySelector(".name");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (nameEl) {
  // Measuring only makes sense once the real font has loaded.
  document.fonts.load('800 100px "Archivo"').then((fonts) => {
    if (fonts.length > 0) startNameEffect(nameEl);
  });
}

function startNameEffect(name) {
  const STEPS = 8;      // how many widths we measure for each letter
  const STRENGTH = 1.1; // how much the nearest letter grows
  const SPEED = 9;      // higher = letters follow the pointer faster

  const letters = [...name.querySelectorAll(".letter")].map((el) => ({ el, sizes: [] }));
  let rows = [];
  let pointer = null; // {x, y} on the screen, or null when nobody is pointing
  let frame = 0;
  let lastTime = 0;

  // 1. Learn how wide each letter is at every step of its dial.
  //    Sizes are stored in em, so they stay true at any font size.
  const fontSize = parseFloat(getComputedStyle(name).fontSize);
  for (let step = 0; step <= STEPS; step++) {
    letters.forEach(({ el }) => el.style.setProperty("--t", step / STEPS));
    letters.forEach(({ el, sizes }) => {
      sizes.push(el.getBoundingClientRect().width / fontSize);
    });
  }

  // Read a width between two measured steps.
  function widthAt(letter, t) {
    const position = t * STEPS;
    const low = Math.min(Math.floor(position), STEPS - 1);
    const part = position - low;
    return letter.sizes[low] * (1 - part) + letter.sizes[low + 1] * part;
  }

  // 2. Put letters into rows: one row on wide screens, two on phones.
  function findRows() {
    letters.forEach(({ el }) => el.style.removeProperty("--t"));
    rows = [];
    letters.forEach((letter) => {
      const box = letter.el.getBoundingClientRect();
      letter.x = box.left + box.width / 2 + window.scrollX;
      letter.y = box.top + box.height / 2 + window.scrollY;
      letter.rest = parseFloat(getComputedStyle(letter.el).getPropertyValue("--t"));
      letter.t = letter.rest;

      const row = rows.find((r) => Math.abs(r[0].y - letter.y) < box.height / 2);
      if (row) row.push(letter);
      else rows.push([letter]);
    });
  }

  // 3. Decide where every dial in a row should go.
  function setTargets(row) {
    const reach = name.clientWidth / row.length; // about one letter wide

    const wanted = row.map((letter) => {
      if (!pointer) return letter.rest;
      const dx = (pointer.x - letter.x) / reach;
      // data-flat: only the sideways distance counts (used for tall panels).
      const dy = "flat" in name.dataset ? 0 : (pointer.y - letter.y) / reach;
      const nearness = Math.exp(-(dx * dx + dy * dy)); // 1 = touching, 0 = far
      return letter.rest + STRENGTH * nearness;
    });

    // Take the same amount off every letter until the row fits again.
    // We halve the search range 20 times, which gets very close.
    const full = row.reduce((sum, letter) => sum + widthAt(letter, letter.rest), 0);
    const limit = (t) => Math.min(1, Math.max(0, t));
    let low = 0;
    let high = 2;
    for (let i = 0; i < 20; i++) {
      const middle = (low + high) / 2;
      const total = row.reduce(
        (sum, letter, n) => sum + widthAt(letter, limit(wanted[n] - middle)), 0);
      if (total > full) low = middle;
      else high = middle;
    }
    row.forEach((letter, n) => { letter.target = limit(wanted[n] - high); });
  }

  // 4. Move every dial a little closer to its target, once per screen refresh.
  function draw(time) {
    const seconds = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;
    const ease = 1 - Math.exp(-SPEED * seconds);
    let moving = false;

    rows.forEach((row) => {
      setTargets(row);
      row.forEach((letter) => {
        letter.t += (letter.target - letter.t) * ease;
        if (Math.abs(letter.target - letter.t) > 0.001) moving = true;
        else letter.t = letter.target;
        letter.el.style.setProperty("--t", letter.t.toFixed(4));
      });
    });

    // Stop when everything has settled, so the page rests too.
    frame = moving ? requestAnimationFrame(draw) : 0;
  }

  function wake() {
    if (frame || reduceMotion.matches) return;
    lastTime = performance.now();
    frame = requestAnimationFrame(draw);
  }

  findRows();

  window.addEventListener("resize", () => {
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    findRows();
  });

  // Mouse: follow the pointer. Touch is ignored here so scrolling stays calm.
  name.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    pointer = { x: event.pageX, y: event.pageY };
    wake();
  });
  name.addEventListener("pointerleave", () => {
    pointer = null;
    wake();
  });

  // Touch screens have no hover, so one wave plays by itself after loading.
  if (window.matchMedia("(hover: none)").matches && !reduceMotion.matches) {
    playOnce();
  }

  function playOnce() {
    const order = rows.flat();
    let next = 0;
    const timer = setInterval(() => {
      const letter = order[next++];
      pointer = letter ? { x: letter.x, y: letter.y } : null;
      wake();
      if (!letter) clearInterval(timer);
    }, 260);
  }
}

/* ---------- Copy buttons ----------
   <button data-copy="text"> copies that text. */
document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const status = button.parentElement.querySelector("[role=status]");
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      status.textContent = "Copied";
    } catch {
      status.textContent = "Could not copy. Please select the address instead.";
    }
  });
});

/* ---------- Contact form ----------
   Without JavaScript the browser checks the fields and Formspree shows
   its own page. With JavaScript we do both here, in plain words. */
const form = document.querySelector(".contact-form");

if (form) {
  form.noValidate = true; // we show our own messages instead of the browser's
  const status = form.querySelector(".form-status");
  const button = form.querySelector("button");
  const fields = [...form.querySelectorAll("input, textarea")];

  const emptyMessages = {
    name: "Please write your name.",
    email: "Please write your email, so I can reply.",
    message: "Please write a message.",
  };

  // Returns true when the field is fine, and shows a message when it is not.
  function checkField(field) {
    let message = "";
    if (field.value.trim() === "") message = emptyMessages[field.name];
    else if (!field.validity.valid) message = "This email looks incomplete. Example: name@example.com";

    document.getElementById(field.id + "-error").textContent = message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    return message === "";
  }

  // Once a field has an error, check it again while the person fixes it.
  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.hasAttribute("aria-invalid")) checkField(field);
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";

    const wrong = fields.filter((field) => !checkField(field));
    if (wrong.length > 0) {
      wrong[0].focus();
      return;
    }

    if (form.action.includes("YOUR_FORM_ID")) {
      status.textContent = "This form is not connected yet, so your message was not sent.";
      return;
    }

    button.disabled = true;
    status.textContent = "Sending";
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      // Only say "sent" when Formspree confirms it.
      if (!response.ok) throw new Error("Formspree answered " + response.status);
      form.reset();
      status.textContent = "Your message was sent. Thank you.";
    } catch {
      status.textContent = "Your message was not sent. Please try again in a moment.";
    }
    button.disabled = false;
  });
}

/* ---------- The three working posters on Home ---------- */
if (document.querySelector(".tools")) startWorkingPosters();

function startWorkingPosters() {
  /* ---------- HTML: show this poster's own code ---------- */
  const codeButton = document.querySelector("#show-code");
  const code = document.querySelector("#code");

  // Read the first lines of the poster before we change anything in it.
  const poster = document.querySelector("#html-poster");
  code.textContent = [
    '<article id="html-poster">',
    "  " + "<h2>" + poster.querySelector("h2").textContent + "</h2>",
    "  " + "<p>" + poster.querySelector("p").textContent + "</p>",
    "  " + "<button>" + codeButton.textContent + "</button>",
    "</article>",
  ].join("\n");

  codeButton.hidden = false;
  codeButton.addEventListener("click", () => {
    const open = code.hidden;
    code.hidden = !open;
    codeButton.setAttribute("aria-expanded", open);
    codeButton.textContent = open ? "Hide the code" : "Show the code";
  });

  /* ---------- CSS: two sliders change one word ---------- */
  const word = document.querySelector("#css-word");
  document.querySelector(".sliders").hidden = false;

  function connectSlider(id, property) {
    const slider = document.getElementById(id);
    const output = document.getElementById(id + "-value");
    const update = () => {
      word.style.setProperty(property, slider.value);
      output.textContent = slider.value;
    };
    slider.addEventListener("input", update);
    update();
  }

  connectSlider("width", "--w");
  connectSlider("weight", "--g");

  /* ---------- JavaScript: draw a new poster ---------- */
  const COLORS = ["#EDEBE6", "#16150F", "#D9381E", "#35332B"];
  const drawing = document.querySelector("#drawing");
  const posterButton = document.querySelector("#new-poster");

  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // Each function returns one shape that fills a square of the given size.
  const SHAPES = [
    (x, y, s, c) => `<circle cx="${x + s / 2}" cy="${y + s / 2}" r="${s / 2}" fill="${c}"/>`,
    (x, y, s, c) => `<path d="M${x} ${y}h${s}a${s} ${s} 0 0 1 ${-s} ${s}z" fill="${c}"/>`,
    (x, y, s, c) => `<path d="M${x + s} ${y + s}h${-s}a${s} ${s} 0 0 1 ${s} ${-s}z" fill="${c}"/>`,
    (x, y, s, c) => `<path d="M${x} ${y + s / 2}a${s / 2} ${s / 2} 0 0 1 ${s} 0z" fill="${c}"/>`,
    (x, y, s, c) => `<path d="M${x} ${y + s}L${x + s} ${y}v${s}z" fill="${c}"/>`,
    (x, y, s, c) => `<rect x="${x}" y="${y}" width="${s / 2}" height="${s}" fill="${c}"/>`,
  ];

  function drawPoster() {
    // One big shape on one side, small shapes in the squares that are left.
    const big = pick([0, 1, 2, 3]);
    let shapes = "";

    function square(x, y, size) {
      const back = pick(COLORS);
      const front = pick(COLORS.filter((color) => color !== back));
      shapes += `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="${back}"/>`;
      shapes += pick(SHAPES)(x, y, size, front);
    }

    const bigX = big % 2 ? 133.4 : 0;
    const bigY = big > 1 ? 133.4 : 0;
    for (let row = 0; row < 3; row++) {
      for (let column = 0; column < 3; column++) {
        const x = column * 133.4;
        const y = row * 133.4;
        const covered = x >= bigX && x < bigX + 266 && y >= bigY && y < bigY + 266;
        if (!covered) square(x, y, 133.4);
      }
    }
    square(bigX, bigY, 266.8);
    drawing.innerHTML = shapes;
  }

  posterButton.hidden = false;
  posterButton.addEventListener("click", drawPoster);
  drawPoster();
}
