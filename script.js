const C = CONFIG, $ = id => document.getElementById(id);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e };
const R = matchMedia("(prefers-reduced-motion:reduce)").matches;
const gh = "https://github.com/" + C.github;
const initials = C.name.split(" ").map(w => w[0]).join("");

/* ---- Fill content from config.js ---- */
document.title = C.name + " | Portfolio";
$("brand").textContent = $("initials").textContent = initials;
$("hello").textContent = C.hello; $("name").textContent = $("bname").textContent = C.name;
$("bio").textContent = C.bio; $("brole").textContent = C.roles[0];
const ph = $("photo"); ph.alt = C.name; ph.src = C.photo; ph.onerror = () => ph.remove();
C.facts.forEach(([k, v]) => { const li = el("li"); li.append(el("span", "", k), el("b", "", v)); $("facts").append(li) });
$("foot").textContent = "© " + new Date().getFullYear() + " " + C.name;

const btn = (t, h, m) => { const a = el("a", "btn" + (m ? " main" : ""), t); a.href = h; if (h.startsWith("http")) { a.target = "_blank"; a.rel = "noopener" } return a };
$("cta").append(btn("View projects", "#projects", 1), btn("GitHub", gh));
if (C.links.resume) $("cta").append(btn("Resume", C.links.resume));
$("githubLink").append(btn("Visit GitHub Profile", gh, 1));
$("contactLinks").append(btn("GitHub", gh, 1));
if (C.links.email) $("contactLinks").append(btn("Email", "mailto:" + C.links.email));
if (C.links.linkedin) $("contactLinks").append(btn("LinkedIn", C.links.linkedin));

C.skills.forEach((s, i) => { const e = el("span", "", s); e.style.transform = `rotateY(${i * 360 / C.skills.length}deg) translateZ(240px)`; $("ring").append(e) });

C.projects.forEach(p => {
  const c = el("article", "card"), t = el("div", "tags"), a = el("a", "", "View on GitHub");
  p.tags.forEach(x => t.append(el("span", "", x)));
  a.href = p.link || gh; a.target = "_blank"; a.rel = "noopener";
  c.append(el("h3", "", p.title), el("p", "", p.desc), t, a);
  $("projectGrid").append(c); if (!R) tilt(c, c, 10);
});

/* ---- 3D tilt + badge flip ---- */
function tilt(listen, target, max) {
  listen.addEventListener("mousemove", e => {
    const r = listen.getBoundingClientRect();
    target.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * max + "deg");
    target.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * max + "deg");
  });
  listen.addEventListener("mouseleave", () => { target.style.setProperty("--rx", "0deg"); target.style.setProperty("--ry", "0deg") });
}
const badge = $("badge");
if (!R) tilt($("scene"), badge, 24);
badge.onclick = () => badge.classList.toggle("flip");
badge.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); badge.click() } };

/* ---- Typing effect ---- */
let ri = 0, ci = 0, del = 0;
(function type() {
  const w = C.roles[ri], ty = $("typed");
  if (R) { ty.textContent = w; return }
  ci += del ? -1 : 1; ty.textContent = w.slice(0, ci);
  let d = del ? 35 : 70;
  if (!del && ci == w.length) { del = 1; d = 1600 } else if (del && !ci) { del = 0; ri = (ri + 1) % C.roles.length; d = 300 }
  setTimeout(type, d);
})();

/* ---- Theme toggle ---- */
const root = document.documentElement; let col;
const setCol = () => col = getComputedStyle(root).getPropertyValue("--c1").trim();
try { root.dataset.theme = localStorage.getItem("theme") || "dark" } catch (e) { root.dataset.theme = "dark" }
$("theme").onclick = () => {
  const n = root.dataset.theme == "dark" ? "light" : "dark"; root.dataset.theme = n;
  try { localStorage.setItem("theme", n) } catch (e) { } setCol();
};

/* ---- 3D particle field (reacts to mouse) ---- */
const cv = $("bg"), g = cv.getContext("2d"); let W, H, mx = 0, my = 0, t = 0;
const P = Array.from({ length: 90 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() * 2 - 1 }));
const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight };
size(); addEventListener("resize", size);
addEventListener("mousemove", e => { mx = e.clientX / W - .5; my = e.clientY / H - .5 });
function draw() {
  t += .0025; const ang = t + mx * .8, ca = Math.cos(ang), sa = Math.sin(ang);
  g.clearRect(0, 0, W, H); g.fillStyle = g.strokeStyle = col;
  const q = P.map(p => { const X = p.x * ca - p.z * sa, Z = p.x * sa + p.z * ca, s = 1.6 / (2.2 - Z); return [W / 2 + X * W * .42 * s, H / 2 + (p.y + my * .4) * H * .42 * s, s] });
  q.forEach((a, i) => {
    g.globalAlpha = .7; g.beginPath(); g.arc(a[0], a[1], a[2] * 1.6, 0, 7); g.fill();
    for (let j = i + 1; j < q.length; j++) {
      const d = Math.hypot(a[0] - q[j][0], a[1] - q[j][1]);
      if (d < 110) { g.globalAlpha = (1 - d / 110) * .25; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(q[j][0], q[j][1]); g.stroke() }
    }
  });
  if (!R) requestAnimationFrame(draw);
}
setCol(); draw();

/* ---- Live GitHub stats and latest repos ---- */
fetch("https://api.github.com/users/" + C.github).then(r => r.json()).then(u => {
  if (!u.login) throw 0;
  [["Public repos", u.public_repos], ["Followers", u.followers], ["Following", u.following]].forEach(([k, v]) => {
    const s = el("div", "stat"); s.append(el("b", "", v), el("span", "", k)); $("stats").append(s);
  });
  return fetch(`https://api.github.com/users/${C.github}/repos?sort=updated&per_page=6`);
}).then(r => r.json()).then(rs => rs.forEach(r => {
  const a = el("a", "repo"); a.href = r.html_url; a.target = "_blank"; a.rel = "noopener";
  a.append(el("b", "", r.name), el("span", "", [r.language, r.stargazers_count ? "★ " + r.stargazers_count : ""].filter(Boolean).join("  ")));
  $("repos").append(a);
})).catch(() => { $("github").hidden = true });
