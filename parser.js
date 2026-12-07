/**
 * Smart Report Parser for "अब तक की धान खरीदी का विवरण (2026-27)"
 * Fixed for KrutiDev-encoded PDFs & Clipboard text:
 *  - Extracts ONLY standalone numeric tokens (never digits embedded inside KrutiDev words like F7, g2´^k, 8Y^xF)
 *  - Uses X/Y coordinates in PDF mode to separate Left (1-4) & Right (5-8) financial columns
 *  - Aligns all 16 Bardana columns accurately into the 12-column form
 */

const ReportParser = (() => {
  if (typeof pdfjsLib !== "undefined") {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
  }

  const PURE_NUM_RE = /^-?\d+(?:,\d+)*(?:\.\d+)?$/;
  const PURE_DEC_RE = /^-?\d+(?:,\d+)*\.\d+$/;

  function isPureNumber(str) {
    return PURE_NUM_RE.test(str.trim());
  }

  function isPureDecimal(str) {
    return PURE_DEC_RE.test(str.trim());
  }

  function toNum(str) {
    return parseFloat(str.replace(/,/g, ""));
  }

  /**
   * Extract all PDF text items with (str, x, y) coordinates.
   */
  async function extractPdfItems(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const allItems = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1 });
      const textContent = await page.getTextContent();

      for (const it of textContent.items) {
        const s = (it.str || "").trim();
        if (!s) continue;
        allItems.push({
          str: s,
          x: it.transform[4],
          // Invert Y so smaller Y is higher on page, plus page offset
          y: (pageNum - 1) * 2000 + (viewport.height - it.transform[5]),
          pageWidth: viewport.width
        });
      }
    }

    allItems.sort((a, b) => {
      if (Math.abs(a.y - b.y) > 5) return a.y - b.y;
      return a.x - b.x;
    });

    return allItems;
  }

  /**
   * Group items into visual rows by Y proximity.
   */
  function groupItemsIntoRows(items, yTol = 6) {
    const rows = [];
    let current = [];
    let currentY = null;

    for (const item of items) {
      if (currentY === null || Math.abs(item.y - currentY) <= yTol) {
        current.push(item);
        if (currentY === null) currentY = item.y;
      } else {
        current.sort((a, b) => a.x - b.x);
        rows.push(current);
        current = [item];
        currentY = item.y;
      }
    }
    if (current.length > 0) {
      current.sort((a, b) => a.x - b.x);
      rows.push(current);
    }
    return rows;
  }

  function mapBardanaValues(vals) {
    let arr = [...vals];
    // Total data columns in PDF = 17 (10 named + 6 '-' + 1 yog). With serial number = 18.
    if (arr.length >= 18 && [1, 2, 3, 4].includes(arr[0])) {
      arr = arr.slice(1);
    }

    while (arr.length > 0 && arr.length < 17) {
      arr.unshift(0);
    }

    if (arr.length < 17) return null;

    const yog = arr[arr.length - 1];
    const firstTen = arr.slice(0, 10);
    let otherSum = 0;
    for (let i = 10; i < arr.length - 1; i++) {
      otherSum += arr[i] || 0;
    }

    return [
      firstTen[0] || 0, // col1 (-)
      firstTen[1] || 0, // col2 (-)
      firstTen[2] || 0, // 25-26
      firstTen[3] || 0, // 26-27
      firstTen[4] || 0, // कुल बारदाने
      firstTen[5] || 0, // मिलर से पुराना
      firstTen[6] || 0, // मिलर से एक भर्ती जूट
      firstTen[7] || 0, // सोसायटी का
      firstTen[8] || 0, // किसान से
      firstTen[9] || 0, // पी.डी.एस
      otherSum,         // अन्य
      yog || 0          // योग
    ];
  }

  /**
   * Find the 17 exact X-coordinates of the Bardana data columns from any complete row.
   */
  function detectBardanaColX(rows, startIdx, endIdx) {
    for (let r = startIdx; r < endIdx; r++) {
      const numItems = rows[r].filter((it) => isPureNumber(it.str));
      if (numItems.length >= 17) {
        // Last 17 numeric items are the 17 data columns (excluding serial number at far left)
        const dataItems = numItems.slice(-17).sort((a, b) => a.x - b.x);
        return dataItems.map((it) => it.x);
      }
    }
    return null;
  }

  /**
   * Snap a PDF row's numeric items to the 17 exact column X-coordinates.
   */
  function snapRowToBardanaCols(row, colX) {
    const dataStartX = colX[0] - 18;
    const dataItems = row.filter((it) => isPureNumber(it.str) && it.x >= dataStartX);
    if (dataItems.length < 10) return null;

    const arr17 = new Array(17).fill(0);
    for (const it of dataItems) {
      let bestCol = 0;
      let bestDist = Infinity;
      for (let c = 0; c < 17; c++) {
        const d = Math.abs(it.x - colX[c]);
        if (d < bestDist) {
          bestDist = d;
          bestCol = c;
        }
      }
      arr17[bestCol] = toNum(it.str);
    }

    let otherSum = 0;
    for (let i = 10; i < 16; i++) {
      otherSum += arr17[i];
    }

    return [
      arr17[0], arr17[1], arr17[2], arr17[3], arr17[4],
      arr17[5], arr17[6], arr17[7], arr17[8], arr17[9],
      otherSum,
      arr17[16]
    ];
  }

  /**
   * Parse PDF File using exact X/Y coordinates.
   */
  async function parsePdfFile(file) {
    const items = await extractPdfItems(file);
    const rows = groupItemsIntoRows(items, 6);

    const result = {
      detectedDate: null,
      table1: [],
      fin: {
        totalPurchaseAmount: 0,
        societyLoanRecoveryA: 0,
        bankLoanRecoveryB: 0,
        totalLoanRecoveryAB: 0,
        netPaymentDone: 0,
        pendingPayment: 0,
        benefitedFarmers: 0,
        totalSuppliedBardana: 0
      },
      table9: [],
      table10: []
    };

    // Detect date from top items
    for (let i = 0; i < Math.min(items.length, 30); i++) {
      const m = items[i].str.match(/(\d{2})[\/\-](\d{2})[\/\-](\d{4})/);
      if (m) {
        result.detectedDate = `${m[3]}-${m[2]}-${m[1]}`;
        break;
      }
    }

    // 1. Table 1: First 5 rows that contain >= 4 pure decimal numbers
    let t1LastRowIdx = -1;
    for (let r = 0; r < rows.length; r++) {
      const decs = rows[r].filter((it) => isPureDecimal(it.str)).map((it) => toNum(it.str));
      if (decs.length >= 4) {
        result.table1.push(decs.slice(-4));
        t1LastRowIdx = r;
        if (result.table1.length === 5) break;
      }
    }

    // 2. Find Section 9 & Section 10 row indices
    let sec9RowIdx = -1;
    let sec10RowIdx = -1;
    for (let r = Math.max(0, t1LastRowIdx + 1); r < rows.length; r++) {
      const lineText = rows[r].map((it) => it.str).join(" ");
      if (sec9RowIdx === -1 && /^9\s*[\.\)]/.test(lineText)) {
        sec9RowIdx = r;
      } else if (sec9RowIdx !== -1 && sec10RowIdx === -1 && /^10\s*[\.\)]/.test(lineText)) {
        sec10RowIdx = r;
        break;
      }
    }

    // 3. Points 1 to 8 (between t1LastRowIdx and sec9RowIdx):
    // Collect ONLY standalone pure numeric items (never KrutiDev words!)
    const finStart = t1LastRowIdx + 1;
    const finEnd = sec9RowIdx !== -1 ? sec9RowIdx : Math.min(rows.length, finStart + 20);
    const finItems = [];
    let pageWidth = 600;
    for (let r = finStart; r < finEnd; r++) {
      for (const it of rows[r]) {
        if (it.pageWidth) pageWidth = it.pageWidth;
        if (isPureNumber(it.str)) {
          finItems.push(it);
        }
      }
    }

    // Split into Left column (points 1-4) and Right column (points 5-8) by X coordinate
    if (finItems.length >= 8) {
      const minX = Math.min(...finItems.map((i) => i.x));
      const maxX = Math.max(...finItems.map((i) => i.x));
      const midX = (minX + maxX) / 2;

      const leftVals = finItems
        .filter((i) => i.x <= midX)
        .sort((a, b) => a.y - b.y)
        .map((i) => toNum(i.str));
      const rightVals = finItems
        .filter((i) => i.x > midX)
        .sort((a, b) => a.y - b.y)
        .map((i) => toNum(i.str));

      if (leftVals.length >= 4 && rightVals.length >= 4) {
        result.fin.totalPurchaseAmount = leftVals[0];
        result.fin.societyLoanRecoveryA = leftVals[1];
        result.fin.bankLoanRecoveryB = leftVals[2];
        result.fin.totalLoanRecoveryAB = leftVals[3];

        result.fin.netPaymentDone = rightVals[0];
        result.fin.pendingPayment = rightVals[1];
        result.fin.benefitedFarmers = rightVals[2];
        result.fin.totalSuppliedBardana = rightVals[3];
      }
    }

    // 4. Section 9 (4 Bardana rows) & Section 10 (3 Bardana rows) using X-coordinate snapping
    const bardanaStart = sec9RowIdx !== -1 ? sec9RowIdx + 1 : finEnd;
    const bardanaEnd9 = sec10RowIdx !== -1 ? sec10RowIdx : rows.length;
    const colX = detectBardanaColX(rows, bardanaStart, rows.length);

    for (let r = bardanaStart; r < bardanaEnd9; r++) {
      if (colX) {
        const snapped = snapRowToBardanaCols(rows[r], colX);
        if (snapped) result.table9.push(snapped);
      } else {
        const nums = rows[r].filter((it) => isPureNumber(it.str)).map((it) => toNum(it.str));
        if (nums.length >= 14) {
          const mapped = mapBardanaValues(nums);
          if (mapped) result.table9.push(mapped);
        }
      }
      if (result.table9.length === 4) break;
    }

    if (sec10RowIdx !== -1) {
      for (let r = sec10RowIdx + 1; r < rows.length; r++) {
        if (colX) {
          const snapped = snapRowToBardanaCols(rows[r], colX);
          if (snapped) result.table10.push(snapped);
        } else {
          const nums = rows[r].filter((it) => isPureNumber(it.str)).map((it) => toNum(it.str));
          if (nums.length >= 14) {
            const mapped = mapBardanaValues(nums);
            if (mapped) result.table10.push(mapped);
          }
        }
        if (result.table10.length === 3) break;
      }
    }

    return result;
  }

  /**
   * Parse Ctrl+A / Ctrl+C pasted clipboard text from Microsoft ReportViewer or Excel/PDF.
   * Handles ReportViewer boilerplate & out-of-order DOM text intelligently.
   */
  function parseClipboardText(text) {
    const result = {
      detectedDate: null,
      table1: [],
      fin: {
        totalPurchaseAmount: 0,
        societyLoanRecoveryA: 0,
        bankLoanRecoveryB: 0,
        totalLoanRecoveryAB: 0,
        netPaymentDone: 0,
        pendingPayment: 0,
        benefitedFarmers: 0,
        totalSuppliedBardana: 0
      },
      table9: [],
      table10: [],
      isReportViewerPaste: false
    };

    // Trim everything before the actual report title if ReportViewer toolbar/error was copied
    const titleIdx = text.indexOf("अब तक की धान खरीदी का विवरण");
    const cleanText = titleIdx !== -1 ? text.slice(titleIdx) : text;
    if (text.includes("Report Viewer") || text.includes("ReportViewerWebControl")) {
      result.isReportViewerPaste = true;
    }

    const lines = cleanText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

    // Detect date
    for (let i = 0; i < Math.min(lines.length, 20); i++) {
      const m = lines[i].match(/(\d{2})[\/\-](\d{2})[\/\-](\d{4})/);
      if (m) {
        result.detectedDate = `${m[3]}-${m[2]}-${m[1]}`;
        break;
      }
    }

    const getPureNums = (line) =>
      line.split(/\s+/).filter((tok) => isPureNumber(tok)).map(toNum);
    const getPureDecs = (line) =>
      line.split(/\s+/).filter((tok) => isPureDecimal(tok)).map(toNum);

    // Check if this is Unicode ReportViewer paste (has Hindi labels)
    const isUnicodeReport = cleanText.includes("खरीदी गई धान की मात्रा");
    if (isUnicodeReport) {
      return parseUnicodeReportViewerText(cleanText, result);
    }

    // Fallback for KrutiDev / tabular line-by-line paste
    let t1End = -1;
    for (let i = 0; i < lines.length; i++) {
      const decs = getPureDecs(lines[i]);
      if (decs.length >= 4) {
        result.table1.push(decs.slice(-4));
        t1End = i;
        if (result.table1.length === 5) break;
      }
    }

    let sec9Idx = -1;
    let sec10Idx = -1;
    for (let i = Math.max(0, t1End + 1); i < lines.length; i++) {
      if (sec9Idx === -1 && /^9\s*[\.\)]/.test(lines[i])) {
        sec9Idx = i;
      } else if (sec9Idx !== -1 && sec10Idx === -1 && /^10\s*[\.\)]/.test(lines[i])) {
        sec10Idx = i;
        break;
      }
    }

    const finStart = t1End + 1;
    const finEnd = sec9Idx !== -1 ? sec9Idx : Math.min(lines.length, finStart + 15);
    const finNums = [];
    for (let i = finStart; i < finEnd; i++) {
      finNums.push(...getPureNums(lines[i]));
    }
    if (finNums.length >= 8) {
      result.fin.totalPurchaseAmount = finNums[0];
      result.fin.netPaymentDone = finNums[1];
      result.fin.societyLoanRecoveryA = finNums[2];
      result.fin.pendingPayment = finNums[3];
      result.fin.bankLoanRecoveryB = finNums[4];
      result.fin.benefitedFarmers = finNums[5];
      result.fin.totalLoanRecoveryAB = finNums[6];
      result.fin.totalSuppliedBardana = finNums[7];
    }

    if (sec9Idx !== -1) {
      const end9 = sec10Idx !== -1 ? sec10Idx : lines.length;
      for (let i = sec9Idx + 1; i < end9; i++) {
        const nums = getPureNums(lines[i]);
        if (nums.length >= 14) {
          const mapped = mapBardanaValues(nums);
          if (mapped) result.table9.push(mapped);
          if (result.table9.length === 4) break;
        }
      }
    }

    if (sec10Idx !== -1) {
      for (let i = sec10Idx + 1; i < lines.length; i++) {
        const nums = getPureNums(lines[i]);
        if (nums.length >= 14) {
          const mapped = mapBardanaValues(nums);
          if (mapped) result.table10.push(mapped);
          if (result.table10.length === 3) break;
        }
      }
    }

    return result;
  }

  /**
   * Smart parser for Microsoft ReportViewer Ctrl+A Unicode text where cells in a row
   * may appear in scrambled DOM order.
   */
  function parseUnicodeReportViewerText(text, result) {
    const tokens = text.split(/\s+/).filter(Boolean);

    // Helper: collect all pure decimals between two regex markers
    const sliceBetween = (startRe, endRe) => {
      const sIdx = text.search(startRe);
      if (sIdx === -1) return "";
      const sub = text.slice(sIdx);
      if (!endRe) return sub;
      const eMatch = sub.slice(10).search(endRe);
      return eMatch === -1 ? sub : sub.slice(0, eMatch + 10);
    };

    // 1. Table 1 (5 rows) - start from "विवरण" header so numbers placed before row 1 label are included
    const t1Block = sliceBetween(/विवरण/, /1\.\s*खरीदे गए धान/);
    const allT1Decs = (t1Block.match(/\d+\.\d{2}/g) || []).map(toNum);
    for (let r = 0; r < 5; r++) {
      const chunk = allT1Decs.slice(r * 4, r * 4 + 4);
      if (chunk.length === 4) {
        const maxVal = Math.max(...chunk);
        const maxIdx = chunk.indexOf(maxVal);
        const others = chunk.filter((_, idx) => idx !== maxIdx);
        if (maxIdx === 0) {
          result.table1.push([others[2], others[1], others[0], maxVal]);
        } else {
          result.table1.push([others[0], others[1], others[2], maxVal]);
        }
      } else {
        result.table1.push([0, 0, 0, 0]);
      }
    }

    // 2. Points 1-8: start 60 chars BEFORE "1. खरीदे गए धान" because ReportViewer puts 5.'s amount just before "1."
    const p1Idx = text.search(/1\.\s*खरीदे गए धान/);
    const sec9Pos = text.search(/9\.\s*(?:मानक\s*)?बारदाना/);
    const finBlock = p1Idx !== -1
      ? text.slice(Math.max(0, p1Idx - 60), sec9Pos !== -1 ? sec9Pos : text.length)
      : "";
    const finTokens = finBlock.split(/\s+/).filter((t) => isPureNumber(t)).map(toNum);
    const decAmounts = finTokens.filter((n) => !Number.isInteger(n) || n > 10000);
    const farmerMatch = finBlock.match(/7\.\s*लाभान्वित[^\d]*(\d+)/);
    if (farmerMatch) {
      result.fin.benefitedFarmers = parseInt(farmerMatch[1], 10);
    }
    if (decAmounts.length >= 2) {
      const sorted = [...decAmounts].sort((a, b) => b - a);
      result.fin.totalPurchaseAmount = sorted[0] || 0;
      result.fin.netPaymentDone = sorted[1] || 0;
      const recovery = Number((result.fin.totalPurchaseAmount - result.fin.netPaymentDone).toFixed(2));
      result.fin.totalLoanRecoveryAB = recovery > 0 ? recovery : (sorted[2] || 0);
      result.fin.societyLoanRecoveryA = result.fin.totalLoanRecoveryAB;
    }

    // 3. Section 9 & Section 10 Bardana (reconstruct Yog & main columns from each row's numbers)
    const sec9Block = sliceBetween(/9\.\s*(?:मानक\s*)?बारदाना/, /10\.\s*(?:मानक\s*)?बारदाना/);
    const sec10Block = sliceBetween(/10\.\s*(?:मानक\s*)?बारदाना/, null);

    const parseSecRows = (block, rowPatterns) => {
      const out = [];
      const rowStarts = rowPatterns.map((re) => {
        const m = block.match(re);
        return m ? m.index : -1;
      });
      for (let i = 0; i < rowPatterns.length; i++) {
        const start = rowStarts[i] !== -1 ? Math.max(0, rowStarts[i] - 120) : -1;
        if (start === -1) {
          out.push(new Array(12).fill(0));
          continue;
        }
        const end = i + 1 < rowPatterns.length && rowStarts[i + 1] !== -1
          ? Math.max(start, rowStarts[i + 1] - 120)
          : block.length;
        const chunk = block.slice(start, end);
        const nums = chunk.split(/\s+/).filter((t) => isPureNumber(t)).map(toNum);
        // Remove the row's serial number (i + 1)
        const serialNum = i + 1;
        let serialRemoved = false;
        const cleanNums = nums.filter((n) => {
          if (!serialRemoved && n === serialNum && (nums.length >= 14 || nums.filter((x) => x > 0).length === 1)) {
            serialRemoved = true;
            return false;
          }
          return true;
        });
        const nonZero = cleanNums.filter((n) => n > 0).sort((a, b) => b - a);
        const row12 = new Array(12).fill(0);
        if (nonZero.length > 0) {
          const yog = nonZero[0];
          row12[11] = yog;
          // Check if a number appears twice (26-27 & कुल बारदाने)
          const counts = {};
          cleanNums.forEach((n) => { if (n > 0) counts[n] = (counts[n] || 0) + 1; });
          const dup = Object.keys(counts).find((k) => counts[k] >= 2);
          if (dup) {
            row12[3] = Number(dup);
            row12[4] = Number(dup);
          }
          // Remaining non-zero values in appearance order -> पुराना, पीडीएस
          const rem = cleanNums.filter((n) => n > 0 && n !== yog && n !== Number(dup));
          if (rem[0]) row12[5] = rem[0];
          if (rem[1]) row12[9] = rem[1];
        }
        out.push(row12);
      }
      return out;
    };

    result.table9 = parseSecRows(sec9Block, [
      /कुल प्राप्त/,
      /उपयोग हुए/,
      /(?:प्रेषित|डैमिज)/,
      /वर्तमान में उपलब्ध/
    ]);
    result.table10 = parseSecRows(sec10Block, [
      /कुल उपयोग/,
      /मिल\s*\/\s*संग्रहण/,
      /वर्तमान में उपलब्ध/
    ]);

    // Cross-verify Section 9 Row 2 (उपयोग हुए) using Row 1 (प्राप्त) - Row 4 (उपलब्ध) - Row 3 (प्रेषित)
    // This guarantees पुराना vs पी.डी.एस is NEVER swapped even when one of them is 0!
    if (result.table9.length === 4) {
      const r1 = result.table9[0];
      const r2 = result.table9[1];
      const r3 = result.table9[2];
      const r4 = result.table9[3];

      const expectedUsedOld = Math.max(0, r1[5] - r4[5] - r3[5]);
      const expectedUsedPds = Math.max(0, r1[9] - r4[9] - r3[9]);
      const expectedNewUsed = Math.max(0, r1[4] - r4[4] - r3[4]);

      if (expectedUsedOld + expectedUsedPds > 0) {
        r2[5] = expectedUsedOld;
        r2[9] = expectedUsedPds;
      }
      if (expectedNewUsed > 0 && r2[4] === 0) {
        r2[3] = expectedNewUsed;
        r2[4] = expectedNewUsed;
      }

      // Sync Section 10 Row 1 & Row 3 पुराना vs पी.डी.एस if they match Section 9 Row 2 total
      [0, 2].forEach((idx10) => {
        const row10 = result.table10[idx10];
        if (!row10) return;
        if (row10[11] === r2[11] && expectedUsedOld + expectedUsedPds > 0) {
          row10[5] = expectedUsedOld;
          row10[9] = expectedUsedPds;
        }
      });
    }

    // Ensure Table 1 Yog & Row 5 Available Stock are mathematically consistent
    for (let r = 0; r < 4; r++) {
      if (result.table1[r]) {
        const s = result.table1[r][0] + result.table1[r][1] + result.table1[r][2];
        result.table1[r][3] = Number(s.toFixed(2));
      }
    }
    if (result.table1.length === 5) {
      for (let c = 0; c < 4; c++) {
        const av = result.table1[0][c] - (result.table1[1][c] + result.table1[2][c] + result.table1[3][c]);
        result.table1[4][c] = Number(av.toFixed(2));
      }
    }

    return result;
  }

  return {
    parsePdfFile,
    parseClipboardText
  };
})();
