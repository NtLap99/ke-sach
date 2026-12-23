const test = require("node:test");
const assert = require("node:assert/strict");
const { createHash, randomUUID } = require("node:crypto");
const { JWT } = require("google-auth-library");
const { project } = require("../scripts/firestore.cjs");
const handler = require("../api/catalog.js");

async function request(method, password) {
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
  await handler({ method, body: { password } }, res);
  assert.equal(res.headers["Cache-Control"], "private, no-store");
  return res;
}

test("Chỉ trả danh mục khi mật khẩu đúng, kể cả khi dùng bộ nhớ đệm", async (t) => {
  const password = randomUUID();
  const client = t.mock.method(JWT.prototype, "request", async ({ url }) => {
    if (url.endsWith("/reader.json"))
      return {
        data: {
          fields: {
            data: { bytesValue: Buffer.from("{}").toString("base64") },
            sha256: {
              stringValue: createHash("sha256").update("{}").digest("hex"),
            },
          },
        },
      };
    if (url.endsWith("/books"))
      return {
        data: {
          documents: [
            { name: url + "/book_1", fields: { id: { integerValue: "1" } } },
          ],
        },
      };
    return { data: { fields: { schemaVersion: { integerValue: "3" } } } };
  });
  delete process.env.LIBRARY_PASSWORD;
  delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  assert.equal((await request("POST", "")).code, 503);
  process.env.LIBRARY_PASSWORD = password;
  assert.equal((await request("POST", password)).code, 503);
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON = "invalid";
  assert.equal((await request("POST", password)).code, 502);
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify({
    project_id: project,
    client_email: "example@example.invalid",
    private_key: "test",
  });
  assert.equal((await request("GET", password)).code, 401);
  assert.equal((await request("PUT", password)).code, 405);
  for (const value of [null, {}, undefined, "", password + "x"]) {
    assert.equal((await request("POST", value)).code, 401);
  }
  assert.equal(client.mock.callCount(), 0);
  const allowed = await request("POST", password);
  assert.equal(allowed.code, 200);
  assert.deepEqual(allowed.data, {
    books: { book_1: { id: 1 } },
    reader: {},
    schemaVersion: 3,
  });
  assert.equal((await request("POST", "")).code, 401);
  assert.equal((await request("POST", password)).code, 200);
  assert.equal(client.mock.callCount(), 3);
});
