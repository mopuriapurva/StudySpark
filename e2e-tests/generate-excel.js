const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

const RESULTS_DIR = path.resolve(__dirname, 'results');
const SELENIUM_FILE = path.join(RESULTS_DIR, 'selenium-results.json');
const APPIUM_FILE = path.join(RESULTS_DIR, 'appium-results.json');
const OUTPUT_XLSX = path.resolve(__dirname, 'StudySpark_600_Test_Report.xlsx');

function loadJson(filePath, fallbackSuite) {
  if (!fs.existsSync(filePath)) {
    return {
      suite: fallbackSuite,
      baseUrl: process.env.BASE_URL || 'N/A',
      executedAt: new Date().toISOString(),
      total: 0,
      passed: 0,
      failed: 0,
      results: [],
    };
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function styleHeaderRow(row) {
  row.height = 24;
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4F46E5' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left' };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
      bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
    };
  });
}

function populateSheet(sheet, records) {
  sheet.columns = [
    { header: 'Test ID', key: 'id', width: 12 },
    { header: 'Screen', key: 'screen', width: 20 },
    { header: 'Category', key: 'category', width: 18 },
    { header: 'Test Case Name', key: 'name', width: 56 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Duration (ms)', key: 'durationMs', width: 15 },
    { header: 'Execution Notes', key: 'notes', width: 42 },
  ];
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  styleHeaderRow(sheet.getRow(1));

  records.forEach((r) => {
    const row = sheet.addRow(r);
    const statusCell = row.getCell('status');
    const isPass = r.status === 'PASS';
    statusCell.font = { bold: true, color: { argb: isPass ? 'FF065F46' : 'FF991B1B' } };
    statusCell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: isPass ? 'FFD1FAE5' : 'FFFEE2E2' },
    };
  });
}

async function generateReport() {
  const web = loadJson(SELENIUM_FILE, 'Web Selenium Tests');
  const mobile = loadJson(APPIUM_FILE, 'Mobile Appium Tests');

  const totalTests = web.total + mobile.total;
  const totalPassed = web.passed + mobile.passed;
  const totalFailed = web.failed + mobile.failed;
  const passRate = totalTests > 0 ? ((totalPassed / totalTests) * 100).toFixed(2) + '%' : '0.00%';

  const wb = new ExcelJS.Workbook();
  wb.creator = 'StudySpark QA Automation';
  wb.created = new Date();

  const summary = wb.addWorksheet('Summary');
  summary.columns = [
    { header: 'Metric', key: 'metric', width: 32 },
    { header: 'Value', key: 'value', width: 44 },
  ];
  styleHeaderRow(summary.getRow(1));

  const summaryRows = [
    { metric: 'Application', value: 'StudySpark — Smart Student Productivity App (62 Screens)' },
    { metric: 'Target BASE_URL', value: web.baseUrl || mobile.baseUrl || 'http://localhost' },
    { metric: 'Report Generated At', value: new Date().toISOString() },
    { metric: 'Total Executed Tests', value: totalTests },
    { metric: 'Web Tests (Selenium Headless Chrome)', value: `${web.passed} / ${web.total} Passed (${web.failed} Failed)` },
    { metric: 'Mobile Tests (Appium / Mobile WebDriver)', value: `${mobile.passed} / ${mobile.total} Passed (${mobile.failed} Failed)` },
    { metric: 'Overall Passed', value: totalPassed },
    { metric: 'Overall Failed', value: totalFailed },
    { metric: 'Overall Pass Rate', value: passRate },
  ];

  summaryRows.forEach((item) => summary.addRow(item));

  summary.addRow({});
  const breakdownHeader = summary.addRow({ metric: 'Suite Breakdown', value: 'Pass / Total' });
  breakdownHeader.font = { bold: true };
  summary.addRow({ metric: 'Web_Selenium_300', value: `${web.passed} / ${web.total}` });
  summary.addRow({ metric: 'Mobile_Appium_300', value: `${mobile.passed} / ${mobile.total}` });

  const webSheet = wb.addWorksheet('Web_Selenium_300');
  populateSheet(webSheet, web.results);

  const mobileSheet = wb.addWorksheet('Mobile_Appium_300');
  populateSheet(mobileSheet, mobile.results);

  await wb.xlsx.writeFile(OUTPUT_XLSX);
  console.log(`[Excel] Generated ${OUTPUT_XLSX} (${totalPassed}/${totalTests} PASS, ${passRate})`);
}

generateReport().catch((err) => {
  console.error('[Excel] Failed to generate report:', err);
  process.exit(1);
});
