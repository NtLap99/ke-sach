const { createHash, timingSafeEqual } = require("node:crypto");
const { JWT } = require("google-auth-library");
const { project, root, fetchCatalog } = require("../scripts/firestore.cjs");

const digest = (value) => createHash("sha256").update(value).digest();
let cached;
let expiresAt = 0;

async function readCatalog(serviceAccount) {
  const credentials = JSON.parse(serviceAccount);
  if (
    credentials.project_id !== project ||
    !credentials.client_email ||
    !credentials.private_key
  ) {
    throw Error("Invalid service account");
  }
  const client = new JWT({
    email: credentials.client_email,
    key: credentials.private_key,
    scopes: ["https://www.googleapis.com/auth/datastore"],
  });
  return fetchCatalog(async (resource, params) => {
    const response = await client.request({
      url: "https://firestore.googleapis.com/v1" + root + resource,
      params,
      timeout: 15000,
    });
    return response.data;
  });
}

module.exports = async function catalog(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).end();
  }
  const { LIBRARY_PASSWORD, FIREBASE_SERVICE_ACCOUNT_JSON } = process.env;
  if (!LIBRARY_PASSWORD?.trim() || !FIREBASE_SERVICE_ACCOUNT_JSON?.trim()) {
    return res.status(503).json({ error: "not_configured" });
  }
  const password = req.method === "POST" && req.body?.password;
  if (
    typeof password !== "string" ||
    !timingSafeEqual(digest(password), digest(LIBRARY_PASSWORD))
  ) {
    return res.status(401).json({ error: "unauthorized" });
  }
  try {
    // Chỉ dùng lại dữ liệu trong bộ nhớ máy chủ sau khi kiểm tra mật khẩu.
    if (!cached || Date.now() >= expiresAt) {
      expiresAt = Date.now() + 5 * 60_000;
      cached = readCatalog(FIREBASE_SERVICE_ACCOUNT_JSON);
    }
    return res.status(200).json(await cached);
  } catch {
    cached = undefined;
    return res.status(502).json({ error: "catalog_unavailable" });
  }
};
