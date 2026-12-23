async function startLibrary() {
  const response = await fetch("./catalog.json", { cache: "no-store" });
  if (!response.ok) throw Error("Không tải được thư viện.");
  Object.assign(window, prepareCatalog(await response.json()));
  for (const src of ["paper.js", "app.js", "library.js"]) {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.onload = resolve;
      script.onerror = reject;
      script.src = src;
      document.head.append(script);
    });
  }
}
startLibrary().catch((error) => {
  console.error(error);
  const root = document.querySelector("#root");
  root.textContent =
    "Chưa tải được thư viện. Hãy kiểm tra máy chủ Mầm và kết nối mạng. ";
  const retry = document.createElement("button");
  retry.textContent = "Thử lại";
  retry.onclick = () => location.reload();
  root.append(retry);
});
