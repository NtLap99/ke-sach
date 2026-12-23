// npm test kiểm tra trực tiếp dữ liệu Firestore.
const fs = require("fs");
const assert = require("assert").strict;
const path = require("path");
const base = path.join(__dirname, "dist");
async function verify() {
  const {
    puzzles,
    highlights,
    books,
    artwork,
    categories,
    activities,
    activityFor,
    pdfReadings,
    bookById,
    mergedIds,
    migrateShelf,
  } = await require("./scripts/catalog.cjs")();
  assert.equal(puzzles.length, 16);
  assert.ok(puzzles.every((p) => p.length === 6 && p.every(Boolean)));
  assert.ok(highlights.length && highlights.every(([id]) => bookById(id)));
  assert.equal(pdfReadings.length, 300);
  assert.equal(new Set(pdfReadings.map((b) => b.topic)).size, 30);
  assert.equal(new Set(Object.values(activities).map((a) => a.name)).size, 100);

  assert.equal(Object.keys(activities).length, 100);
  assert.equal(
    new Set(Object.values(activities).map((a) => a.prompt)).size,
    100,
  );
  for (const key of Object.keys(activities)) {
    assert.equal(books.filter((b) => b.activityId === key).length, 2, key);
  }
  assert.equal(mergedIds.size, 35);
  assert.equal(new Set(pdfReadings.map((b) => b.id)).size, 300);
  assert.equal(books.filter((b) => b.group === 1).length, 111);
  assert.equal(books.filter((b) => b.group === 3).length, 217);
  assert.equal(books.length, 339);
  pdfReadings.forEach((entry, i) => {
    const b = bookById(entry.id);
    const science = i < 200;
    assert.equal(entry.previousId ?? entry.id, i + 75);
    assert.equal(b.group, science ? 3 : 1);
    assert.equal(b.number, science ? i + 1 : i - 199);
    assert.equal(b.pdfTopic ?? b.topic, entry.topic);
    const activity = activityFor(b);
    assert.ok((activity?.prompt ?? b.prompt).trim() && b.sourcePage);
    assert.ok(
      !/[<>"]|Mục lục|Chọn chủ đề|Còn tiếp|Gợi chuyện/.test(
        [
          b.title,
          b.source,
          b.topic,
          activity?.name,
          activity?.prompt,
          b.prompt,
          ...b.pages,
        ].join(" "),
      ),
      b.title,
    );
    if (entry.previousId) {
      assert.equal(bookById(entry.previousId), b);
      assert.ok(b.pdfSource && b.url && !entry.pages);
    }
    if (science) {
      assert.equal(b.volume, i < 100 ? 1 : 2);
      assert.ok(activity && b.title.includes("?"));
      assert.ok(!b.symbol && !b.activity && !b.prompt);
      if (!b.url) assert.ok(b.age === 5);
      if (i % 2) {
        assert.equal(activity, activityFor(pdfReadings[i - 1]));
      }
    } else assert.ok(b.genre && b.age >= 4 && b.age <= 8);
  });
  const shelf = {
    hearts: [335, 47, 75, 374, 276],
    history: {
      335: { page: 2, done: false, time: 4 },
      47: { page: 0, done: false, time: 2 },
      75: { done: true, time: 9 },
      7: { page: 1, done: false, time: 1 },
      296: { page: 1, done: false, time: 1 },
      1: { page: 2, done: false, time: 8 },
    },
  };
  migrateShelf(shelf);
  assert.deepEqual(Array.from(shelf.hearts), [47, 7, 374, 276]);
  assert.equal(shelf.history[47].time, 4);
  assert.equal(shelf.history[7].page, bookById(7).pages.length);
  assert.equal(shelf.history[1].page, 2);
  assert.ok(!shelf.history[335] && !shelf.history[75] && !shelf.history[296]);
  const seenText = new Set(),
    covers = new Set();
  const normalize = (text) =>
    text
      .normalize("NFC")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  const check = (name) =>
    assert.ok(
      fs.statSync(path.join(base, "art", name + ".jpg")).size > 0,
      name,
    );
  for (const name of ["hero", "hero-1", "hero-3"]) check(name);
  const seen = new Set();
  books.forEach((book) => {
    const id = book.id;
    assert.equal(bookById(id), book);
    assert.ok(!mergedIds.has(id));
    const title = normalize(book.title);
    const text = normalize(book.pages.join(" "));
    assert.ok(!seen.has(title), title);
    assert.ok(!seenText.has(text), title);
    seen.add(title);
    seenText.add(text);
    {
      assert.equal(book.cover, "art/" + id + ".jpg");
      const file = fs.readFileSync(path.join(base, book.cover));
      assert.equal(file.readUInt16BE(0), 0xffd8, book.title);
      const hash = require("node:crypto")
        .createHash("sha256")
        .update(file)
        .digest("hex");
      assert.ok(!covers.has(hash), book.title);
      covers.add(hash);
    }
    assert.ok(categories[book.group - 1].topics[book.topic].includes(id));
    assert.ok(
      book.pages.length && book.pages.every((p) => p.trim().length > 0),
    );
    if (!book.url) return;
    assert.equal(book.quiz.length, 3);
    assert.ok(book.quiz.every(Boolean));
    assert.notEqual(book.quiz[1], book.quiz[2]);
    assert.equal(new URL(book.url).protocol, "https:");
    assert.equal(book.pages.length, artwork[id].length);
    check(id);
    for (const key of artwork[id]) {
      check(
        key === "page"
          ? "page" + id
          : key === "cover"
            ? id
            : key === "hero"
              ? "hero"
              : "scenes/" + key,
      );
    }
  });
  console.log(
    "Verified",
    books.length,
    "books and",
    books.flatMap((b) => b.pages).length,
    "pages",
  );
  for (const [i, category] of categories.entries()) {
    const questions = Object.values(category.topics).flat();
    assert.equal(new Set(questions).size, questions.length);
    assert.deepEqual(
      Array.from(questions).sort(),
      Array.from(
        books.filter((b) => b.group === i + 1),
        (b) => b.id,
      ).sort(),
    );
  }
  for (const b of books.filter((b) => b.group === 1)) {
    assert.ok(b.pages.length >= 6, b.title);
    if (b.url)
      assert.ok(
        b.pageMap.every(
          (p, i) =>
            Number.isInteger(p) &&
            p < b.pages.length &&
            (!i || p > b.pageMap[i - 1]),
        ),
        b.title,
      );
    assert.equal(new Set(b.pages).size, b.pages.length, b.title);
  }
}
verify().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
