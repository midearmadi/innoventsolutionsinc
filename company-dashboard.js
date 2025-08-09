// --- Put this AFTER Chart.js and SheetJS (XLSX) script tags ---
document.addEventListener("DOMContentLoaded", () => {
  // --- Elements & state ---
  const deptTableBody = document.querySelector("#deptTable tbody");
  const monthlyTableBody = document.querySelector("#monthlyTable tbody");

  let deptChart = null;
  let monthlyChart = null;

  // --- Helpers ---
  function parseNumberCell(text) {
    // remove any non-digit/decimal/minus characters (commas, peso sign, spaces)
    const n = parseFloat(String(text).replace(/[^\d.-]/g, "")); 
    return isNaN(n) ? 0 : n;
  }

  function formatOrBlank(value, opts) {
    if (!value && value !== 0) return "";
    return value !== 0 ? value.toLocaleString(undefined, opts) : "";
  }

  // --- Build / Refresh tables and charts from DOM rows ---
  function refreshFromDOM() {
    const deptRows = document.querySelectorAll("#deptTable tbody tr");
    let deptRevenue = 0, deptProfit = 0;
    const labels = [], revData = [], expData = [], profitData = [];
    let topDept = "N/A", maxProfit = -Infinity;

    deptRows.forEach(row => {
      const tds = row.querySelectorAll("td");
      const name = (tds[0]?.textContent || "").trim();
      const revenue = parseNumberCell(tds[1]?.textContent || "") || 0;
      const expense = parseNumberCell(tds[2]?.textContent || "") || 0;
      const profit = revenue - expense;

      // Write back to table (no peso sign, hide zeros)
      if (tds[1]) tds[1].textContent = revenue !== 0 ? revenue.toLocaleString() : "";
      if (tds[2]) tds[2].textContent = expense !== 0 ? expense.toLocaleString() : "";
      if (tds[3]) tds[3].textContent = profit !== 0 ? profit.toLocaleString() : "";

      deptRevenue += revenue;
      deptProfit += profit;

      if (profit > maxProfit) {
        maxProfit = profit;
        topDept = name || topDept;
      }

      labels.push(name);
      revData.push(revenue);
      expData.push(expense);
      profitData.push(profit);
    });

    const avgProfit = deptRows.length ? deptProfit / deptRows.length : 0;

    // Update summary fields (hide when zero)
    const totalRevEl = document.getElementById("totalRevenue");
    const totalProfitEl = document.getElementById("totalProfit");
    const avgProfitEl = document.getElementById("averageProfit");
    const topDeptEl = document.getElementById("topDepartment");

    if (totalRevEl) totalRevEl.textContent = deptRevenue !== 0 ? deptRevenue.toLocaleString() : "";
    if (totalProfitEl) totalProfitEl.textContent = deptProfit !== 0 ? deptProfit.toLocaleString() : "";
    if (avgProfitEl) avgProfitEl.textContent = avgProfit !== 0 ? avgProfit.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "";
    if (topDeptEl) topDeptEl.textContent = topDept || "N/A";

    // Create or update deptChart
    const deptCanvas = document.getElementById("deptChart");
    if (deptCanvas) {
      if (deptChart) {
        deptChart.data.labels = labels;
        deptChart.data.datasets[0].data = revData;
        deptChart.data.datasets[1].data = expData;
        deptChart.data.datasets[2].data = profitData;
        deptChart.update();
      } else if (window.Chart) {
        deptChart = new Chart(deptCanvas, {
          type: "bar",
          data: {
            labels,
            datasets: [
              { label: "Revenue", data: revData, backgroundColor: "#329c9c" },
              { label: "Expenses", data: expData, backgroundColor: "#255598" },
              { label: "Profit", data: profitData, backgroundColor: "#4fd4da" }
            ]
          },
          options: {
            responsive: true,
            plugins: {
              title: { display: true, text: "Revenue, Expenses, and Profit per Department" },
              legend: { position: "top" }
            },
            scales: { x: { ticks: { autoSkip: false } }, y: { beginAtZero: true } }
          }
        });
      } else {
        console.warn("Chart.js not found — dept chart not rendered.");
      }
    }

    // Monthly chart: read rows and build line chart
    const monthRows = document.querySelectorAll("#monthlyTable tbody tr");
    const months = [], mRev = [], mExp = [], mProf = [];
    monthRows.forEach(row => {
      const tds = row.querySelectorAll("td");
      const m = (tds[0]?.textContent || "").trim();
      const rev = parseNumberCell(tds[1]?.textContent || "") || 0;
      const exp = parseNumberCell(tds[2]?.textContent || "") || 0;
      const prof = rev - exp;

      if (tds[1]) tds[1].textContent = rev !== 0 ? rev.toLocaleString() : "";
      if (tds[2]) tds[2].textContent = exp !== 0 ? exp.toLocaleString() : "";
      if (tds[3]) tds[3].textContent = prof !== 0 ? prof.toLocaleString() : "";

      months.push(m);
      mRev.push(rev);
      mExp.push(exp);
      mProf.push(prof);
    });

    const monthlyCanvas = document.getElementById("monthlyChart");
    if (monthlyCanvas) {
      if (monthlyChart) {
        monthlyChart.data.labels = months;
        monthlyChart.data.datasets[0].data = mRev;
        monthlyChart.data.datasets[1].data = mExp;
        monthlyChart.data.datasets[2].data = mProf;
        monthlyChart.update();
      } else if (window.Chart) {
        monthlyChart = new Chart(monthlyCanvas, {
          type: "line",
          data: {
            labels: months,
            datasets: [
              { label: "Revenue", data: mRev, fill: false, tension: 0.3 },
              { label: "Expenses", data: mExp, fill: false, tension: 0.3 },
              { label: "Profit", data: mProf, fill: false, tension: 0.3 }
            ]
          },
          options: {
            responsive: true,
            plugins: { title: { display: true, text: "Monthly Financial Overview" }, legend: { position: "top" } },
            scales: { y: { beginAtZero: true } }
          }
        });
      } else {
        console.warn("Chart.js not found — monthly chart not rendered.");
      }
    }
  } // end refreshFromDOM

  // initial refresh
  try {
    refreshFromDOM();
  } catch (err) {
    console.error("Error when initializing dashboard:", err);
  }

  // --- Profile menu toggle (single definition) ---
  function toggleProfileMenu() {
    const menu = document.getElementById("profileMenu");
    if (!menu) return;
    menu.classList.toggle("hidden");
  }

  const profileToggleBtn = document.querySelector(".profile-toggle button");
  if (profileToggleBtn) {
    profileToggleBtn.addEventListener("click", toggleProfileMenu);
  }

  // click outside to close profile menu
  window.addEventListener("click", (e) => {
    const button = document.querySelector(".profile-toggle button");
    const menu = document.getElementById("profileMenu");
    if (!button || !menu) return;
    if (!button.contains(e.target) && !menu.contains(e.target)) {
      menu.classList.add("hidden");
    }
  });

  // --- Generic chart download helper (high-res, white background) ---
  window.downloadChartImage = function (canvasId, filename = "chart.png", scale = 2) {
    try {
      const canvas = document.getElementById(canvasId);
      if (!canvas) {
        console.warn("Canvas not found:", canvasId);
        return;
      }

      // Ensure we use the real pixel size, not CSS size
      const originalWidth = canvas.width;
      const originalHeight = canvas.height;

      // Create export canvas at higher resolution
      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = Math.round(originalWidth * scale);
      exportCanvas.height = Math.round(originalHeight * scale);
      const ctx = exportCanvas.getContext("2d");

      // White background
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

      // Draw the original canvas scaled into export canvas
      // Use drawImage with destination width/height to handle scaling
      ctx.drawImage(canvas, 0, 0, exportCanvas.width, exportCanvas.height);

      // Trigger download
      exportCanvas.toBlob(blob => {
        const link = document.createElement("a");
        link.download = filename;
        link.href = URL.createObjectURL(blob);
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(link.href);
      }, "image/png");
    } catch (err) {
      console.error("Failed to export chart image:", err);
    }
  };

  // helper wrappers for specific charts
  window.downloadDeptChart = function () { window.downloadChartImage("deptChart", "Department Revenue Chart.png"); };


  // --- Export HTML table to Excel (simple) ---
  window.exportTableToExcel = function (tableId, filename = "Report") {
    const table = document.getElementById(tableId);
    if (!table) {
      console.warn("Table not found:", tableId);
      return;
    }
    if (typeof XLSX === "undefined") {
      console.warn("SheetJS (XLSX) not found. Include SheetJS before this script.");
      return;
    }

    // Convert table to workbook and download
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.table_to_sheet(table, { raw: true });

    // Remove currency-like characters in numeric cells: ensure numbers are numbers for Excel
    const range = XLSX.utils.decode_range(ws["!ref"] || "A1");
    for (let R = range.s.r; R <= range.e.r; ++R) {
      for (let C = range.s.c; C <= range.e.c; ++C) {
        const cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
        const cell = ws[cellAddr];
        if (!cell || typeof cell.v !== "string") continue;
        const cleaned = String(cell.v).replace(/[^\d.-]/g, "");
        if (cleaned === "" || cleaned === "-" || cleaned === "." ) {
          // keep blank
          ws[cellAddr].v = "";
          ws[cellAddr].t = "s";
        } else if (!isNaN(Number(cleaned))) {
          ws[cellAddr].v = Number(cleaned);
          ws[cellAddr].t = "n";
        } else {
          // keep as string
          ws[cellAddr].v = String(cell.v);
          ws[cellAddr].t = "s";
        }
      }
    }

    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  // --- Excel file upload handler (optional) ---
  const excelUploadInput = document.getElementById("excelUpload");
  if (excelUploadInput) {
    excelUploadInput.addEventListener("change", handleExcelUpload);
  }

  function handleExcelUpload(e) {
    const file = e?.target?.files?.[0];
    if (!file) return;
    if (typeof XLSX === "undefined") {
      alert("SheetJS (XLSX) library is required for Excel upload.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const firstSheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets["Department Report"] || workbook.Sheets[firstSheetName];
        if (!sheet) {
          console.warn("No sheet found in uploaded Excel.");
          return;
        }
        const json = XLSX.utils.sheet_to_json(sheet, { header: 1 });
        updateTableAndChart("deptTable", json, deptChart, "deptChart");
      } catch (err) {
        console.error("Failed to read Excel file:", err);
      }
    };
    reader.readAsBinaryString(file);
  }

  // --- Update table & chart from parsed sheet data (array-of-arrays) ---
  function updateTableAndChart(tableId, data, chartInstance, chartCanvasId) {
    if (!data || data.length < 2) return;
    const tbody = document.querySelector(`#${tableId} tbody`);
    if (!tbody) return;
    tbody.innerHTML = "";

    const labels = [], rev = [], exp = [], prof = [];
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (!row || row.length < 3) continue;
      const name = row[0] || "";
      const revenue = Number(row[1]) || 0;
      const expense = Number(row[2]) || 0;
      const profit = revenue - expense;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${name}</td>
        <td>${revenue !== 0 ? revenue.toLocaleString() : ""}</td>
        <td>${expense !== 0 ? expense.toLocaleString() : ""}</td>
        <td>${profit !== 0 ? profit.toLocaleString() : ""}</td>
      `;
      tbody.appendChild(tr);

      labels.push(name);
      rev.push(revenue);
      exp.push(expense);
      prof.push(profit);
    }

    // Update chart instance if exists
    if (chartInstance) {
      chartInstance.data.labels = labels;
      chartInstance.data.datasets[0].data = rev;
      chartInstance.data.datasets[1].data = exp;
      chartInstance.data.datasets[2].data = prof;
      chartInstance.update();
    } else {
      // If not passed, try refreshing whole DOM-driven charts
      refreshFromDOM();
    }

    // Recalculate summary if deptTable
    if (tableId === "deptTable") {
      const totalRevenue = rev.reduce((a, b) => a + b, 0);
      const totalProfit = prof.reduce((a, b) => a + b, 0);
      const avgProfit = prof.length ? totalProfit / prof.length : 0;
      const topDeptIndex = prof.indexOf(Math.max(...prof));
      document.getElementById("totalRevenue").textContent = totalRevenue !== 0 ? totalRevenue.toLocaleString() : "";
      document.getElementById("totalProfit").textContent = totalProfit !== 0 ? totalProfit.toLocaleString() : "";
      document.getElementById("averageProfit").textContent = avgProfit !== 0 ? avgProfit.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "";
      document.getElementById("topDepartment").textContent = labels[topDeptIndex] || "N/A";
    }
  }

  // --- Logout button (single handler) ---
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      localStorage.clear();
      sessionStorage.clear();
      window.location.href = "login.html";
    });
  }
}); // end DOMContentLoaded



// Chart.js Download Function
function downloadDeptChart() {
    const link = document.createElement('a');
    link.href = document.getElementById('deptChart').toDataURL('image/png');
    link.download = 'Department Revenue Breakdown Chart.png';
    link.click();
}
// Profile dropdown toggle
function toggleProfileDropdown() {
    document.getElementById("dropdownMenu").classList.toggle("show");
}

// Logout
function logout() {
    alert("Logging out...");
    window.location.href = "login.html";
}

