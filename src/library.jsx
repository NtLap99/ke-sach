import { RoomScene } from "./RoomScene";
import { MotionStage } from "./MotionStage";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { ConfigProvider, Button, Select } from "antd";
import { Riddles, RiddlePreview, puzzleCount } from "./Riddles";

function Icon({ name }) {
  return (
    <span className="symbol" dangerouslySetInnerHTML={{ __html: icon(name) }} />
  );
}
function Heart({ book }) {
  const selected = prefs.hearts.includes(book.id);
  return (
    <button
      className={"round " + (selected ? "loved" : "")}
      data-heart={book.id}
      aria-pressed={selected}
      aria-label={(selected ? "Bỏ yêu thích " : "Yêu thích ") + book.title}
    >
      <Icon name="heart" />
    </button>
  );
}
function Feature({ slide }) {
  const [id, desc] = highlights[slide],
    book = bookById(id),
    h = prefs.history[id];
  return (
    <div className="copy">
      <div className="eyebrow">
        <Icon name="star" />
        Sách nổi bật
      </div>
      <div className="chapter" key={id}>
        <h1>
          {book.title}
          <svg
            aria-hidden="true"
            className="sun-strokes"
            viewBox="0 0 44 49"
            fill="none"
          >
            <path
              d="M6 23L11 5M17 29L33 13M24 40L40 37"
              stroke="#f5a329"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>
        </h1>
        <p>{desc}</p>
      </div>
      <div className="actions">
        <Button type="primary" className="primary" data-read={id}>
          <Icon name="book" />
          {h && !h.done ? "Đọc tiếp" : "Đọc ngay"}
        </Button>
        <button className="secondary listen-main" data-listen={id}>
          <Icon name="volume" />
          Nghe kể
        </button>
        <Heart book={book} />
      </div>
    </div>
  );
}
function Cards({ items, layout }) {
  return (
    <div className="book-grid" data-layout={layout}>
      {items.map((book) => {
        const { id, title, age, pages } = book,
          h = prefs.history[id];
        return (
          <article key={id} className="card">
            <div className="card-picture">
              <button
                className="cover"
                data-read={id}
                aria-label={"Đọc " + title}
              >
                <img
                  src={layout === "facts" ? artURL(id, 1) : coverURL(id)}
                  alt=""
                  loading="lazy"
                />
                {!layout && book.group !== 3 && id > 15 && (
                  <span className="bookname">{title}</span>
                )}
              </button>
              <Heart book={book} />
              <button
                className="quicklisten"
                data-listen={id}
                aria-label={"Nghe kể " + title}
              >
                <Icon name="volume" />
                Nghe kể
              </button>
            </div>
            {layout === "facts" && (
              <strong className="subject">{book.topic}</strong>
            )}
            <h3 className="card-title">
              {book.volume && (
                <span className="question-number">
                  Tập {book.volume} · Câu {book.number}
                </span>
              )}
              <button data-read={id}>{title}</button>
            </h3>
            {layout === "facts" && (
              <p className="excerpt">{sentences(pages[0])[0]}</p>
            )}
            <div className="meta">
              {h
                ? h.done
                  ? "Đã đọc xong"
                  : "Trang " + (h.page + 1) + " / " + pages.length
                : age + "+ tuổi · " + pages.length + " trang"}
            </div>
            {h && !h.done && (
              <div className="progress">
                <span
                  style={{ width: ((h.page + 1) * 100) / pages.length + "%" }}
                />
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
const rooms = [
  ...categories,
  { name: "Câu đố dân gian Việt Nam", unit: "câu đố" },
];
const shelves = ["Đang đọc", "Yêu thích", "Đã đọc"];
const ages = ["Mọi độ tuổi", "4 – 5 tuổi", "6 – 7 tuổi", "8 tuổi trở lên"].map(
  (label, i) => ({ label, value: [0, 5, 7, 8][i] }),
);
const volumeLabels = ["Tập 1 · 100 điều quanh em", "Tập 2 · 100 khám phá mới"];
const storyCollection = "100 truyện cổ tích Việt Nam";
function inTopic(book, topic) {
  if (!topic || book.topic === topic || book.pdfTopic === topic) return true;
  if (book.volume) return volumeLabels[book.volume - 1] === topic;
  return book.group === 1 && book.sourcePage && topic === storyCollection;
}
function matches(book, q) {
  if (!q) return true;
  const e = editions[book.edition];
  return (
    simple(
      [
        book.title,
        book.alternateTitle,
        book.pdfTopic,
        book.pdfSource,
        cats[book.cat],
        categories[book.group - 1].name,
        book.topic,
        book.oldTopic,
        book.genre,
        activityFor(book)?.name,
        book.source,
        book.group === 1 ? "truyện" : "khoa học",
        book.id === 9 ? "Mai An Tiêm" : "",
        e?.name,
        e?.author,
        e?.isbn,
        e ? "NXB Kim Đồng" : "",
      ].join(" "),
    ).includes(q) || e?.isbn.replaceAll("-", "") === q
  );
}
function Library() {
  const [view, setView] = useState("home"),
    [group, setGroup] = useState(0),
    [topic, setTopic] = useState(""),
    [age, setAge] = useState(0),
    [q, setQuery] = useState("");
  const [, reload] = React.useReducer((n) => n + 1, 0);
  function navigate(to) {
    setView(to);
    setAge(0);
    select(0);
  }
  function select(n, label = "") {
    $("#toast").classList.remove("show");
    search.value = "";
    setQuery("");
    setGroup(n);
    setTopic(label);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const nav = (e) => {
      const dest = e.target.closest("[data-nav]")?.dataset.nav;
      if (dest) navigate(dest);
    };
    document.addEventListener("click", nav);
    document.addEventListener("mam-refresh", reload);
    return () => {
      document.removeEventListener("click", nav);
      document.removeEventListener("mam-refresh", reload);
    };
  }, []);
  useEffect(() => {
    $("#sources").hidden = view !== "sources";
    document.querySelectorAll("nav button").forEach((b) => {
      const active = b.dataset.nav === view;
      b.classList.toggle("active", active);
      if (active) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    search.oninput = () => {
      if (view !== "shelf") {
        setView("home");
        setGroup(0);
        setTopic("");
      }
      setQuery(simple(search.value));
    };
  }, [view]);
  if (view === "sources") return null;
  const shelf = view === "shelf",
    game = !shelf && group === 4,
    home = !shelf && !q && !group && !age;
  const labels = shelf
    ? shelves
    : group && !game
      ? [
          "Tất cả",
          ...(group === 3
            ? volumeLabels
            : group === 1
              ? [storyCollection]
              : []),
          ...Object.keys(categories[group - 1].topics),
        ]
      : [];
  const history = prefs.history;
  const saved = books
    .filter((b) => history[b.id])
    .sort((a, b) => history[b.id].time - history[a.id].time);
  const recent = saved.find((b) => !history[b.id].done);
  const all = shelf
    ? group === 1
      ? prefs.hearts.map(bookById).filter(Boolean)
      : saved.filter((b) => history[b.id].done === (group === 2))
    : books;
  const list = all.filter(
    (b) =>
      (shelf || !group || (b.group === group && inTopic(b, topic))) &&
      (!age || b.age <= age) &&
      matches(b, q),
  );
  const foundGame =
    q &&
    simple("câu đố dân gian Việt Nam đố vui hài hước").includes(q) &&
    !shelf;
  function collection({ name }, i) {
    const items = list
      .filter((b) => b.group === i + 1)
      .sort(
        (a, b) =>
          Number(b.id >= 40) - Number(a.id >= 40) ||
          Number(b.id > 15) - Number(a.id > 15),
      );
    if (!items.length) return null;
    if (i === 0 && topic && items.every((b) => b.sourcePage))
      items.sort((a, b) => a.number - b.number);
    const header = (
      <div className="heading" data-room={i}>
        <h3>
          <img
            className="room-icon"
            alt=""
            src={"art/category" + (i + 1) + ".png"}
          />
          {name} <small>{items.length}</small>
        </h3>
        {home && (
          <button data-group={i + 1} onClick={() => select(i + 1)}>
            Xem tất cả <Icon name="right" />
          </button>
        )}
      </div>
    );
    if (home && i === 1) {
      // Cycle between topics so the first shelf isn't dominated by one topic.
      const topics = Object.values(categories[1].topics).map((ids) =>
        items.filter((b) => ids.includes(b.id)),
      );
      const preview = topics
        .flatMap((row) => row.slice(0, 1))
        .concat(topics.flatMap((row) => row.slice(1, 2)))
        .slice(0, 4);
      return (
        <section className="collection discovery" key={name}>
          {header}
          <Cards layout="facts" items={preview} />
        </section>
      );
    }
    if (i !== 2)
      return (
        <section className="collection" key={name}>
          {header}
          <Cards
            layout={home ? "stories" : undefined}
            items={
              home
                ? [
                    ...items.slice(0, 3),
                    ...items.filter((b) => b.sourcePage && !b.url).slice(0, 2),
                  ]
                : items
            }
          />
        </section>
      );
    if (home) {
      const featured = [76, 117, 195, 205].map(bookById);
      return (
        <section className="collection observatory" key={name}>
          {header}
          <div className="volume-links">
            {volumeLabels.map((label) => (
              <button
                key={label}
                className="pill"
                onClick={() => select(3, label)}
              >
                {label} <Icon name="right" />
              </button>
            ))}
          </div>
          <div className="why-links">
            {featured.map(({ id, topic: label }) => (
              <button
                key={label}
                data-why={label}
                onClick={() => select(3, label)}
              >
                <img src={coverURL(id)} alt="" loading="lazy" />
                <strong>{label}</strong>
                <small>
                  {items.filter((b) => inTopic(b, label)).length} câu hỏi
                </small>
              </button>
            ))}
          </div>
        </section>
      );
    }
    const fromPDF =
      volumeLabels.includes(topic) || items.some((b) => b.pdfTopic === topic);
    const groups = Object.entries(whyTopics)
      .map(([label, ids]) => ({
        label,
        rows: fromPDF
          ? items
              .filter((b) => (b.pdfTopic ?? b.topic) === label)
              .sort((a, b) => a.number - b.number)
          : ids.map(bookById).filter((b) => items.includes(b)),
      }))
      .filter((g) => g.rows.length);
    return groups.map(({ label, rows }) => (
      <section key={label} className="collection">
        <div className="heading">
          <h3>
            {name} – {label} <small>{rows.length}</small>
          </h3>
        </div>
        <Cards items={rows} />
      </section>
    ));
  }
  return (
    <MotionStage
      key={home ? "home" : shelf ? "shelf" : q ? "search" : group}
      room={game || q ? null : shelf ? 0 : group}
      home={home}
      feature={(slide) => <Feature slide={slide} />}
    >
      <section
        id="library"
        className={home ? "wrap" : undefined}
        data-zone={shelf ? "shelf" : group}
      >
        <div className="heading">
          <h2 id="title">
            <span dangerouslySetInnerHTML={{ __html: stack }} />
            {shelf
              ? "Tủ sách của bé"
              : q
                ? "Kết quả tìm kiếm"
                : "Khám phá thư viện"}
          </h2>
          {!game && (
            <Select
              aria-label="Lọc theo độ tuổi"
              id="age"
              options={ages}
              value={age}
              onChange={setAge}
              style={{ width: 158 }}
            />
          )}
        </div>
        {!shelf && (
          <div id="categories" className={home ? "portals" : "compact-rooms"}>
            {rooms.map(({ name, unit }, i) => (
              <button
                key={name}
                className="section-link"
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse" || !paper.active()) return;
                  const el = e.currentTarget,
                    r = el.getBoundingClientRect();
                  el.style.setProperty(
                    "--tilt",
                    ((e.clientX - r.left) / r.width - 0.5) * 10 + "deg",
                  );
                }}
                data-group={i + 1}
                aria-pressed={group === i + 1}
                onClick={() => select(i + 1)}
              >
                {home && <RoomScene room={i} />}
                <img
                  src={
                    i === 3 ? "art/owl.svg" : "art/category" + (i + 1) + ".png"
                  }
                  alt=""
                />
                <span>
                  <strong>{name}</strong>
                  <small>
                    {i === 3
                      ? puzzleCount
                      : books.filter((b) => b.group === i + 1).length}{" "}
                    {unit}
                  </small>
                </span>
                {home && (
                  <b className="enter-room" aria-hidden="true">
                    <Icon name="right" />
                  </b>
                )}
              </button>
            ))}
          </div>
        )}
        {(shelf || group > 0) && (
          <div className="topic-bar">
            {!shelf && (
              <button id="clearGroup" onClick={() => select(0)}>
                Tất cả danh mục
              </button>
            )}
            <div id="filters">
              {labels.length > 8 ? (
                <Select
                  aria-label="Lọc theo chủ đề"
                  value={topic}
                  onChange={setTopic}
                  style={{ width: "min(310px, 80vw)" }}
                  options={labels.map((label, i) => ({
                    label: i ? label : "Tất cả chủ đề",
                    value: i ? label : "",
                  }))}
                />
              ) : (
                labels.map((label, i) => (
                  <button
                    key={label}
                    className="pill"
                    data-filter={i}
                    aria-pressed={
                      shelf ? group === i : label === (topic || "Tất cả")
                    }
                    onClick={() =>
                      shelf ? setGroup(i) : setTopic(i ? label : "")
                    }
                  >
                    {label}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
        {group === 3 && (
          <div id="scienceNote">
            Hai tập sách có 200 câu hỏi và 100 hoạt động để bé thử cùng người
            lớn. Mầm có thêm 17 câu hỏi mở rộng.{" "}
            <button data-nav="sources">Xem nguồn bài đọc</button>
          </div>
        )}
        {game ? (
          <Riddles />
        ) : (
          <div id="results" aria-live="polite">
            {home && recent && (
              <button className="resume" data-read={recent.id}>
                <img src={coverURL(recent.id)} alt="" />
                <span>Đọc tiếp · {recent.title}</span>
                <small>
                  Trang {history[recent.id].page + 1} / {recent.pages.length}
                </small>
                <Icon name="book" />
              </button>
            )}
            {foundGame && (
              <Button type="primary" onClick={() => select(4)}>
                Chơi câu đố dân gian Việt Nam
              </Button>
            )}
            {shelf ? <Cards items={list} /> : categories.map(collection)}
            {home && <RiddlePreview onPlay={() => select(4)} />}
            {!list.length && !foundGame && (
              <div className="empty">
                <h3>
                  {shelf && !q && !age
                    ? [
                        "Bé chưa mở cuốn nào",
                        "Chưa có sách yêu thích",
                        "Chưa có sách đã đọc xong",
                      ][group]
                    : "Chưa tìm thấy sách phù hợp"}
                </h3>
                <Button type="primary" data-nav="home">
                  Xem tất cả sách
                </Button>
              </div>
            )}
          </div>
        )}
      </section>
    </MotionStage>
  );
}
createRoot($("#root")).render(
  <ConfigProvider
    theme={{
      token: {
        colorPrimary: "#08765d",
        fontFamily: "Nunito, sans-serif",
        fontSize: 16,
        controlHeight: 44,
        borderRadius: 22,
        colorText: "#213f3c",
        fontWeightStrong: 800,
      },
      components: { Button: { fontWeight: 800 } },
    }}
  >
    <Library />
  </ConfigProvider>,
);
