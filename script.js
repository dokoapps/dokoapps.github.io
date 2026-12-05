const APPS = [
{ name: "SkyWake Alarm", desc: "Alarm with missions: sky, light, math, shake.", status: "soon", label: "Android · Play Store soon", icon: "⏰", c1: "#1d3a7a", c2: "#6a4bb0" },
{ name: "Fasting Timer", desc: "Simple fasting timer with a clean daily log.", status: "planned", label: "Planned", icon: "⌛", c1: "#2c4a2e", c2: "#3f7d4a" },
{ name: "Water Buddy", desc: "Gentle reminders to drink water through the day.", status: "planned", label: "Planned", icon: "💧", c1: "#0f4c5c", c2: "#2a9d8f" },
{ name: "Plant Care", desc: "Track watering days for every plant at home.", status: "planned", label: "Planned", icon: "🌿", c1: "#3a5a1a", c2: "#7aa83a" }
];
const GAMES = [
{ name: "Sky Dash", desc: "Run, jump and collect stars across the clouds.", cat: "Arcade", status: "soon", label: "Coming soon", icon: "🚀", c1: "#3b2a6b", c2: "#8b5cf6" },
{ name: "Tile Match", desc: "Match tiles in quick rounds for a five-minute break.", cat: "Puzzle", status: "soon", label: "Coming soon", icon: "🧩", c1: "#6b2a4a", c2: "#ff6fa6" },
{ name: "Quick Sums", desc: "A fast math game that gets harder as you go.", cat: "Brain", status: "planned", label: "Planned", icon: "➕", c1: "#1d4a6b", c2: "#5ad2ff" },
{ name: "Hex Stack", desc: "Stack hexagons by colour before the board fills up.", cat: "Puzzle", status: "planned", label: "Planned", icon: "⬢", c1: "#6b4a1d", c2: "#f5b041" }
];
const CATEGORIES = ["All", "Arcade", "Puzzle", "Brain"];
let activeCat = "All";
const $ = (sel) => document.querySelector(sel);
function tileHTML(item) {
const cat = item.cat ? `<p>${item.cat}</p>` : "";
return `
<article class="tile" style="--c1:${item.c1};--c2:${item.c2}">
<span class="icon" aria-hidden="true">${item.icon}</span>
<span class="badge ${item.status === "soon" ? "soon" : "planned"}">${item.label}</span>
<h4>${item.name}</h4>
<p>${item.desc}</p>
${cat}
</article>`;
}
function renderApps() {
$("#app-grid").innerHTML = APPS.map(tileHTML).join("");
}
function renderChips() {
$("#chips").innerHTML = CATEGORIES.map((c) =>
`<button class="chip ${c === activeCat ? "active" : ""}" data-cat="${c}" type="button">${c}</button>`
).join("");
}
function renderGames() {
const q = $("#search").value.trim().toLowerCase();
const list = GAMES.filter((g) =>
(activeCat === "All" || g.cat === activeCat) &&
(g.name.toLowerCase().includes(q) || g.desc.toLowerCase().includes(q))
);
$("#game-grid").innerHTML = list.map(tileHTML).join("");
$("#empty").hidden = list.length > 0;
}
const toggle = document.querySelector(".menu-toggle");
toggle.addEventListener("click", () => {
const open = $("#menu").classList.toggle("open");
toggle.setAttribute("aria-expanded", String(open));
});
document.querySelectorAll(".menu a").forEach((a) =>
a.addEventListener("click", () => {
$("#menu").classList.remove("open");
toggle.setAttribute("aria-expanded", "false");
})
);
$("#chips").addEventListener("click", (e) => {
const btn = e.target.closest(".chip");
if (!btn) return;
activeCat = btn.dataset.cat;
renderChips();
renderGames();
});
$("#search").addEventListener("input", renderGames);
const io = new IntersectionObserver((entries) => {
entries.forEach((en) => {
if (en.isIntersecting) {
en.target.classList.add("in");
io.unobserve(en.target);
}
});
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
const counted = new WeakSet();
const countIO = new IntersectionObserver((entries) => {
entries.forEach((en) => {
if (!en.isIntersecting || counted.has(en.target)) return;
counted.add(en.target);
const el = en.target;
const target = Number(el.dataset.count);
const start = performance.now();
const step = (now) => {
const p = Math.min((now - start) / 1200, 1);
el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
if (p < 1) requestAnimationFrame(step);
};
requestAnimationFrame(step);
});
}, { threshold: 0.5 });
document.querySelectorAll("[data-count]").forEach((el) => countIO.observe(el));
function tick() {
const d = new Date();
$("#clock").textContent = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
tick();
setInterval(tick, 10000);
const math = { a: 0, b: 0, solved: 0, goal: 3 };
function newSum() {
math.a = 2 + Math.floor(Math.random() * 12);
math.b = 2 + Math.floor(Math.random() * 12);
const el = $("#sum");
el.textContent = `${math.a} + ${math.b} = ?`;
el.classList.remove("pop");
void el.offsetWidth;
el.classList.add("pop");
}
function setMathProgress() {
$("#math-bar").style.width = `${(math.solved / math.goal) * 100}%`;
}
$("#math-form").addEventListener("submit", (e) => {
e.preventDefault();
const input = $("#answer");
const status = $("#math-status");
if (Number(input.value) === math.a + math.b) {
math.solved++;
input.value = "";
setMathProgress();
if (math.solved >= math.goal) {
status.textContent = "Mission complete. Alarm stopped!";
status.className = "status ok";
$("#sum").textContent = "Good morning!";
} else {
status.textContent = `Correct. ${math.goal - math.solved} to go.`;
status.className = "status ok";
newSum();
}
} else {
status.textContent = "Not quite. Try again.";
status.className = "status bad";
input.select();
}
});
const shake = { count: 0, goal: 20, last: 0 };
function addShake() {
if (shake.count >= shake.goal) return;
shake.count++;
$("#shake-count").textContent = shake.count;
$("#shake-bar").style.width = `${(shake.count / shake.goal) * 100}%`;
const box = $("#shake-box");
box.classList.remove("wobble");
void box.offsetWidth;
box.classList.add("wobble");
if (shake.count >= shake.goal) {
$("#shake-status").textContent = "Mission complete. Alarm stopped!";
$("#shake-status").className = "status ok";
}
}
$("#shake-btn").addEventListener("click", addShake);
function onMotion(e) {
const a = e.accelerationIncludingGravity;
if (!a) return;
const g = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2) / 9.81;
const now = Date.now();
if (g > 2.1 && now - shake.last > 350) {
shake.last = now;
addShake();
}
}
if ("DeviceMotionEvent" in window) {
const enable = () => {
if (typeof DeviceMotionEvent.requestPermission === "function") {
DeviceMotionEvent.requestPermission().then((s) => {
if (s === "granted") window.addEventListener("devicemotion", onMotion);
}).catch(() => {});
} else {
window.addEventListener("devicemotion", onMotion);
}
};
$("#shake-btn").addEventListener("click", enable, { once: true });
}
$("#year").textContent = new Date().getFullYear();
renderApps();
renderChips();
renderGames();
newSum();
