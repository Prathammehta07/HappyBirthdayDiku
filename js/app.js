const $ = (s, el = document) => el.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Bunting flags (responsive across mobile & desktop)
function drawBunting() {
  const svg = $(".bunting");
  const w = Math.max(400, Math.round(innerWidth));
  const h = w > 720 ? 96 : 82;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const swags = w > 900 ? 4 : w > 600 ? 3 : 2;
  const span = w / swags;
  let d = `M-8 6`;
  for (let s = 0; s < swags; s++) {
    const x0 = s * span, cx = x0 + span / 2, x1 = (s + 1) * span;
    d += ` Q${cx} ${h * 0.62} ${x1} 8`;
  }
  let out = `<path d="${d}" fill="none" stroke="#d9a066" stroke-width="2.5"/>`;
  const step = 28;
  const count = Math.floor(w / step);
  const flagColors = ["#ff6b8b", "#ffd97d", "#ffa6c1"];
  for (let i = 0; i < count; i++) {
    const x = 14 + i * step;
    const sIdx = Math.min(swags - 1, Math.floor(x / span));
    const t = (x - sIdx * span) / span;
    const y0 = sIdx === 0 ? 6 : 8, y1 = 8;
    const y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * (h * 0.62) + t * t * y1;
    out += `<path d="M${x - 11} ${y - 1}L${x + 11} ${y + 1}L${x} ${y + 28}Z" fill="${flagColors[i % flagColors.length]}"/>`;
    if (i % 3 === 0) out += `<g fill="#fff9"><circle cx="${x - 3}" cy="${y + 7}" r="1.4"/><circle cx="${x + 4}" cy="${y + 10}" r="1.4"/><circle cx="${x}" cy="${y + 18}" r="1.4"/></g>`;
  }
  svg.innerHTML = out;
}
drawBunting();
addEventListener("resize", drawBunting);

// Floating hearts, petals, sparkles and balloons
if (!reduced) setInterval(() => {
  if (document.hidden || $("#fx").children.length > 22) return;
  const kinds = ["🎈", "💗", "🌸", "🎈", "✨", "🌷", "💕", "🎈"];
  const k = kinds[Math.random() * kinds.length | 0], el = document.createElement("i");
  el.textContent = k;
  if (k === "🎈" || k === "💗") el.className = "up";
  el.style.cssText = `left:${Math.random() * 100}%;font-size:${12 + Math.random() * 14}px;animation-duration:${7 + Math.random() * 6}s`;
  el.onanimationend = () => el.remove();
  $("#fx").append(el);
}, 700);

// Confetti
const cv = $("#confetti"), cx = cv.getContext("2d");
let bits = [], running = false;
function confetti(n = 160, x = innerWidth / 2, y = innerHeight * .6) {
  cv.width = innerWidth; cv.height = innerHeight;
  const colors = ["#ff7882", "#ffd54a", "#fff", "#b94f75", "#8ed1c6"];
  for (let i = 0; i < n; i++) bits.push({
    x, y, vx: (Math.random() - .5) * 14, vy: -Math.random() * 16 - 4,
    c: colors[i % colors.length], r: Math.random() * 6, s: 6 + Math.random() * 6, heart: i % 6 === 0
  });
  if (!running) { running = true; requestAnimationFrame(draw); }
}

// Poppable side balloons
document.querySelectorAll(".party-balloon").forEach(b => {
  b.onclick = () => {
    if (b.classList.contains("popped")) return;
    const r = b.getBoundingClientRect();
    b.classList.add("popped");
    confetti(55, r.left + r.width / 2, r.top + r.height / 2);
    setTimeout(() => b.classList.remove("popped"), 2600);
  };
});
function draw() {
  cx.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(b => b.y < cv.height + 30);
  for (const b of bits) {
    b.vy += .32; b.vx *= .985; b.vy = Math.min(b.vy, 4.5); b.x += b.vx; b.y += b.vy; b.r += .1;
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.fillStyle = b.c;
    if (b.heart) { cx.font = `${b.s * 2.4}px serif`; cx.fillStyle = "#e0213f"; cx.fillText("♥", 0, 0); }
    else cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
    cx.restore();
  }
  if (bits.length) requestAnimationFrame(draw); else running = false;
}

