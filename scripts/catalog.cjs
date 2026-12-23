const { loadCatalog } = require("./firebase.cjs");
const prepareCatalog = require("../dist/catalog.js");
module.exports = async function readCatalog() {
  return prepareCatalog(await loadCatalog());
};
