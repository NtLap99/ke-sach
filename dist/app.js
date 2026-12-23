const $ = (s) => document.querySelector(s);
const icons = {
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  volume:
    '<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
  stop: '<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
  compass:
    '<circle cx="12" cy="12" r="9.5"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
  books: '<path d="M3 4h4v16H3zM10 4v16m3-15 4-1 4 15-4 1zM3 8h4"/>',
  shield:
    '<path d="M12 2c3 2 6 3 9 3v6c0 5-4 9-9 11-5-2-9-6-9-11V5c3 0 6-1 9-3Z"/><path d="m8 12 3 3 5-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
  heart:
    '<path d="M20.4 5.6a5.4 5.4 0 0 0-7.6 0l-.8.9-.8-.9a5.4 5.4 0 0 0-7.6 7.7L12 21l8.4-7.7a5.4 5.4 0 0 0 0-7.7Z"/>',
  book: '<path d="M12 6Q7 3 2 5v15q5-2 10 0 5-2 10 0V5q-5-2-10 1v14"/>',
  star: '<path d="m12 2 3.1 6.3 7 1-5.1 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5.1-5 7-1Z"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  filter:
    '<path d="M3 7h5m4 0h9M3 17h9m4 0h5"/><circle cx="10" cy="7" r="2.2"/><circle cx="14" cy="17" r="2.2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  link: '<path d="M10 13a4.5 4.5 0 0 0 6.6.4l4-4a4.5 4.5 0 0 0-6.4-6.3l-2.1 2.1M14 11a4.5 4.5 0 0 0-6.6-.4l-4 4a4.5 4.5 0 0 0 6.4 6.3l2.1-2.1"/>',
  check: '<path d="m4 13 5 5L20 6"/>',
};
const icon = (name) =>
  '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  icons[name] +
  "</svg>";
const stack =
  '<svg class="stack" viewBox="0 0 44 44" aria-hidden="true"><g transform="rotate(-9 22 22)"><rect x="3" y="28" width="36" height="11" rx="4" fill="#358772"/><path fill="#fff1cf" d="M8 30h30v6H8q-5-3 0-6"/></g><g transform="rotate(6 22 22)"><rect x="6" y="17" width="35" height="11" rx="4" fill="#ffb531"/><path fill="#fff0cb" d="M7 19h29q5 3 0 6H7"/></g><g transform="rotate(-9 22 22)"><rect x="5" y="6" width="33" height="11" rx="4" fill="#ea7851"/><path fill="#fff6d9" d="M10 8h27v6H10q-5-3 0-6"/><path d="M25 11h5v10l-2-2-3 2Z" fill="#287c62"/></g></svg>';
document
  .querySelectorAll("[data-i]")
  .forEach((e) => (e.outerHTML = icon(e.dataset.i)));
const readingDefaults = {
  layout: "book",
  mode: "day",
  flip: "paper",
  pace: "normal",
  style: "warm",
  motion: true,
  scenery: true,
  sky: true,
};
let prefs = { ...readingDefaults, hearts: [], history: {}, font: 1 };
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem("mam-v1")));
} catch {}
const reader = $("#reader"),
  pop = $("#popup"),
  search = $("#search");
