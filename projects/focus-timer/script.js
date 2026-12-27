const SAVE_KEY = "focus-timer";
const PAGE_TITLE = document.title;
const LIMITS = { focus: 180, break: 60 };

// While the timer runs we save the moment it will END (endsAt), not a counter.
// A counter drifts when the browser slows down a background tab. The clock does not.
let state = {
  mode: "focus",          // "focus" or "break"
  minutes: { focus: 25, break: 5 },
  remaining: 25 * 60000,  // milliseconds left while paused
  endsAt: null,           // a time from Date.now(), or null when paused
  sessions: 0,
  day: today(),
};

const $ = (id) => document.getElementById(id);

function today() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
const fullTime = () => state.minutes[state.mode] * 60000;
const timeLeft = () => (state.endsAt === null ? state.remaining : Math.max(0, state.endsAt - Date.now()));

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch { /* saving is optional */ }
}

function start() {
  state.endsAt = Date.now() + state.remaining;
  $("message").textContent = "";
  save();
  draw();
}

function pause() {
  state.remaining = timeLeft();
  state.endsAt = null;
  save();
  draw();
}

function changeMode(mode) {
  state.mode = mode;
  state.endsAt = null;
  state.remaining = fullTime();
  save();
  draw();
}

// The session count starts again at midnight.
function startNewDay() {
  if (state.day === today()) return;
  state.day = today();
  state.sessions = 0;
}

function finish() {
  startNewDay(); // before counting, so a session that ends after midnight still counts
  if (state.mode === "focus") {
    state.sessions += 1;
    changeMode("break");
    $("message").textContent = "Session done. Take your break.";
  } else {
    changeMode("focus");
    $("message").textContent = "Break over. Ready for the next session?";
  }
}

function draw() {
  startNewDay();
  const running = state.endsAt !== null;
  const seconds = Math.ceil(timeLeft() / 1000);
  const minutes = Math.floor(seconds / 60);
  const clock = `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const name = state.mode === "focus" ? "Focus" : "Break";

  $("timer").dataset.mode = state.mode;
  $("mode-title").textContent = name;
  const colon = document.createElement("span"); // the colon gets its own, narrower width
  colon.textContent = ":";
  $("time").replaceChildren(clock.slice(0, -3), colon, clock.slice(-2));
  $("time").classList.toggle("long", minutes > 99);
  $("bar").style.transform = `scaleX(${Math.max(0, 1 - timeLeft() / fullTime())})`;
  $("toggle").textContent = running ? "Pause" : state.remaining < fullTime() ? "Resume" : "Start";
  $("skip").textContent = state.mode === "focus" ? "Skip to break" : "Skip to focus";
  $("sessions").textContent = `${state.sessions} ${state.sessions === 1 ? "session" : "sessions"} today`;
  document.title = running ? `${clock} ${name}` : PAGE_TITLE;
}

function tick() {
  if (state.endsAt === null) return;
  if (timeLeft() === 0) finish();
  else draw();
}

$("toggle").addEventListener("click", () => (state.endsAt === null ? start() : pause()));
$("reset").addEventListener("click", () => { $("message").textContent = ""; changeMode(state.mode); });
$("skip").addEventListener("click", () => {
  $("message").textContent = "";
  changeMode(state.mode === "focus" ? "break" : "focus");
});
$("settings").addEventListener("submit", (event) => event.preventDefault());

for (const mode of ["focus", "break"]) {
  const input = $(mode + "-minutes");
  input.addEventListener("change", () => {
    const value = Number(input.value);
    const valid = Number.isInteger(value) && value >= 1 && value <= LIMITS[mode];
    input.setAttribute("aria-invalid", String(!valid));
    $("settings-error").textContent = valid ? "" : `Use a whole number from 1 to ${LIMITS[mode]}.`;
    if (!valid) return;

    const untouched = state.endsAt === null && state.remaining === fullTime();
    state.minutes[mode] = value;
    if (state.mode === mode) {
      if (untouched) state.remaining = fullTime();
      else $("message").textContent = "The new length starts next time, or press Reset.";
    }
    save();
    draw();
  });
}

// ---------- Start ----------
try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
  if (saved && saved.minutes && LIMITS[saved.mode]) state = { ...state, ...saved };
} catch { /* nothing saved yet */ }
$("focus-minutes").value = state.minutes.focus;
$("break-minutes").value = state.minutes.break;
draw();
tick();
setInterval(tick, 250);
document.addEventListener("visibilitychange", tick);
