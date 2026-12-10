
// SIDEBAR PAGE NAVIGATION

const pageInfo = {
  dashboard: {
    title: "Dashboard",
    description: "Monitor website security and analyze HTTP response headers."
  },
  scanner: {
    title: "Security Scanner",
    description: "Enter a website URL to perform a security header scan."
  },
  overview: {
    title: "Security Overview",
    description: "View security score and website scan information."
  },
  findings: {
    title: "Findings & Fixes",
    description: "Inspect missing headers, weak configurations and recommendations."
  },
  smartfix: {
    title: "Smart Fix Generator",
    description: "Generate server configuration examples for missing or weak security headers."
  },
  report: {
    title: "Report Generator",
    description: "Preview and print a security assessment report for the latest scan."
  }
};

function showPage(pageName) {
  const page = pageInfo[pageName];

  if (!page) return;

  document.querySelectorAll(".page-section").forEach(section => {
    section.classList.add("hidden");
  });

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.toggle(
      "active",
      item.dataset.page === pageName
    );
  });

  const selectedPage = document.getElementById(pageName + "Page");

  if (selectedPage) {
    selectedPage.classList.remove("hidden");
  }

  document.getElementById("pageTitle").textContent = page.title;
  document.getElementById("pageDescription").textContent =
    page.description;
}

document.querySelectorAll(".nav-item").forEach(item => {
  item.addEventListener("click", () => {
    showPage(item.dataset.page);
  });
});

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => {
    showPage(button.dataset.go);
  });
});

// Open dashboard initially
showPage("dashboard");

const scanForm = document.getElementById("scanForm");
const urlInput = document.getElementById("url");
const scanBtn = document.getElementById("scanBtn");
const scanBtnText = document.getElementById("scanBtnText");
const scanMessage = document.getElementById("scanMessage");

const gaugeProgress = document.getElementById("gaugeProgress");
const gaugeScore = document.getElementById("gaugeScore");
const gaugeRating = document.getElementById("gaugeRating");
const scoreLabel = document.getElementById("scoreLabel");

const checkedValue = document.getElementById("checkedValue");
const presentValue = document.getElementById("presentValue");
const findingValue = document.getElementById("findingValue");
const scanStatus = document.getElementById("scanStatus");

const emptyState = document.getElementById("emptyState");
const tableWrap = document.getElementById("tableWrap");
const headerTableBody = document.getElementById("headerTableBody");

const detailsEmpty = document.getElementById("detailsEmpty");
const detailsList = document.getElementById("detailsList");

const targetInfo = document.getElementById("targetInfo");
const httpInfo = document.getElementById("httpInfo");
const scanFooter = document.getElementById("scanFooter");

// Dashboard elements
const dashboardScore = document.getElementById("dashboardScore");
const dashboardChecked = document.getElementById("dashboardChecked");
const dashboardPresent = document.getElementById("dashboardPresent");
const dashboardFindings = document.getElementById("dashboardFindings");
const dashboardTarget = document.getElementById("dashboardTarget");

// Smart Fix Generator elements
const fixPlatform = document.getElementById("fixPlatform");
const generateFixBtn = document.getElementById("generateFixBtn");
const copyFixBtn = document.getElementById("copyFixBtn");
const fixOutput = document.getElementById("fixOutput");

// Report Generator elements
const reportWebsite = document.getElementById("reportWebsite");
const reportScore = document.getElementById("reportScore");
const reportRating = document.getElementById("reportRating");
const reportDate = document.getElementById("reportDate");
const generateReportBtn = document.getElementById("generateReportBtn");
const downloadReportBtn = document.getElementById("downloadReportBtn");
const reportPreview = document.getElementById("reportPreview");

// Latest successful scan is shared by the new features.
let latestScan = null;
let latestFixCode = "";

const GAUGE_CIRCUMFERENCE = 2 * Math.PI * 54;

function setMessage(message, type = "") {
  scanMessage.textContent = message;
  scanMessage.className = `scan-message ${type}`.trim();
}

function getScoreColor(score) {
  if (score >= 75) return "#3ce5a1";
  if (score >= 50) return "#ffc857";
  return "#ff647c";
}

