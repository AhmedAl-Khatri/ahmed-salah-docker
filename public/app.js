(function () {
  const statusText = document.getElementById("statusText");
  const refreshBtn = document.getElementById("refreshBtn");
  const metaStudent = document.getElementById("metaStudent");
  const metaHost = document.getElementById("metaHost");
  const metaNode = document.getElementById("metaNode");
  const metaArch = document.getElementById("metaArch");
  const metaPort = document.getElementById("metaPort");
  const metaUptime = document.getElementById("metaUptime");
  const metaTime = document.getElementById("metaTime");

  function formatUptime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs} ثانية`;
    return `${mins} دقيقة و${secs} ثانية`;
  }

  async function loadStatus() {
    refreshBtn.disabled = true;
    statusText.className = "status";
    try {
      const response = await fetch("/api/status", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();

      statusText.textContent = "الخادم يعمل بشكل طبيعي";
      metaStudent.textContent = data.student || "أحمد صلاح علي قاسم";
      metaHost.textContent = data.containerHostname || "—";
      metaNode.textContent = data.nodeVersion || "—";
      metaArch.textContent = data.architecture || "—";
      metaPort.textContent = String(data.port || "—");
      metaUptime.textContent = formatUptime(Number(data.uptimeSeconds) || 0);
      metaTime.textContent = data.serverTime || "—";
    } catch {
      statusText.className = "status error";
      statusText.textContent = "تعذر جلب معلومات الخادم.";
    } finally {
      refreshBtn.disabled = false;
    }
  }

  refreshBtn.addEventListener("click", loadStatus);
  loadStatus();
})();
