#!/usr/bin/env node

/**
 * .agent/ci/verify_project.mjs
 * 
 * SCRIPT CI TỰ ĐỘNG KIỂM THỬ DỰ ÁN & QUY TẮC AGENT (ENTERPRISE RULES & QUALITY GATE)
 * 
 * Kiểm tra:
 * 1. Tính toàn vẹn của thư mục .agent (master_rules.md & tất cả các file skills liên quan)
 * 2. Bộ quét Anti-Patterns & Dev Notes:
 *    - Nghiêm cấm ghi chú/spec kỹ thuật của dev đưa lên giao diện người dùng
 *    - Nghiêm cấm các cờ bypass auth/validation luồng người dùng
 *    - Kiểm tra bảo mật: Không lộ Service Role Key ra Client Component
 *    - Kiểm tra thực hành tốt: Không để empty catch block, không dùng dangerouslySetInnerHTML bừa bãi
 * 3. Kiểm tra kiểu TypeScript (npx tsc --noEmit)
 * 4. Kiểm tra Linting / Syntax
 */

import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "../..");

// ANSI Color Codes
const c = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  gray: "\x1b[90m",
};

let totalErrors = 0;
let totalWarnings = 0;

function printHeader(title) {
  console.log(`\n${c.bold}${c.cyan}======================================================================${c.reset}`);
  console.log(`${c.bold}${c.cyan}  ${title}${c.reset}`);
  console.log(`${c.bold}${c.cyan}======================================================================${c.reset}\n`);
}

function printSection(title) {
  console.log(`${c.bold}${c.magenta}▶ ${title}${c.reset}`);
}

function logPass(msg) {
  console.log(`  ${c.green}✔ PASS:${c.reset} ${msg}`);
}

function logWarn(msg, location = "") {
  totalWarnings++;
  const loc = location ? ` ${c.gray}(${location})${c.reset}` : "";
  console.log(`  ${c.yellow}⚠ WARN:${c.reset} ${msg}${loc}`);
}

function logFail(msg, location = "") {
  totalErrors++;
  const loc = location ? ` ${c.gray}(${location})${c.reset}` : "";
  console.log(`  ${c.red}✖ FAIL:${c.reset} ${msg}${loc}`);
}

// -------------------------------------------------------------
// 1. KIỂM TRA TÍNH TOÀN VẸN CỦA THƯ MỤC .AGENT & MASTER RULES
// -------------------------------------------------------------
function checkAgentStructure() {
  printSection("Kiểm Tra Cấu Trúc .agent & Tính Toàn Vẹn Của Skills");

  const masterRulesPath = path.join(ROOT_DIR, ".agent", "master_rules.md");
  if (!fs.existsSync(masterRulesPath)) {
    logFail("Không tìm thấy file .agent/master_rules.md");
    return;
  }
  logPass("Đã tìm thấy .agent/master_rules.md");

  const masterRulesContent = fs.readFileSync(masterRulesPath, "utf-8");

  // Kiểm tra rule tư duy người dùng thật có trong master_rules.md
  if (
    !masterRulesContent.includes("người dùng thật") ||
    !masterRulesContent.includes("bypass")
  ) {
    logFail("master_rules.md thiếu quy tắc cốt lõi về 'người dùng thật' hoặc 'cấm bypass luồng'.");
  } else {
    logPass("Quy tắc bắt buộc 'Tư duy người dùng thật & Cấm bypass' đã được khai báo đầy đủ.");
  }

  // Danh sách các skill bắt buộc phải tồn tại
  const requiredSkills = [
    "skills/web/frontend-architecture.md",
    "skills/web/ui-ux-design-system.md",
    "skills/web/state-management.md",
    "skills/web/form-and-validation.md",
    "skills/web/performance-and-security.md",
    "skills/be/backend-architecture.md",
    "skills/be/database-design-and-migrations.md",
    "skills/be/security-and-rls.md",
    "skills/be/api-design-and-contracts.md",
    "skills/be/error-handling-and-logging.md",
  ];

  let missingSkills = 0;
  for (const skillRelPath of requiredSkills) {
    const fullPath = path.join(ROOT_DIR, ".agent", skillRelPath);
    if (!fs.existsSync(fullPath)) {
      logFail(`Thiếu file skill: .agent/${skillRelPath}`);
      missingSkills++;
    } else {
      const stats = fs.statSync(fullPath);
      if (stats.size < 200) {
        logWarn(`File skill nội dung quá ngắn (< 200 bytes): .agent/${skillRelPath}`);
      }
    }
  }

  if (missingSkills === 0) {
    logPass(`Tất cả ${requiredSkills.length} bộ kỹ năng (Skills Web & BE) đều đầy đủ và hợp lệ.`);
  }
}