function updateGauge(score, rating) {
  const safeScore = Math.max(0, Math.min(100, Number(score) || 0));
  const offset = GAUGE_CIRCUMFERENCE * (1 - safeScore / 100);
  const color = getScoreColor(safeScore);

  gaugeScore.textContent = safeScore;
  gaugeRating.textContent = rating || "Unknown";
  gaugeRating.style.color = color;
  gaugeProgress.style.stroke = color;
  gaugeProgress.style.strokeDasharray = String(GAUGE_CIRCUMFERENCE);
  gaugeProgress.style.strokeDashoffset = String(offset);

  scoreLabel.textContent =
    safeScore >= 90
      ? "Strong security header configuration."
      : safeScore >= 75
        ? "Good baseline. Review remaining findings."
        : safeScore >= 50
          ? "Several improvements are recommended."
          : safeScore >= 25
            ? "Important security gaps need attention."
            : "Critical: review missing or weak security headers.";
}

function normalizeStatus(status) {
  const value = String(status || "").toLowerCase();

  if (value === "present" || value === "pass") {
    return "present";
  }

  if (value === "weak" || value === "warning") {
    return "weak";
  }

  return "missing";
}

function normalizeRisk(risk) {
  const value = String(risk || "High").toLowerCase();

  if (value === "low") return "low";
  if (value === "medium" || value === "moderate") return "medium";
  if (value === "critical") return "critical";

  return "high";
}

function makeBadge(text, className) {
  const badge = document.createElement("span");
  badge.className = className;
  badge.textContent = text;

  return badge;
}

function addCell(row, content) {
  const cell = document.createElement("td");

  if (content instanceof Node) {
    cell.appendChild(content);
  } else {
    cell.textContent =
      content == null || content === ""
        ? "Not provided"
        : String(content);
  }

  row.appendChild(cell);

  return cell;
}

function renderHeaderTable(headers) {
  headerTableBody.replaceChildren();

  headers.forEach((item) => {
    const row = document.createElement("tr");

    // Header name and description
    const nameCell = document.createElement("td");
    const name = document.createElement("div");

    name.className = "header-name";
    name.textContent = item.header || "Unknown header";

    nameCell.appendChild(name);

    if (item.description) {
      const description = document.createElement("div");

      description.className = "header-description";
      description.textContent = item.description;

      nameCell.appendChild(description);
    }

    row.appendChild(nameCell);

    // Header status
    const status = normalizeStatus(item.status);

    const statusText =
      status === "present"
        ? "Present"
        : status === "weak"
          ? "Weak"
          : "Missing";

    addCell(
      row,
      makeBadge(statusText, `status-badge status-${status}`)
    );

    // Risk level
    const risk = normalizeRisk(item.risk);
    const riskText = risk.charAt(0).toUpperCase() + risk.slice(1);

    addCell(
      row,
      makeBadge(riskText, `risk-badge risk-${risk}`)
    );

    // Observed header value
    addCell(row, item.value || "Not detected");

    headerTableBody.appendChild(row);
  });

  emptyState.classList.add("hidden");
  tableWrap.classList.remove("hidden");
}

function createDetailBlock(title, text) {
  const block = document.createElement("div");
  block.className = "detail-block";

  const heading = document.createElement("h4");
  heading.textContent = title;

  const paragraph = document.createElement("p");
  paragraph.textContent =
    text || "No additional information available.";

  block.append(heading, paragraph);

  return block;
}