// Letters and modals
document.querySelectorAll(".letter").forEach(el => el.append($(`#${el.dataset.template || "letterText"}`).content.cloneNode(true)));
function openModal(m) { m.hidden = false; document.body.classList.add("locked"); $(".close", m)?.focus(); }
function closeModal(m) { m.hidden = true; document.body.classList.remove("locked"); }
function openBook() { $("#cover").hidden = false; $("#page").hidden = true; openModal($("#book")); }
$("#openBook").onclick = openBook;
$("#envelope").onclick = openBook;
$("#openNote").onclick = () => { openModal($("#note")); confetti(60); };
$("#cover").onclick = () => { $("#cover").hidden = true; $("#page").hidden = false; confetti(90); };
document.querySelectorAll(".modal").forEach(m => m.onclick = e => {
  if (e.target === m || e.target.closest(".close")) closeModal(m);
});
addEventListener("keydown", e => { if (e.key === "Escape") document.querySelectorAll(".modal:not([hidden])").forEach(closeModal); });
$(".scrapbtn").addEventListener("click", () => document.querySelectorAll(".modal:not([hidden])").forEach(closeModal));
new IntersectionObserver(entries => {
  $(".scrapbtn").classList.toggle("hidden", entries[0].isIntersecting);
}, { threshold: 0.25 }).observe($("#scrapbook"));

// Cake
let blown = false;
$("#blow").onclick = () => {
  blown = !blown;
  $("#cakeArt").classList.toggle("out", blown);
  $("#blow").textContent = blown ? "🔥 Relight the Candle" : "🌬️ Blow the Candle";
  $("#wish").textContent = blown ? "Yay! 🎉 May every wish of yours come true. Happy 20th, Diku! 💖" : "Close your eyes, make a wish, Diku…";
  if (blown) confetti(220);
};

// Interactive Gift Boxes
const giftGrid = $("#giftGrid"), giftStatus = $("#giftStatus"), giftToggle = $("#giftToggle");
function updateGiftStatus() {
  const cards = [...giftGrid.querySelectorAll(".gift-card")];
  const opened = cards.filter(c => c.classList.contains("open")).length;
  const total = cards.length;
  giftStatus.textContent = opened === total
    ? `All ${total} gifts unwrapped! 🎉`
    : `${opened} of ${total} gifts unwrapped`;
  giftToggle.textContent = opened === total ? "🎀 Wrap Boxes Again" : "🎁 Unwrap All Gifts";
}
function renderGifts() {
  giftGrid.innerHTML = "";
  (CONFIG.gifts || []).forEach(g => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "gift-card";
    btn.style.setProperty("--box", g.box);
    btn.style.setProperty("--ribbon", g.ribbon);
    btn.setAttribute("aria-label", `Open gift box: ${g.tag}`);
    btn.innerHTML = `
      <span class="gift-box" aria-hidden="true">
        <span class="gift-bow"></span>
        <span class="gift-lid"></span>
        <span class="gift-body">
          <span class="gift-tag">${g.tag}</span>
          <span class="gift-tap">Tap to open</span>
        </span>
      </span>
      <span class="gift-reveal">
        <span class="gift-icon" aria-hidden="true">${g.icon}</span>
        <strong class="gift-title">${g.title}</strong>
        <span class="gift-note">${g.note}</span>
      </span>`;
    btn.onclick = () => {
      const wasOpen = btn.classList.contains("open");
      if (!wasOpen) {
        btn.classList.add("open");
        btn.setAttribute("aria-label", `${g.title}: ${g.note}`);
        confetti(90);
        updateGiftStatus();
      } else {
        confetti(40);
      }
    };
    giftGrid.append(btn);
  });
  updateGiftStatus();
}
if (giftGrid && giftToggle) {
  renderGifts();
  giftToggle.onclick = () => {
    const cards = [...giftGrid.querySelectorAll(".gift-card")];
    const allOpen = cards.every(c => c.classList.contains("open"));
    cards.forEach((c, idx) => {
      c.classList.toggle("open", !allOpen);
      const g = CONFIG.gifts[idx];
      c.setAttribute("aria-label", allOpen ? `Open gift box: ${g.tag}` : `${g.title}: ${g.note}`);
    });
    if (!allOpen) confetti(180);
    updateGiftStatus();
  };
}

