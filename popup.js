const detectBtn = document.getElementById("detect");
const downloadBtn = document.getElementById("download");
const statusEl = document.getElementById("status");

let lastTableHtml = null;

function setStatus(msg, ok = true) {
  statusEl.textContent = msg;
  statusEl.style.color = ok ? "green" : "red";
}

detectBtn.addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab) return;

    // Inject content script nếu chưa có (MV3 + scripting)
    chrome.scripting.executeScript(
      {
        target: { tabId: tab.id },
        files: ["content.js"],
      },
      () => {
        // Sau khi chắc chắn content.js chạy, gửi message
        chrome.tabs.sendMessage(
          tab.id,
          { action: "getTableHtml" },
          (response) => {
            if (chrome.runtime.lastError) {
              setStatus("Không thể truy cập trang (có thể do quyền).", false);
              downloadBtn.disabled = true;
              return;
            }

            if (!response || !response.tableHtml) {
              setStatus("Không tìm thấy phần tử <table> nào.", false);
              downloadBtn.disabled = true;
              lastTableHtml = null;
            } else {
              lastTableHtml = response.tableHtml;
              setStatus("Đã detect table. Sẵn sàng download.");
              downloadBtn.disabled = false;
            }
          }
        );
      }
    );
  });
});

downloadBtn.addEventListener("click", () => {
  if (!lastTableHtml) {
    setStatus("Chưa có table để download.", false);
    return;
  }

  // Tạo nội dung file HTML đơn giản
  const fullHtml =
    '<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n<title>Exported Table</title>\n</head>\n<body>\n' +
    lastTableHtml +
    "\n</body>\n</html>";

  const blob = new Blob([fullHtml], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "table-export.html";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  setStatus("Đã tải file table-export.html.");
});