function renderDetails(headers) {
  detailsList.replaceChildren();

  const findings = headers.filter(
    (item) => normalizeStatus(item.status) !== "present"
  );

  if (findings.length === 0) {
    detailsEmpty.textContent =
      "No missing or weak headers were detected by these checks. " +
      "This does not guarantee that the website is fully secure.";

    detailsEmpty.classList.remove("hidden");
    detailsList.classList.add("hidden");

    return;
  }

  findings.forEach((item) => {
    const status = normalizeStatus(item.status);
    const risk = normalizeRisk(item.risk);

    const card = document.createElement("article");
    card.className = "finding-card";

    // Finding heading
    const head = document.createElement("div");
    head.className = "finding-card-head";

    const headingWrap = document.createElement("div");

    const heading = document.createElement("h3");
    heading.textContent = item.header || "Unknown header";

    const subtitle = document.createElement("p");
    subtitle.textContent =
      status === "missing"
        ? "This response did not include the expected header."
        : "This header was detected, but its value may need improvement.";

    headingWrap.append(heading, subtitle);

    // Status and risk badges
    const badges = document.createElement("div");

    badges.append(
      makeBadge(
        status === "missing" ? "Missing" : "Weak",
        `status-badge status-${status}`
      ),
      document.createTextNode(" "),
      makeBadge(
        `${risk.charAt(0).toUpperCase()}${risk.slice(1)} risk`,
        `risk-badge risk-${risk}`
      )
    );

    head.append(headingWrap, badges);

    // Finding details
    const body = document.createElement("div");
    body.className = "finding-card-body";

    body.append(
      createDetailBlock(
        "Why it matters",
        item.impact || item.description
      ),
      createDetailBlock(
        "Recommended action",
        item.recommendation
      )
    );

    // Example configuration, if supplied by the backend
    if (item.fixExample) {
      const exampleBlock = document.createElement("div");
      exampleBlock.className = "detail-block";

      const exampleHeading = document.createElement("h4");
      exampleHeading.textContent = "Example configuration";

      const code = document.createElement("code");
      code.className = "fix-code";
      code.textContent = item.fixExample;

      exampleBlock.append(exampleHeading, code);
      body.appendChild(exampleBlock);
    }

    // Observed value
    const valueBlock = createDetailBlock(
      "Observed value",
      item.value || "Header not detected in the response."
    );

    body.appendChild(valueBlock);

    card.append(head, body);
    detailsList.appendChild(card);
  });

  detailsEmpty.classList.add("hidden");
  detailsList.classList.remove("hidden");
}

function showScanResults(data) {
  const headers = Array.isArray(data.headers) ? data.headers : [];
  const score = Number(data.score) || 0;
  const rating = data.rating || "Unknown";

  const present = headers.filter(
    (item) => normalizeStatus(item.status) === "present"
  ).length;

  const findings = headers.filter(
    (item) => normalizeStatus(item.status) !== "present"
  ).length;

  const checked = data.checked ?? headers.length;
  const presentCount = data.present ?? present;
  const findingCount = data.findings ?? findings;
  const website = data.url || urlInput.value;
  const scanTime = new Date().toLocaleString();

  // Keep the actual scan data for Smart Fix Generator and Report Generator.
  latestScan = {
    ...data,
    headers,
    score,
    rating,
    website,
    checked,
    present: presentCount,
    findings: findingCount,
    scanTime
  };

  updateReportSummary();

  // Update Security Overview
  updateGauge(score, rating);

  checkedValue.textContent = checked;
  presentValue.textContent = presentCount;
  findingValue.textContent = findingCount;

  scanStatus.textContent = "SCAN COMPLETE";
  scanStatus.style.color = "#3ce5a1";

  targetInfo.textContent = website;
  httpInfo.textContent = data.statusCode
    ? `HTTP ${data.statusCode}`
    : "Response received";

  scanFooter.textContent = scanTime;

  // Update Dashboard cards
  dashboardScore.textContent = `${score}/100`;
  dashboardChecked.textContent = checked;
  dashboardPresent.textContent = presentCount;
  dashboardFindings.textContent = findingCount;

  dashboardTarget.textContent =
    `Website: ${website} | Last scan: ${scanTime}`;

  // Update Findings and Fixes
  renderHeaderTable(headers);
  renderDetails(headers);
}

scanForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const targetURL = urlInput.value.trim();

  if (!targetURL) {
    setMessage("Please enter a website URL.", "error");
    return;
  }

  // Show loading state
  scanBtn.disabled = true;
  scanBtnText.textContent = "Scanning website...";
  scanStatus.textContent = "SCANNING";
  scanStatus.style.color = "#36d9f5";

  setMessage(
    "Requesting the website and analyzing its response headers..."
  );

  try {
    const response = await fetch("/api/scan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        url: targetURL
      })
    });

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error("The server returned an invalid response.");
    }

    if (!response.ok || data.success === false) {
      throw new Error(
        data.message ||
        data.error ||
        `Scan failed (HTTP ${response.status}).`
      );
    }

    // Display scan results
    showScanResults(data);
    showPage("dashboard");
    setMessage("Scan completed successfully.", "success");
  } catch (error) {
    setMessage(
      error.message ||
      "Unable to complete the scan. Check the server terminal.",
      "error"
    );

    scanStatus.textContent = "SCAN FAILED";
    scanStatus.style.color = "#ff647c";
  } finally {
    // Restore the scan button
    scanBtn.disabled = false;
    scanBtnText.textContent = "Run Security Scan →";
  }
});

// ============================================================
// SMART FIX GENERATOR
// ============================================================