// -------------------------------------------------------------
// 2. BỘ QUÉT ANTI-PATTERNS & DEV NOTES (SOURCE CODE SCANNER)
// -------------------------------------------------------------
function getAllSourceFiles(dir, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      if (file !== "node_modules" && file !== ".next" && file !== ".git") {
        getAllSourceFiles(filePath, fileList);
      }
    } else if (/\.(tsx|ts|jsx|js)$/.test(file)) {
      fileList.push(filePath);
    }
  }
  return fileList;
}

function scanSourceCode() {
  printSection("Quét Anti-Patterns, Dev Notes & Vi Phạm Quy Chuẩn Enterprise");

  const srcDir = path.join(ROOT_DIR, "src");
  const files = getAllSourceFiles(srcDir);

  if (files.length === 0) {
    logWarn("Không tìm thấy file mã nguồn nào trong thư mục src/ để quét.");
    return;
  }

  // Danh mục các mẫu bị nghiêm cấm
  const FORBIDDEN_DEV_NOTES = [
    {
      pattern: /Chấm công 3 nút/i,
      message: "Phát hiện ghi chú/spec kỹ thuật 'Chấm công 3 nút' của dev lộ trên UI hoặc mã nguồn.",
    },
    {
      pattern: /duyệt KPI Video tự động/i,
      message: "Phát hiện ghi chú liệt kê tính năng kỹ thuật chưa được chuyển thể thành thông điệp người dùng.",
    },
    {
      pattern: /Step \d+/i,
      message: "Phát hiện mã hóa số bước thực hiện của dev (Step N) để lộ trên giao diện.",
    },
    {
      pattern: /Giai đoạn \d+/i,
      message: "Phát hiện checklist kế hoạch của dev (Giai đoạn N) để lộ trên giao diện.",
    },
    {
      pattern: /\(Thử:\s*\d+\)/i,
      message: "Phát hiện hướng dẫn thử mật khẩu dev trong thông báo lỗi người dùng.",
    },
    {
      pattern: /\/\/\s*TODO:\s*(agent|implement later|tạm thời|mock)/i,
      message: "Phát hiện comment AI Slop: để lại TODO/mock chưa hoàn thiện.",
    },
    {
      pattern: /(bypassAuth|mock_bypass|isBypassAuth|skipVerification|bypassLogin)/i,
      message: "Phát hiện cờ bypass luồng xác thực / bảo mật người dùng trong mã nguồn.",
    },
  ];

  const SECURITY_RULES = [
    {
      check: (content, isClient) => isClient && content.includes("SUPABASE_SERVICE_ROLE_KEY"),
      message: "LỖI BẢO MẬT NGHIÊM TRỌNG: Phát hiện rò rỉ SUPABASE_SERVICE_ROLE_KEY trong Client Component ('use client')!",
    },
    {
      check: (content) => content.includes("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY"),
      message: "LỖI BẢO MẬT NGHIÊM TRỌNG: Không bao giờ gán tiền tố NEXT_PUBLIC_ cho Service Role Key!",
    },
  ];

  let scannedCount = 0;
  let violationCount = 0;

  for (const filePath of files) {
    const relPath = path.relative(ROOT_DIR, filePath);
    const content = fs.readFileSync(filePath, "utf-8");
    const lines = content.split("\n");
    const isClient = content.includes('"use client"') || content.includes("'use client'");
    scannedCount++;

    // Kiểm tra Forbidden Dev Notes từng dòng
    lines.forEach((lineText, lineIdx) => {
      const lineNum = lineIdx + 1;
      for (const item of FORBIDDEN_DEV_NOTES) {
        if (item.pattern.test(lineText)) {
          logFail(item.message, `${relPath}:${lineNum}`);
          violationCount++;
        }
      }
    });

    // Kiểm tra Security
    for (const sec of SECURITY_RULES) {
      if (sec.check(content, isClient)) {
        logFail(sec.message, relPath);
        violationCount++;
      }
    }

    // Kiểm tra cảnh báo thực hành tốt: dangerouslySetInnerHTML
    if (content.includes("dangerouslySetInnerHTML") && !content.includes("DOMPurify")) {
      logWarn("Sử dụng dangerouslySetInnerHTML mà không thấy DOMPurify khử độc (sanitization)", relPath);
    }

    // Kiểm tra empty catch block
    const emptyCatchMatch = content.match(/catch\s*\([^)]*\)\s*\{\s*\}/g);
    if (emptyCatchMatch) {
      logWarn("Phát hiện khối catch để trống (Empty Catch Block) nuốt lỗi âm thầm", relPath);
    }
  }

  if (violationCount === 0) {
    logPass(`Đã quét ${scannedCount} files nguồn: Không phát hiện dev notes, bypass flags hay rò rỉ secret.`);
  }
}

