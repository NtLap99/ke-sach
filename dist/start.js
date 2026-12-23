async function startLibrary() {
  const response = await fetch("./catalog.json");
  if (!response.ok) throw Error("Không tải được thư viện.");
  Object.assign(window, prepareCatalog(await response.json()));
  document.body.classList.remove("opening");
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
    "Chưa tải được thư viện. Hãy kiểm tra kết nối mạng rồi thử lại.";
  const retry = document.createElement("button");
  retry.className = "primary";
  retry.textContent = "Thử lại";
  retry.onclick = () => location.reload();
  root.append(retry);
});