// These are starter configuration examples. Review them against
// the website's actual requirements before deploying them.
const securityHeaderFixes = [
  {
    name: "Content-Security-Policy",
    apache: `Header always set Content-Security-Policy "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'"`,
    nginx: `add_header Content-Security-Policy "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'" always;`,
    express: `res.setHeader("Content-Security-Policy", "default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'");`
  },
  {
    name: "Strict-Transport-Security",
    apache: `Header always set Strict-Transport-Security "max-age=31536000"`,
    nginx: `add_header Strict-Transport-Security "max-age=31536000" always;`,
    express: `res.setHeader("Strict-Transport-Security", "max-age=31536000");`
  },
  {
    name: "X-Frame-Options",
    apache: `Header always set X-Frame-Options "SAMEORIGIN"`,
    nginx: `add_header X-Frame-Options "SAMEORIGIN" always;`,
    express: `res.setHeader("X-Frame-Options", "SAMEORIGIN");`
  },
  {
    name: "X-Content-Type-Options",
    apache: `Header always set X-Content-Type-Options "nosniff"`,
    nginx: `add_header X-Content-Type-Options "nosniff" always;`,
    express: `res.setHeader("X-Content-Type-Options", "nosniff");`
  },
  {
    name: "Referrer-Policy",
    apache: `Header always set Referrer-Policy "strict-origin-when-cross-origin"`,
    nginx: `add_header Referrer-Policy "strict-origin-when-cross-origin" always;`,
    express: `res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");`
  },
  {
    name: "Permissions-Policy",
    apache: `Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"`,
    nginx: `add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;`,
    express: `res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");`
  },
  {
    name: "Cross-Origin-Opener-Policy",
    apache: `Header always set Cross-Origin-Opener-Policy "same-origin"`,
    nginx: `add_header Cross-Origin-Opener-Policy "same-origin" always;`,
    express: `res.setHeader("Cross-Origin-Opener-Policy", "same-origin");`
  }
];

function getHeaderName(item) {
  return String(item.header || item.name || "").trim().toLowerCase();
}

function generateFixCode(platform) {
  if (!latestScan) {
    return "Please run a successful website scan first.";
  }

  const findings = latestScan.headers.filter(item =>
    normalizeStatus(item.status) !== "present"
  );

  if (findings.length === 0) {
    return "No missing or weak security headers were detected by this scan.";
  }

  const fixes = findings.map(item => {
    const headerName = getHeaderName(item);

    // HSTS should only be enabled after HTTPS is correctly configured.
    if (
      headerName === "strict-transport-security" &&
      !latestScan.website.toLowerCase().startsWith("https://")
    ) {
      return null;
    }

    return securityHeaderFixes.find(
      fix => fix.name.toLowerCase() === headerName
    );
  }).filter(Boolean);

  if (fixes.length === 0) {
    return "No applicable configuration was generated. For an HTTP website, configure HTTPS first before enabling HSTS.";
  }

  if (platform === "express") {
    return [
      "// Add this middleware before your application routes.",
      "app.use((req, res, next) => {",
      ...fixes.map(fix => `  ${fix.express}`),
      "  next();",
      "});"
    ].join("\n");
  }

  if (platform === "nginx") {
    return [
      "# Add these directives inside the appropriate server block.",
      ...fixes.map(fix => fix.nginx)
    ].join("\n");
  }

  return [
    "# Add these directives inside the appropriate Apache VirtualHost.",
    ...fixes.map(fix => fix.apache)
  ].join("\n");
}

if (generateFixBtn && fixPlatform && fixOutput) {
  generateFixBtn.addEventListener("click", () => {
    latestFixCode = generateFixCode(fixPlatform.value);
    fixOutput.textContent = latestFixCode;
  });
}

if (copyFixBtn && fixOutput) {
  copyFixBtn.addEventListener("click", async () => {
    if (!latestFixCode) {
      setMessage("Generate the configuration code first.");
      return;
    }

    try {
      await navigator.clipboard.writeText(latestFixCode);
      const originalText = copyFixBtn.textContent;
      copyFixBtn.textContent = "Copied!";

      window.setTimeout(() => {
        copyFixBtn.textContent = originalText || "Copy Code";
      }, 1800);
    } catch (error) {
      // Fallback for browsers where Clipboard API is unavailable.
      const temporary = document.createElement("textarea");
      temporary.value = latestFixCode;
      temporary.setAttribute("readonly", "");
      temporary.style.position = "fixed";
      temporary.style.opacity = "0";
      document.body.appendChild(temporary);
      temporary.select();

      const copied = document.execCommand("copy");
      temporary.remove();

      copyFixBtn.textContent = copied ? "Copied!" : "Copy failed";
      window.setTimeout(() => {
        copyFixBtn.textContent = "Copy Code";
      }, 1800);
    }
  });
}

