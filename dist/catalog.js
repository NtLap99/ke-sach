function prepareCatalog(data) {
  const { activities, cats, editions, categories, redirects, reader } = data;
  const { bookOrder, topicOrder, puzzles, highlights, previousLengths } =
    reader;
  if (
    data.schemaVersion !== 3 ||
    !bookOrder.length ||
    bookOrder.length !== Object.keys(data.books).length
  )
    throw Error("Thiếu dữ liệu thư viện.");
  const books = bookOrder.map((id) => data.books["book_" + id]);
  const byId = new Map(books.map((book) => [book.id, book]));
  const artwork = Object.fromEntries(
    books.filter((b) => b.artwork).map((b) => [b.id, b.artwork]),
  );
  const mergedIds = new Map(
    Object.entries(redirects).map(([key, id]) => [Number(key.slice(5)), id]),
  );
  const bookById = (id) => byId.get(mergedIds.get(id) ?? id);
  const activityFor = (book) => activities[book.activityId];
  // Firestore sắp xếp các khóa theo tên. Khôi phục thứ tự chủ đề của thư viện.
  categories.forEach((category, i) => {
    category.topics = Object.fromEntries(
      topicOrder[i].map((topic) => [topic, category.topics[topic]]),
    );
  });
  const previousById = new Map([...mergedIds].map(([old, id]) => [id, old]));
  const pdfReadings = books
    .filter((b) => b.sourcePage)
    .map((book) => {
      const previousId = previousById.get(book.id);
      if (!previousId) return book;
      return {
        id: book.id,
        activityId: book.activityId,
        previousId,
        previousLength: previousLengths[previousId],
        number: book.number,
        volume: book.volume,
        topic: book.pdfTopic,
      };
    })
    .sort(
      (a, b) => Number(!a.volume) - Number(!b.volume) || a.number - b.number,
    );
  function migrateShelf(prefs) {
    prefs.hearts = [
      ...new Set(prefs.hearts.map((id) => mergedIds.get(id) ?? id)),
    ];
    for (const { id, previousId, previousLength } of pdfReadings) {
      if (!previousId) continue;
      const old = prefs.history[previousId];
      if (!old) continue;
      const length = byId.get(id).pages.length;
      if (!prefs.history[id] || old.time > prefs.history[id].time) {
        const page = old.done
          ? length
          : Math.min(
              length - 1,
              Math.floor((old.page * length) / previousLength),
            );
        prefs.history[id] = { ...old, page };
      }
      delete prefs.history[previousId];
    }
  }
  return {
    books,
    artwork,
    categories,
    editions,
    cats,
    activities,
    activityFor,
    pdfReadings,
    mergedIds,
    bookById,
    migrateShelf,
    whyTopics: categories[2].topics,
    puzzles,
    highlights,
  };
}
if (typeof module !== "undefined") module.exports = prepareCatalog;
