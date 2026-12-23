// Đọc phiên bản riêng tư bằng tài khoản Firebase CLI của máy chủ.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const project = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../.firebaserc")),
).projects.default;
const version = "9126ed4411927ee6b034";
const root = "/projects/" + project + "/databases/(default)/documents";

function cliModule(name) {
  const bin = process.env.PATH.split(path.delimiter)
    .map((dir) => path.join(dir, "firebase"))
    .find((file) => fs.existsSync(file));
  if (!bin)
    throw Error("Cần cài Firebase CLI bằng npm và chạy firebase login.");
  const lib = path.resolve(path.dirname(fs.realpathSync(bin)), "..");
  return require(path.join(lib, name));
}

async function connect() {
  const auth = cliModule("auth");
  const options = { project, nonInteractive: true };
  auth.setActiveAccount(options, auth.getProjectDefaultAccount(process.cwd()));
  await cliModule("requireAuth").requireAuth(options);
  const { Client } = cliModule("apiv2");
  const client = new Client({
    urlPrefix: "https://firestore.googleapis.com",
    apiVersion: "v1",
  });
  return async (resource, queryParams = {}) => {
    const { body } = await client.get(root + resource, {
      queryParams,
      skipLog: { resBody: true },
    });
    return body;
  };
}

function fields(map = {}) {
  return Object.fromEntries(
    Object.entries(map).map(([key, value]) => [key, decode(value)]),
  );
}
function decode(value) {
  if ("arrayValue" in value) return (value.arrayValue.values || []).map(decode);
  if ("mapValue" in value) return fields(value.mapValue.fields);
  if ("integerValue" in value) return Number(value.integerValue);
  if ("nullValue" in value) return null;
  for (const type of ["stringValue", "doubleValue", "booleanValue"]) {
    if (type in value) return value[type];
  }
  throw Error("Kiểu dữ liệu Firestore không hợp lệ.");
}

async function readFile(get, name) {
  const { fields } = await get(
    "/libraryArchives/" + version + "/files/" + name,
  );
  const bytes = Buffer.from(fields.data.bytesValue, "base64");
  if (
    createHash("sha256").update(bytes).digest("hex") !==
    fields.sha256.stringValue
  )
    throw Error("Tệp Firebase không toàn vẹn " + name);
  return bytes;
}

async function loadCatalog() {
  const get = await connect();
  const parent = "/catalogs/" + version;
  const [meta, reader, first] = await Promise.all([
    get(parent),
    readFile(get, "reader.json"),
    get(parent + "/books", { pageSize: 400 }),
  ]);
  const books = {};
  let page = first;
  for (;;) {
    for (const doc of page.documents || []) {
      const book = fields(doc.fields);
      if (book.moreSources)
        book.moreSources = book.moreSources.map(({ url, label }) => [
          url,
          label,
        ]);
      if (!doc.name.endsWith("/book_" + book.id))
        throw Error("Sai mã bài trên Firebase.");
      books["book_" + book.id] = book;
    }
    if (!page.nextPageToken) break;
    page = await get(parent + "/books", {
      pageSize: 400,
      pageToken: page.nextPageToken,
    });
  }
  return { ...fields(meta.fields), books, reader: JSON.parse(reader) };
}
module.exports = { loadCatalog, connect, readFile };