// Birthday Magazine
const magStage = $("#magStage"), magPrev = $("#magPrev"), magNext = $("#magNext");
const magCounter = $("#magCounter"), magDots = $("#magDots"), magStrip = $("#magStrip"), magBook = $("#magBook");
if (magStage && CONFIG.magazine) {
  const mag = CONFIG.magazine;
  const totalViews = mag.spreads.length + 2; // cover + spreads + back cover
  let view = 0;

  function renderPageCard(item, pageNum, chapter) {
    return `
      <article class="mag-page">
        <div class="mag-page-top"><span>${chapter}</span><span>Page ${String(pageNum).padStart(2, "0")}</span></div>
        <div class="mag-frame" data-zoom-src="${item.src}" data-zoom-alt="${item.title}">
          <img src="${item.src}" alt="${item.title}">
        </div>
        <h3>${item.title}</h3>
        <p>${item.caption}</p>
      </article>`;
  }

  function renderMagazine() {
    if (view === 0) {
      magStage.innerHTML = `
        <div class="mag-cover">
          <div class="mag-cover-meta">
            <span class="mag-issue">${mag.issue}</span>
            <h3 class="mag-masthead">${mag.title}</h3>
            <p class="mag-subhead">${mag.subtitle}</p>
            <ul class="mag-lines">${mag.coverLines.map(l => `<li>${l}</li>`).join("")}</ul>
            <button type="button" class="pill" id="magOpenBtn">📖 Open Magazine →</button>
          </div>
          <div class="mag-cover-photo" data-zoom-src="${mag.coverImg}" data-zoom-alt="Diku Birthday Magazine Cover">
            <img src="${mag.coverImg}" alt="Diku Birthday Magazine Cover">
            <span class="mag-stamp">20TH EDITION</span>
          </div>
        </div>`;
      $("#magOpenBtn").onclick = () => goMag(1);
    } else if (view <= mag.spreads.length) {
      const sp = mag.spreads[view - 1];
      const leftNum = view * 2;
      magStage.innerHTML = `
        <div class="mag-spread">
          ${renderPageCard(sp.left, leftNum, sp.chapter)}
          ${renderPageCard(sp.right, leftNum + 1, sp.chapter)}
        </div>`;
    } else {
      magStage.innerHTML = `
        <div class="mag-back">
          <span class="mag-issue">COLLECTOR'S EDITION • ${mag.issue}</span>
          <h3 class="mag-masthead">${mag.title}</h3>
          <blockquote>“20 chapters down, and a lifetime of favorite moments still to write together ❤️”</blockquote>
          <button type="button" class="pill" id="magRestartBtn">↺ Back to Cover</button>
          <div class="mag-barcode">05-12-2006 • DIKU-20 • PRATHAM</div>
        </div>`;
      $("#magRestartBtn").onclick = () => goMag(0);
    }

    magStage.querySelectorAll("[data-zoom-src]").forEach(el => {
      el.onclick = () => zoomPhoto(el.dataset.zoomSrc, el.dataset.zoomAlt);
    });

    magCounter.textContent = view === 0
      ? "Cover"
      : view <= mag.spreads.length
        ? `Spread ${view} of ${mag.spreads.length}`
        : "Back Cover";
    magPrev.disabled = view === 0;
    magNext.disabled = view === totalViews - 1;

    magDots.querySelectorAll(".mag-dot").forEach((d, i) => d.classList.toggle("active", i === view));
    magStrip.querySelectorAll(".mag-thumb").forEach(t => {
      t.classList.toggle("active", Number(t.dataset.spread) === view);
    });
  }

  function goMag(nextView) {
    view = Math.max(0, Math.min(totalViews - 1, nextView));
    renderMagazine();
  }

  for (let i = 0; i < totalViews; i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "mag-dot";
    dot.textContent = i === 0 ? "Cover" : i <= mag.spreads.length ? String(i).padStart(2, "0") : "End";
    dot.onclick = () => goMag(i);
    magDots.append(dot);
  }

  mag.spreads.forEach((sp, idx) => {
    [sp.left, sp.right].forEach(item => {
      const thumb = document.createElement("button");
      thumb.type = "button";
      thumb.className = "mag-thumb";
      thumb.dataset.spread = String(idx + 1);
      thumb.setAttribute("aria-label", `Jump to ${item.title}`);
      thumb.innerHTML = `<img src="${item.src}" alt="${item.title}" loading="lazy">`;
      thumb.onclick = () => goMag(idx + 1);
      magStrip.append(thumb);
    });
  });

  magPrev.onclick = () => goMag(view - 1);
  magNext.onclick = () => goMag(view + 1);
  magBook.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") goMag(view - 1);
    if (e.key === "ArrowRight") goMag(view + 1);
  });
  renderMagazine();
}