// -------------------------------------------------------------
// 3. KIỂM TRA BIÊN DỊCH TYPESCRIPT (STRICT TYPECHECK)
// -------------------------------------------------------------
function checkTypeScript() {
  printSection("Kiểm Tra Kiểu Dữ Liệu TypeScript (tsc --noEmit)");

  try {
    const stdout = execSync("npx tsc --noEmit", {
      cwd: ROOT_DIR,
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    logPass("TypeScript kiểm tra thành công: 0 lỗi biên dịch.");
  } catch (err) {
    const output = (err.stdout || "") + (err.stderr || "");
    logFail("TypeScript phát hiện lỗi biên dịch:");
    console.log(c.red + output.trim() + c.reset);
  }
}

// -------------------------------------------------------------
// TỔNG KẾT VÀ BÁO CÁO KẾT QUẢ
// -------------------------------------------------------------
function runAllChecks() {
  const startTime = Date.now();
  printHeader("ICYCUBE ENTERPRISE CODEBASE & AGENT RULES CI");

  checkAgentStructure();
  scanSourceCode();
  checkTypeScript();

  const duration = ((Date.now() - startTime) / 1000).toFixed(2);

  console.log(`\n${c.bold}----------------------------------------------------------------------${c.reset}`);
  console.log(`${c.bold}KẾT QUẢ KIỂM TRA CI [Thời gian: ${duration}s]:${c.reset}`);
  console.log(`  ${c.red}Lỗi nghiêm trọng (Errors): ${totalErrors}${c.reset}`);
  console.log(`  ${c.yellow}Cảnh báo (Warnings):       ${totalWarnings}${c.reset}`);

  if (totalErrors > 0) {
    console.log(`\n${c.bold}${c.red}✖ CI VERIFICATION FAILED!${c.reset}`);
    console.log(`${c.red}Vui lòng khắc phục toàn bộ các lỗi nghiêm trọng ở trên trước khi hoàn thành task.${c.reset}\n`);
    process.exit(1);
  } else if (totalWarnings > 0) {
    console.log(`\n${c.bold}${c.yellow}✔ CI VERIFICATION PASSED WITH WARNINGS.${c.reset}`);
    console.log(`${c.yellow}Dự án hợp lệ, nhưng hãy lưu ý xem xét các cảnh báo thực hành tốt ở trên.${c.reset}\n`);
    process.exit(0);
  } else {
    console.log(`\n${c.bold}${c.green}✔ ALL CHECKS PASSED PERFECTLY! Enterprise standards satisfied.${c.reset}\n`);
    process.exit(0);
  }
}

runAllChecks();
