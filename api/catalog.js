const { loadCatalog } = require("../scripts/firebase.cjs");

let cached;
let expiresAt = 0;

module.exports = async function catalog(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).end();
  }
  try {
    // Các yêu cầu đồng thời dùng chung một lần đọc Firestore.
    if (!cached || Date.now() >= expiresAt) {
      expiresAt = Date.now() + 5 * 60_000;
      cached = loadCatalog();
    }
    const data = await cached;
    res.setHeader(
      "Cache-Control",
      "public, max-age=0, s-maxage=300, stale-while-revalidate=60",
    );
    if (req.method === "HEAD") return res.status(200).end();
    return res.status(200).json(data);
  } catch (error) {
    cached = undefined;
    console.error("Không tải được danh mục", error.message);
    return res.status(502).json({ error: "catalog_unavailable" });
  }
};
