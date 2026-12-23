const { root, fetchCatalog } = require("./firestore.cjs");

// Dùng cùng quyền đọc công khai trên Vercel và khi chạy trên máy.
async function readPublicDocument(resource, params = {}) {
  const url = new URL("https://firestore.googleapis.com/v1" + root + resource);
  url.search = new URLSearchParams(params).toString();
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) {
    throw Error(
      "Không đọc được thư viện từ Firestore (HTTP " + response.status + ").",
    );
  }
  return response.json();
}

async function loadCatalog() {
  const catalog = await fetchCatalog(readPublicDocument);
  const { bookOrder } = catalog.reader;
  if (
    !bookOrder.length ||
    bookOrder.some((id) => !catalog.books["book_" + id]) ||
    bookOrder.length !== Object.keys(catalog.books).length
  )
    throw Error("Danh mục Firestore chưa đầy đủ.");
  return catalog;
}
module.exports = { loadCatalog };