let current, page, answerOrder, timer;
if (!prefs.expandedStories) {
  for (const book of books) {
    const h = prefs.history[book.id];
    if (h && book.pageMap)
      h.page = h.done ? book.pages.length : (book.pageMap[h.page] ?? 0);
  }
  prefs.expandedStories = true;
  save();
}
if (!prefs.mergedEditions) {
  migrateShelf(prefs);
  prefs.mergedEditions = true;
  save();
}
function refreshLibrary() {
  document.dispatchEvent(new Event("mam-refresh"));
}
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => t.classList.remove("show"), 2100);
}
function save() {
  try {
    localStorage.setItem("mam-v1", JSON.stringify(prefs));
  } catch {
    toast("Trình duyệt chưa cho phép lưu trên thiết bị này.");
  }
}
function setFont(delta = 0) {
  prefs.font = Math.min(3, Math.max(0, prefs.font + delta));
  document.documentElement.style.setProperty(
    "--size",
    [1.12, 1.32, 1.55, 1.8][prefs.font] + "rem",
  );
  document
    .querySelectorAll("[data-font]")
    .forEach(
      (b) =>
        (b.disabled =
          +b.dataset.font < 0 ? prefs.font === 0 : prefs.font === 3),
    );
  if (delta) save();
}
function love(id) {
  const yes = prefs.hearts.includes(id);
  prefs.hearts = yes
    ? prefs.hearts.filter((n) => n !== id)
    : [id, ...prefs.hearts];
  save();
  document.querySelectorAll('[data-heart="' + id + '"]').forEach((b) => {
    b.classList.toggle("loved", !yes);
    b.setAttribute("aria-pressed", !yes);
    b.setAttribute(
      "aria-label",
      (yes ? "Yêu thích " : "Bỏ yêu thích ") + bookById(id).title,
    );
  });
  if (!reader.open) {
    refreshLibrary();
    toast(yes ? "Đã bỏ khỏi mục yêu thích" : "Đã thêm vào mục yêu thích");
  }
}
const simple = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/m[uư]oi van/g, "10 van")
    .replace(/[\s–—-]+/g, " ")
    .trim();
function link(url, label) {
  return (
    '<a class="sourcelink" href="' +
    url +
    '" target="_blank" rel="noopener noreferrer">' +
    icon("link") +
    label +
    "</a>"
  );
}
function references(book) {
  if (!book.url) return "<p>" + book.source + " (PDF)</p>";
  const extra = (book.moreSources || [])
    .map(([url, name]) => link(url, name))
    .join("");
  return (
    "<div>" +
    link(book.url, book.source) +
    extra +
    (book.pdfSource ? "<p>" + book.pdfSource + " (PDF)</p>" : "") +
    "</div>"
  );
}
function edition(e) {
  return (
    '<div class="edition"><strong>' +
    e.name +
    "</strong><span>" +
    e.author +
    "</span><span>ISBN " +
    e.isbn +
    "</span>" +
    link(e.url, "Xem tại NXB Kim Đồng") +
    "</div>"
  );
}
$("#sources").innerHTML =
  '<h2>Nguồn sách</h2><p>Thư viện có các bài do Mầm biên soạn và ba tuyển tập PDF gồm 100 truyện cổ tích Việt Nam cho trẻ em và 10 vạn câu hỏi vì sao cho bé (tập 1, tập 2). Mỗi truyện và câu hỏi đều có tranh minh họa do AI tạo. Các bản trùng được gộp thành một bài, kèm số trang PDF để tra cứu. Độ tuổi và số trang trên thẻ sách áp dụng cho bản đọc tại đây.</p><h3>Ấn bản của NXB Kim Đồng</h3><p>Gia đình có thể xem thông tin sách gốc tại nhà xuất bản. Mầm không đăng toàn văn hay bản quét các ấn bản này.</p><div class="sourcegrid">' +
  editions.map(edition).join("") +
  "</div><h3>Tài liệu theo từng bài đọc</h3>" +
  books
    .map(
      (b) =>
        '<div class="reference"><strong>' +
        b.title +
        "</strong>" +
        references(b) +
        "</div>",
    )
    .join("");
const fontControls =
  '<button class="round" data-font="-1" aria-label="Giảm cỡ chữ">A−</button><button class="round" data-font="1" aria-label="Tăng cỡ chữ">A+</button>';
