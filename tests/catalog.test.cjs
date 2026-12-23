const test = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const handler = require("../api/catalog.js");

async function request(method) {
  const res = {
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.code = code;
      return this;
    },
    end() {},
    json(data) {
      this.data = data;
    },
  };
  await handler({ method }, res);
  return res;
}

test("Danh mục chỉ cho đọc, không cần thông tin đăng nhập", async (t) => {
  const reader = JSON.stringify({ bookOrder: [1] });
  const fetchMock = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url.origin, "https://firestore.googleapis.com");
    assert.equal(options.headers, undefined);
    assert.equal(url.searchParams.has("key"), false);
    if (url.pathname.endsWith("/reader.json"))
      return Response.json({
        fields: {
          data: { bytesValue: Buffer.from(reader).toString("base64") },
          sha256: {
            stringValue: createHash("sha256").update(reader).digest("hex"),
          },
        },
      });
    if (url.pathname.endsWith("/books"))
      return Response.json({
        documents: [
          {
            name: url.pathname + "/book_1",
            fields: { id: { integerValue: "1" } },
          },
        ],
      });
    return Response.json({ fields: { schemaVersion: { integerValue: "3" } } });
  });
  for (const method of ["POST", "PUT", "DELETE", "PATCH"]) {
    const result = await request(method);
    assert.equal(result.code, 405);
    assert.equal(result.headers.Allow, "GET, HEAD");
  }
  assert.equal(fetchMock.mock.callCount(), 0);
  const [response, head] = await Promise.all([request("GET"), request("HEAD")]);
  assert.equal(response.code, 200);
  assert.equal(head.code, 200);
  assert.equal(head.data, undefined);
  assert.deepEqual(response.data, {
    books: { book_1: { id: 1 } },
    reader: { bookOrder: [1] },
    schemaVersion: 3,
  });
  assert.match(response.headers["Cache-Control"], /s-maxage=300/);
  assert.equal((await request("GET")).code, 200);
  assert.equal(fetchMock.mock.callCount(), 3);
});