// ============================================================
// REPORT GENERATOR
// ============================================================

function escapeReportHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function updateReportSummary() {
  if (!latestScan) return;

  if (reportWebsite) reportWebsite.textContent = latestScan.website;
  if (reportScore) reportScore.textContent = `${latestScan.score}/100`;
  if (reportRating) reportRating.textContent = latestScan.rating;
  if (reportDate) reportDate.textContent = latestScan.scanTime;
  if (downloadReportBtn) downloadReportBtn.disabled = false;
}

function buildReportHTML() {
  if (!latestScan) return "";

  const rows = latestScan.headers.map(item => {
    const status = normalizeStatus(item.status);
    const risk = normalizeRisk(item.risk);

    return `
      <tr>
        <td>${escapeReportHTML(item.header || item.name || "Unknown header")}</td>
        <td>${status.toUpperCase()}</td>
        <td>${risk.toUpperCase()}</td>
        <td>${escapeReportHTML(item.value || "Not detected")}</td>
        <td>${escapeReportHTML(item.recommendation || "No recommendation provided")}</td>
      </tr>
    `;
  }).join("");

  return `
    <div class="report-document">
      <h2>HTTPScan - Security Assessment Report</h2>

      <p><strong>Website:</strong> ${escapeReportHTML(latestScan.website)}</p>
      <p><strong>Scan date:</strong> ${escapeReportHTML(latestScan.scanTime)}</p>
      <p><strong>HTTP status:</strong> ${escapeReportHTML(
        latestScan.statusCode ? `HTTP ${latestScan.statusCode}` : "Not provided"
      )}</p>
      <p><strong>Security score:</strong> ${escapeReportHTML(latestScan.score)}/100</p>
      <p><strong>Security rating:</strong> ${escapeReportHTML(latestScan.rating)}</p>
      <p><strong>Headers checked:</strong> ${escapeReportHTML(latestScan.checked)}</p>
      <p><strong>Headers present:</strong> ${escapeReportHTML(latestScan.present)}</p>
      <p><strong>Findings:</strong> ${escapeReportHTML(latestScan.findings)}</p>

      <h3>HTTP Security Header Analysis</h3>
      <table>
        <thead>
          <tr>
            <th>Security Header</th>
            <th>Status</th>
            <th>Risk</th>
            <th>Observed Value</th>
            <th>Recommendation</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      <h3>Assessment Notes</h3>
      <p>
        This report summarizes the HTTP security headers observed by HTTPScan.
        Missing or weak headers indicate areas that may need review.
      </p>
      <p>
        This is a heuristic header assessment. It is not a complete penetration
        test and does not guarantee that the website is secure.
      </p>
      <p><strong>Generated by HTTPScan.</strong></p>
    </div>
  `;
}

if (generateReportBtn && reportPreview) {
  generateReportBtn.addEventListener("click", () => {
    if (!latestScan) {
      reportPreview.textContent = "Please scan a website first.";
      return;
    }

    reportPreview.innerHTML = buildReportHTML();
    updateReportSummary();
  });
}

if (downloadReportBtn) {
  downloadReportBtn.disabled = true;

  downloadReportBtn.addEventListener("click", () => {
    if (!latestScan) {
      alert("Please scan a website first.");
      return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to print or save the report as PDF.");
      return;
    }

    printWindow.document.open();
    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>HTTPScan Security Report</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            color: #172033;
            margin: 28px;
            line-height: 1.5;
          }
          h2 { color: #123c55; margin-bottom: 20px; }
          h3 { color: #123c55; margin-top: 28px; }
          table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
          }
          th, td {
            border: 1px solid #cbd5e1;
            padding: 8px;
            text-align: left;
            vertical-align: top;
            font-size: 11px;
            overflow-wrap: anywhere;
          }
          th { background: #eaf0f5; }
          p { overflow-wrap: anywhere; }
          @media print {
            body { margin: 12mm; }
            tr { break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        ${buildReportHTML()}
      </body>
      </html>
    `);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  });
}

// Populate report summary whenever a scan is completed.