function popup(title, body) {
  pop.innerHTML =
    '<div class="heading"><h2 id="popTitle">' +
    title +
    '</h2><button class="round" aria-label="Đóng" data-close="popup">' +
    icon("x") +
    "</button></div>" +
    body;
  setFont();
  pop.showModal();
}
const options = {
  layout: [
    "Bố cục",
    { book: "Sách tranh", single: "Một trang", focus: "Chỉ chữ" },
  ],
  mode: ["Màu giấy", { day: "Giấy sáng", cream: "Vàng dịu", night: "Ban đêm" }],
  flip: [
    "Chuyển trang",
    {
      paper: "Lật 3D",
      slide: "Trượt ngang",
      vertical: "Trượt dọc",
      cube: "Xoay khối",
      fade: "Mờ dần",
      off: "Tức thì",
    },
  ],
  pace: ["Tốc độ chuyển trang", { slow: "Chậm", normal: "Vừa", fast: "Nhanh" }],
  style: ["Cách kể", { warm: "Ấm áp", joy: "Vui nhộn", sleep: "Ru ngủ" }],
};
function switches(key) {
  const [title, items] = options[key];
  return (
    '<fieldset class="picks" data-picks="' +
    key +
    '"><legend>' +
    title +
    "</legend><div>" +
    Object.entries(items)
      .map(
        ([value, text]) =>
          '<button data-key="' +
          key +
          '" data-value="' +
          value +
          '">' +
          text +
          "</button>",
      )
      .join("") +
    "</div></fieldset>"
  );
}
function settings() {
  stopReading();
  paper.clean();
  function check(id, title, checked) {
    return (
      '<label class="motion-setting">' +
      title +
      '<input type="checkbox" id="' +
      id +
      '" ' +
      (checked ? "checked" : "") +
      "></label>"
    );
  }
  pop.classList.add("preferences");
  popup(
    "Kiểu đọc",
    '<div class="tabs"><button data-panel="page">Trang sách</button><button data-panel="effects">Hiệu ứng</button><button data-panel="audio">Giọng kể</button></div>' +
      '<div class="sample"><div id="demo" aria-hidden="true"></div><button class="try" type="button">Thử lật trang ' +
      icon("right") +
      "</button></div>" +
      '<div data-pane="page">' +
      switches("layout") +
      switches("mode") +
      '<div class="row setting"><strong>Cỡ chữ</strong><div class="row">' +
      fontControls +
      "</div></div></div>" +
      '<div data-pane="effects" hidden>' +
      switches("flip") +
      switches("pace") +
      check("scenery", "Chuyển động trên tranh", prefs.scenery !== false) +
      check("sky", "Chim và vật bay trong thư viện", prefs.sky !== false) +
      check("motion", "Bật hiệu ứng", paper.active()) +
      '<small id="reduced" hidden>Thiết bị đang bật chế độ giảm chuyển động.</small></div>' +
      '<div data-pane="audio" hidden>' +
      switches("style") +
      '<label class="opt">Giọng tiếng Việt<select id="voice"></select></label>' +
      check("auto", "Nghe liên tục và tự lật trang", prefs.auto !== false) +
      "</div>" +
      '<div class="pref-actions"><button data-defaults>Mặc định</button><button class="primary" data-close="popup">Xong</button></div>',
  );
  const demo = $("#demo");
  const book = reader.open ? current : bookById(9);
  let sample = reader.open ? page % book.pages.length : 0;
  function preview(flip = false) {
    if (flip) sample = (sample + 1) % book.pages.length;
    const line = sentences(book.pages[sample])[0];
    const html =
      '<div class="spread">' +
      scene(book, sample, false) +
      '<div class="text"><div class="content"><strong>' +
      book.title +
      "</strong><div>" +
      line +
      "</div></div></div></div>";
    demo.dataset.layout = prefs.layout;
    demo.dataset.mode = prefs.mode;
    demo.inert = true;
    if (flip) paper.render(html, 1, book.id, demo);
    else demo.innerHTML = html;
  }
  function sync(flip = false) {
    paper.refresh();
    pop
      .querySelectorAll("[data-key]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          prefs[b.dataset.key] === b.dataset.value,
        ),
      );
    $('[data-picks="pace"]').disabled = !paper.active() || prefs.flip === "off";
    $('[data-picks="flip"]').disabled = !paper.active();
    $("#sky").checked = prefs.sky !== false;
    $("#sky").disabled = !paper.active();
    $("#scenery").checked = prefs.scenery;
    $("#scenery").disabled = !paper.active() || prefs.layout === "focus";
    $("#auto").checked = prefs.auto !== false;
    $("#reduced").hidden = !$("#motion").disabled;
    preview(flip);
  }
  function tab(name) {
    pop
      .querySelectorAll("[data-panel]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.panel === name));
    pop
      .querySelectorAll("[data-pane]")
      .forEach((p) => (p.hidden = p.dataset.pane !== name));
    $(".sample").hidden = name === "audio";
    pop.scrollTop = 0;
  }
  updateVoiceOptions();
  $("#voice").onchange = (e) => {
    prefs.voice = e.target.value;
    save();
  };
  for (const id of ["motion", "scenery", "sky", "auto"])
    $("#" + id).onchange = (e) => {
      prefs[id] = e.target.checked;
      save();
      sync();
    };
  pop
    .querySelectorAll("[data-panel]")
    .forEach((b) => (b.onclick = () => tab(b.dataset.panel)));
  pop.querySelectorAll("[data-key]").forEach(
    (b) =>
      (b.onclick = () => {
        prefs[b.dataset.key] = b.dataset.value;
        save();
        sync(["flip", "pace"].includes(b.dataset.key));
      }),
  );
  $(".try").onclick = () => preview(true);
  $("[data-defaults]").onclick = () => {
    Object.assign(prefs, readingDefaults, { font: 1, voice: "", auto: true });
    setFont();
    save();
    updateVoiceOptions();
    sync();
  };
  tab("page");
  sync();
}
$("#profile").onclick = settings;
function source() {
  if (!current.url) {
    popup(
      "Nguồn bài đọc",
      "<strong>" +
        current.title +
        "</strong>" +
        references(current) +
        "<p>" +
        current.topic +
        " · " +
        (current.genre || "Hỏi đáp khoa học") +
        "</p>",
    );
    return;
  }
  popup(
    "Nguồn bài đọc",
    "<strong>" +
      current.title +
      "</strong><p>" +
      (current.group !== 1
        ? "Bài giải thích do Mầm biên soạn dựa trên tài liệu khoa học."
        : "Mầm kể lại bằng lời văn mới dựa trên truyện " +
          (current.cat === 4 ? "ngụ ngôn Aesop." : "dân gian Việt Nam.")) +
      " Tranh minh họa do AI tạo.</p>" +
      (current.id === 43
        ? "<p>Bản kể đã lược bỏ các cảnh bạo lực và phần trả thù ở cuối truyện.</p>"
        : "") +
      references(current) +
      (current.edition != null
        ? '<h3 style="margin-top:20px">Ấn bản đọc thêm</h3>' +
          edition(editions[current.edition])
        : ""),
  );
}
const speech = window.speechSynthesis;
let narration = null;
function voices() {
  return speech?.getVoices().filter((v) => /^vi([-_]|$)/i.test(v.lang)) || [];
}
function preferredVoice() {
  const list = voices();
  return (
    list.find((v) => v.name === prefs.voice) ||
    list.find((v) => /^Linh\b/i.test(v.name)) ||
    list[0]
  );
}
function updateVoiceOptions() {
  const select = $("#voice");
  if (!select) return;
  const chosen = preferredVoice();
  select.replaceChildren();
  select.disabled = !chosen;
  if (!chosen) select.add(new Option("Chưa có giọng", ""));
  for (const voice of voices()) select.add(new Option(voice.name, voice.name));
  if (chosen) select.value = chosen.name;
}
speech?.addEventListener("voiceschanged", updateVoiceOptions);
voices();
function soundControl() {
  const btn = reader.querySelector("[data-speak]");
  if (!btn) return;
  const label = narration?.waiting
    ? "Đang tải…"
    : narration
      ? "Dừng"
      : "Nghe kể";
  btn.innerHTML =
    icon(narration ? "stop" : "volume") + "<span>" + label + "</span>";
  btn.setAttribute("aria-label", label);
  btn.setAttribute("aria-pressed", !!narration);
}
function sentences(text) {
  return text.match(/[^.!?…\n]+[.!?…]*[”"]?\s*/g) || [text];
}
function stopReading() {
  if (!narration) return;
  clearTimeout(narration.timer);
  narration.cleanup?.();
  narration = null;
  speech.cancel();
  reader
    .querySelectorAll(".spoken")
    .forEach((s) => s.classList.remove("spoken"));
  soundControl();
}
function listen(retry = true) {
  if (narration) {
    stopReading();
    return;
  }
  const voice = preferredVoice();
  if (!voice && speech && retry) {
    const pending = { waiting: true };
    const resume = () => {
      if (narration !== pending) return;
      pending.cleanup();
      clearTimeout(pending.timer);
      narration = null;
      soundControl();
      listen(false);
    };
    const loaded = () => {
      if (preferredVoice()) resume();
    };
    pending.cleanup = () => speech.removeEventListener("voiceschanged", loaded);
    speech.addEventListener("voiceschanged", loaded);
    pending.timer = setTimeout(resume, 2500);
    narration = pending;
    soundControl();
    return;
  }
  if (!voice) {
    popup(
      "Cần giọng tiếng Việt",
      '<p>Hãy nhờ người lớn bật giọng đọc tiếng Việt trong phần cài đặt giọng nói của thiết bị, rồi mở lại trang này.</p><button class="primary" data-close="popup">Đọc bằng mắt</button>',
    );
    return;
  }
  const session = { voice };
  narration = session;
  soundControl();
  function speakPage() {
    if (narration !== session || !reader.open) return;
    const quiz = page === current.pages.length;
    const lines = quiz
      ? [
          ...(current.quiz
            ? [current.quiz[0], ...answerOrder.map((i) => current.quiz[i])]
            : []),
          ...discussionLines(current),
        ].filter(Boolean)
      : sentences(current.pages[page]);
    const spans = reader.querySelectorAll(".reader-body>.spread .story span");
    let index = 0;
    function next() {
      if (narration !== session) return;
      spans.forEach((s) => s.classList.remove("spoken"));
      if (index === lines.length) {
        if (quiz || prefs.auto === false) {
          stopReading();
          return;
        }
        turn(1, true);
        session.timer = setTimeout(speakPage, paper.duration() + 110);
        return;
      }
      const line = lines[index].trim();
      const span = spans[index++];
      if (span) {
        span.classList.add("spoken");
        const bounds = span.getBoundingClientRect(),
          body = $(".reader-body").getBoundingClientRect();
        if (bounds.bottom > body.bottom - 12 || bounds.top < body.top)
          span.scrollIntoView({ block: "center", behavior: "instant" });
      }
      const u = new SpeechSynthesisUtterance(line);
      const [rate, pitch, delay] = {
        warm: [0.88, 1.02, 340],
        joy: [0.98, 1.13, 230],
        sleep: [0.76, 0.93, 560],
      }[prefs.style || "warm"];
      u.lang = "vi-VN";
      u.voice = voice;
      u.rate =
        rate * (line.includes("!") ? 1.05 : line.includes("?") ? 0.95 : 1);
      u.pitch =
        pitch +
        (line.includes("?")
          ? 0.13
          : line.includes("!")
            ? 0.09
            : line.includes("“")
              ? 0.06
              : 0);
      u.onend = () => {
        if (narration === session)
          session.timer = setTimeout(
            next,
            delay + (line.includes("?") ? 210 : 0),
          );
      };
      u.onerror = () => {
        if (narration !== session) return;
        stopReading();
        popup(
          "Chưa nghe được",
          "<p>Giọng đọc này chưa phát được. Hãy thử chọn giọng tiếng Việt khác trong Cài đặt.</p>",
        );
      };
      speech.speak(u);
    }
    next();
  }
  speakPage();
}
let start,
  suppressTapUntil = 0;
reader.addEventListener(
  "touchstart",
  (e) => {
    start =
      e.touches.length === 1 &&
      e.target.closest(".reader-body") &&
      (!e.target.closest("button") || e.target.closest(".art-frame"))
        ? e.touches[0]
        : null;
  },
  { passive: true },
);
reader.addEventListener(
  "touchend",
  (e) => {
    if (!start) return;
    const end = e.changedTouches[0],
      dx = end.clientX - start.clientX,
      dy = end.clientY - start.clientY;
    start = null;
    if (
      Math.abs(dx) > 60 &&
      Math.abs(dx) > 2 * Math.abs(dy) &&
      page < current.pages.length
    ) {
      suppressTapUntil = Date.now() + 350;
      if (dx < 0 || page > 0) turn(dx < 0 ? 1 : -1);
    }
  },
  { passive: true },
);
function read(id) {
  current = bookById(id);
  if (!current) return;
  id = current.id;
  const h = prefs.history[id];
  page = h && !h.done ? h.page : 0;
  reader.innerHTML =
    '<div class="tools"><div class="row"><button class="round" data-close="reader" aria-label="Đóng sách">' +
    icon("x") +
    '</button><button class="secondary" data-source aria-label="Nguồn bài đọc">' +
    icon("shield") +
    '<span>Nguồn bài đọc</span></button><button class="secondary" data-speak></button></div><div class="row"><button class="secondary style-btn" data-settings aria-label="Kiểu đọc và hiệu ứng">Kiểu đọc</button>' +
    heart(id) +
    '</div></div><div class="reader-body"></div><div class="paging"></div>';
  stopReading();
  setFont();
  paper.refresh();
  if (!reader.open) reader.showModal();
  turn(0);
  soundControl();
  for (let i = 0; i < (artwork[id]?.length ?? 1); i++) {
    const pic = new Image();
    pic.src = artURL(id, i);
  }
}
function nextBook(book) {
  // Các câu đã gộp vẫn nối tiếp nhau theo thứ tự trong PDF.
  if (book.volume) {
    const next = pdfReadings[book.number];
    if (next?.volume) return bookById(next.id);
    return bookById(pdfReadings[0].id);
  }
  const siblings =
    book.group === 3
      ? whyTopics[book.topic].map(bookById)
      : books.filter((item) => item.group === book.group);
  return siblings[(siblings.indexOf(book) + 1) % siblings.length];
}

function discussionLines(book) {
  const activity = activityFor(book);
  if (!activity) return [book.prompt];
  if (
    book.number % 2 &&
    !reader.querySelector(".reader-body > .spread details[open]")
  ) {
    return ["Đọc thêm một câu nữa để cùng làm thử nhé!", nextBook(book).title];
  }
  return [activity.name, activity.prompt];
}

function discussion(book) {
  const activity = activityFor(book);
  if (!activity) {
    return book.prompt
      ? '<div class="label">Cùng trò chuyện</div><p class="story">' +
          book.prompt +
          "</p>"
      : "";
  }
  const prompt = '<p class="story">' + activity.prompt + "</p>";
  if (book.number % 2) {
    return (
      '<div class="label">Đọc thêm một câu nữa để cùng làm thử nhé!</div>' +
      '<details class="paired-activity"><summary>Xem hoạt động · ' +
      activity.name +
      "</summary>" +
      prompt +
      "</details>"
    );
  }
  return (
    '<div class="label">Hoạt động cùng người lớn</div><h2>' +
    activity.name +
    "</h2>" +
    prompt
  );
}

function turn(delta, auto = false) {
  if (!auto) stopReading();
  const b = current,
    n = b.pages.length;
  if ((delta < 0 && page === 0) || (delta > 0 && page === n)) return;
  page = Math.min(n, Math.max(0, page + delta));
  const end = page === n,
    first = page === 0;
  prefs.history[b.id] = { page, done: end, time: Date.now() };
  save();
  const type =
    b.topic +
    " · " +
    (b.genre ||
      (b.volume
        ? "Tập " + b.volume + " · Câu " + b.number
        : b.group === 1
          ? "Mầm kể chuyện"
          : "Bài biên soạn"));
  const art = scene(b, page, end);
  const story =
    '<div class="label">' +
    type +
    "</div><h2>" +
    b.title +
    '</h2><p class="story">' +
    (end
      ? ""
      : sentences(b.pages[page])
          .map((x) => "<span>" + x + "</span>")
          .join("")) +
    "</p>";
  if (end && b.quiz) answerOrder = Math.random() > 0.5 ? [1, 2] : [2, 1];
  const after = nextBook(b);
  const quiz = end
    ? '<div class="quiz">' +
      (b.quiz
        ? '<div class="label">Đã đọc xong · Đố bé nhé!</div><h2>' +
          b.quiz[0] +
          "</h2>" +
          answerOrder
            .map(
              (i) =>
                '<button class="secondary" data-answer="' +
                i +
                '">' +
                b.quiz[i] +
                "</button>",
            )
            .join("") +
          '<div class="feedback" role="status"></div>'
        : "") +
      discussion(b) +
      '<button class="primary nextbook" data-nextbook="' +
      after.id +
      '">' +
      icon("book") +
      "Đọc tiếp · " +
      after.title +
      "</button></div>"
    : "";
  paper.render(
    '<div class="spread">' +
      art +
      '<div class="text" tabindex="0" aria-live="polite"><div class="content">' +
      (end ? quiz : story) +
      "</div></div></div>",
    delta || 1,
    b.id,
  );
  $(".paging").innerHTML = end
    ? '<button class="secondary" data-restart>Đọc lại</button><button class="primary" data-close="reader">Đóng sách</button>'
    : '<button class="secondary" data-turn="-1" ' +
      (first ? "disabled" : "") +
      ">" +
      icon("left") +
      "Trang trước</button><div>Trang " +
      (page + 1) +
      " / " +
      n +
      '<div class="progress"><span style="width:' +
      ((page + 1) * 100) / n +
      '%"></span></div></div><button class="primary" data-turn="1">' +
      (page === n - 1
        ? "Đọc xong " + icon("check")
        : "Trang sau " + icon("right")) +
      "</button>";
}
function closeBook() {
  paper.clean();
  stopReading();
  reader.close();
  refreshLibrary();
}
reader.addEventListener("cancel", (e) => {
  e.preventDefault();
  closeBook();
});
document.addEventListener("keydown", (e) => {
  if (!reader.open || pop.open) return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    e.preventDefault();
    turn(e.key === "ArrowRight" ? 1 : -1);
  }
});
document.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const d = btn.dataset;
  if (d.enlarge !== undefined && Date.now() > suppressTapUntil) {
    stopReading();
    paper.clean();
    pop.classList.add("zoom-dialog");
    popup(
      current.title,
      '<img class="large-pic" alt="' +
        current.title +
        '" src="' +
        btn.querySelector("img").getAttribute("src") +
        '">',
    );
  }
  if (d.heart) love(+d.heart);
  if (d.read) read(+d.read);
  if (d.listen) {
    read(+d.listen);
    paper.clean();
    listen();
  }
  if (d.settings !== undefined) settings();
  if (d.nextbook) read(+d.nextbook);
  if (d.turn) turn(+d.turn);
  if (d.restart !== undefined) turn(-page);
  if (d.close === "reader") closeBook();
  else if (d.close) pop.close();
  if (d.source !== undefined) {
    paper.clean();
    stopReading();
    source();
  }
  if (d.speak !== undefined) {
    paper.clean();
    listen();
  }
  if (d.font) {
    paper.clean();
    setFont(+d.font);
  }
  if (d.answer) {
    paper.clean();
    const correct = d.answer === "1";
    btn.classList.add(correct ? "correct" : "incorrect");
    if (correct && paper.active())
      reader.querySelector(".quiz").classList.add("win");
    if (correct)
      document
        .querySelectorAll("[data-answer]")
        .forEach((b) => (b.disabled = true));
    $(".feedback").textContent = correct
      ? "Chính xác! Bé nhớ rất giỏi."
      : "Gần đúng rồi, bé thử lại nhé!";
  }
});

