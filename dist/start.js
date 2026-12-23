function unlockLibrary() {
  const form = document.querySelector("#unlock");
  const password = form.querySelector("input");
  const submit = form.querySelector("button");
  const status = form.querySelector('[role="status"]');
  document.querySelector("#loading").hidden = true;
  form.hidden = false;
  password.focus();
  return new Promise((resolve) => {
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      submit.disabled = true;
      status.textContent = "Đang mở thư viện…";
      try {
        const response = await fetch("./catalog.json", {
          method: "POST",
          cache: "no-store",
          redirect: "error",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: password.value }),
        });
        if (response.ok) {
          password.value = "";
          resolve(response);
          return;
        }
        status.textContent =
          response.status === 401
            ? "Mật khẩu chưa đúng. Hãy thử lại."
            : "Chưa tải được sách. Vui lòng thử lại sau.";
      } catch {
        status.textContent = "Mất kết nối. Hãy kiểm tra mạng và thử lại.";
      }
      submit.disabled = false;
      password.select();
    };
  });
}

async function startLibrary() {
  let response = await fetch("./catalog.json", { cache: "no-store" });
  if (response.status === 401) response = await unlockLibrary();
  if (!response.ok) {
    const info = await response.json().catch(() => null);
    throw new Error("Không tải được thư viện.", { cause: info?.error });
  }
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
    error.cause === "not_configured"
      ? "Thư viện chưa được cấu hình trên máy chủ."
      : "Chưa tải được thư viện. Hãy kiểm tra máy chủ Mầm và kết nối mạng.";
  const retry = document.createElement("button");
  retry.className = "primary";
  retry.textContent = "Thử lại";
  retry.onclick = () => location.reload();
  root.append(retry);
});
