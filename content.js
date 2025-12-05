// Tìm table đầu tiên trên trang
function getFirstTableHtml() {
  const table = document.querySelector("table");
  if (!table) return null;
  return table.outerHTML;
}

// Lắng nghe message từ popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getTableHtml") {
    const html = getFirstTableHtml();
    sendResponse({ tableHtml: html });
    return true;
  }
});