pop.addEventListener("close", () => {
  if (pop.classList.contains("preferences")) {
    paper.clean();
    pop.replaceChildren();
  }
  pop.classList.remove("zoom-dialog", "preferences");
});
// Position three-dimensional foreground lights relative to the reader's hand.
reader.addEventListener("pointermove", (event) => {
  if (!paper.active() || event.pointerType === "touch") return;
  const layer = reader.querySelector(".reader-body>.spread .atmosphere");
  if (!layer) return;
  const rect = layer.parentElement.getBoundingClientRect();
  const axis = (p, origin, len) =>
    Math.max(-1, Math.min(1, (2 * (p - origin)) / len - 1));
  layer.style.setProperty(
    "--rx",
    -11 * axis(event.clientY, rect.y, rect.height) + "deg",
  );
  layer.style.setProperty(
    "--ry",
    12 * axis(event.clientX, rect.x, rect.width) + "deg",
  );
});
paper.refresh();

function heart(id) {
  const yes = prefs.hearts.includes(id);
  return (
    '<button class="round ' +
    (yes ? "loved" : "") +
    '" data-heart="' +
    id +
    '" aria-pressed="' +
    yes +
    '" aria-label="' +
    (yes ? "Bỏ yêu thích " : "Yêu thích ") +
    bookById(id).title +
    '">' +
    icon("heart") +
    "</button>"
  );
}