// Music
const audio = $("#audio"), playBtn = $("#play");
audio.src = CONFIG.music;
let started = false, songURL;
function label(text, on) { playBtn.innerHTML = `🎵 <span>${text}</span>`; playBtn.setAttribute("aria-label", text + " music"); playBtn.classList.toggle("playing", on); }
playBtn.onclick = () => audio.paused ? audio.play().catch(() => label("Retry", false)) : audio.pause();
audio.onplay = () => { started = true; label("Pause", true); };
audio.onpause = () => label(started ? "Resume" : "Play", false);
function useSong(blob) {
  if (songURL) URL.revokeObjectURL(songURL);
  songURL = URL.createObjectURL(blob);
  started = false; audio.src = songURL; label("Play", false);
}

// Device storage (falls back silently if unavailable)
const dbReady = new Promise(res => {
  try {
    const r = indexedDB.open("diku-birthday", 1);
    r.onupgradeneeded = () => { r.result.createObjectStore("photos", { autoIncrement: true }); r.result.createObjectStore("song"); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => res(null);
  } catch { res(null); }
});
async function store(name, fn) {
  const db = await dbReady;
  if (!db) return;
  return new Promise(res => {
    const tx = db.transaction(name, "readwrite"), req = fn(tx.objectStore(name));
    tx.oncomplete = () => res(req.result);
    tx.onerror = tx.onabort = () => res();
  });
}
$("#musicInput").onchange = e => {
  const f = e.target.files[0];
  if (!f) return;
  useSong(f); audio.play().catch(() => {});
  store("song", s => s.put(f, "current"));
};
store("song", s => s.get("current")).then(b => b && useSong(b));

// Gallery
function zoomPhoto(src, caption) {
  const z = document.createElement("div"), big = new Image();
  z.className = "modal zoom"; big.src = src; big.alt = caption; z.append(big);
  z.onclick = () => z.remove(); document.body.append(z);
}
const io = new IntersectionObserver(list => list.forEach(x => { if (x.isIntersecting) { x.target.classList.add("show"); io.unobserve(x.target); } }));
function addPhoto(src, caption, onDelete) {
  const fig = document.createElement("figure"), img = new Image(), cap = document.createElement("figcaption");
  fig.className = "polaroid"; img.src = src; img.alt = caption; img.loading = "lazy"; cap.textContent = caption;
  img.onclick = () => zoomPhoto(src, caption);
  fig.append(img, cap);
  if (onDelete) {
    const del = document.createElement("button");
    del.className = "del"; del.textContent = "✕"; del.setAttribute("aria-label", "Remove photo");
    del.onclick = () => { onDelete(); fig.remove(); };
    fig.append(del);
  }
  $("#gallery").append(fig); io.observe(fig);
}
CONFIG.photos.forEach(p => addPhoto(p.src, p.caption));

const captions = ["A happy memory 💗", "Pure joy ✨", "Forever favourite 🌸", "Smile please 📸"];
let count = 0;
const showUpload = (blob, key) => addPhoto(URL.createObjectURL(blob), captions[count++ % captions.length], () => key !== undefined && store("photos", s => s.delete(key)));

// Shrink large camera photos before saving
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = bmp.width * k; c.height = bmp.height * k;
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(res, "image/jpeg", .85));
}
$("#photoInput").onchange = async e => {
  for (const f of [...e.target.files]) {
    try { const b = await shrink(f); showUpload(b, await store("photos", s => s.add(b))); }
    catch { alert(`Sorry, "${f.name}" could not be opened. Please use a JPG or PNG.`); }
  }
  e.target.value = "";
};
(async () => {
  const keys = await store("photos", s => s.getAllKeys()) || [];
  for (const k of keys) showUpload(await store("photos", s => s.get(k)), k);
})();
