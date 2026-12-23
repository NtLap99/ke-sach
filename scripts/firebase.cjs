// Đọc phiên bản riêng tư bằng tài khoản Firebase CLI của máy chủ.
const fs = require("node:fs");
const path = require("node:path");
const { project, root, fetchCatalog } = require("./firestore.cjs");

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

async function loadCatalog() {
  return fetchCatalog(await connect());
}
module.exports = { loadCatalog };
