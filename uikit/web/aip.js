(() => {
  const copy = document.getElementById("copy");
  if (!copy || !navigator.clipboard) return;
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    const notice = document.getElementById("notice");
    const result = document.getElementById("result");
    try {
      await navigator.clipboard.writeText(result.textContent);
      notice.textContent = "已复制";
    } catch {
      result.focus();
      notice.textContent = "无法访问剪贴板，请手动复制。";
    }
  });
})();
