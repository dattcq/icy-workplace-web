const ExcelJS = require('exceljs');
const path = require('path');

async function createQuotationWorkbook() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Developer';
  workbook.lastModifiedBy = 'Developer';
  workbook.created = new Date();
  workbook.modified = new Date();

  // Color Palette Constants
  const THEME = {
    primaryDark: '1E3A8A',    // Deep Navy Blue (Headers)
    primaryMedium: '2563EB',  // Royal Blue (Accents)
    primaryLight: 'DBEAFE',   // Light Blue (Subheaders/Highlights)
    secondaryDark: '0F766E',  // Teal Dark (Option 2 Headers)
    secondaryLight: 'CCFBF1', // Teal Light
    grayHeader: '334155',     // Slate Gray (Generic Header)
    grayLight: 'F8FAFC',      // Row background
    grayBorder: 'CBD5E1',     // Thin border
    white: 'FFFFFF',
    textDark: '0F172A',
    textMuted: '475569',
    successGreen: '15803D',
    successBg: 'DCFCE7'
  };

  const fontTitle = { name: 'Calibri', size: 15, bold: true, color: { argb: THEME.primaryDark } };
  const fontColHeader = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.white } };
  const fontBold = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.textDark } };
  const fontNormal = { name: 'Calibri', size: 11, color: { argb: THEME.textDark } };
  const fontItalic = { name: 'Calibri', size: 10, italic: true, color: { argb: THEME.textMuted } };
  const fontHighlight = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.primaryMedium } };

  const borderThin = {
    top: { style: 'thin', color: { argb: THEME.grayBorder } },
    left: { style: 'thin', color: { argb: THEME.grayBorder } },
    bottom: { style: 'thin', color: { argb: THEME.grayBorder } },
    right: { style: 'thin', color: { argb: THEME.grayBorder } }
  };

  const borderHeader = {
    top: { style: 'medium', color: { argb: THEME.primaryDark } },
    left: { style: 'thin', color: { argb: THEME.grayBorder } },
    bottom: { style: 'medium', color: { argb: THEME.primaryDark } },
    right: { style: 'thin', color: { argb: THEME.grayBorder } }
  };

  // -------------------------------------------------------------
  // SHEET 1: ðŸ“Š Tá»”NG QUAN & SO SÃNH (Overview & Comparison)
  // -------------------------------------------------------------
  const ws1 = workbook.addWorksheet('ðŸ“Š Tá»•ng Quan & So SÃ¡nh', {
    views: [{ showGridLines: true }]
  });

  ws1.columns = [
    { width: 4 },   // A: Margin
    { width: 26 },  // B: TiÃªu chÃ­ so sÃ¡nh
    { width: 40 },  // C: GÃ³i 1 - Tiáº¿t Kiá»‡m
    { width: 44 },  // D: GÃ³i 2 - ToÃ n Diá»‡n
    { width: 30 }   // E: Nháº­n xÃ©t / Gá»£i Ã½
  ];

  // Header Title
  ws1.mergeCells('B2:E2');
  ws1.getCell('B2').value = 'Káº¾ HOáº CH & BÃO CÃO PHÆ¯Æ NG ÃN PHÃT TRIá»‚N Há»† THá»NG';
  ws1.getCell('B2').font = { name: 'Calibri', size: 16, bold: true, color: { argb: THEME.primaryDark } };
  ws1.getCell('B2').alignment = { vertical: 'middle', horizontal: 'left' };
  ws1.getRow(2).height = 28;

  ws1.mergeCells('B3:E3');
  ws1.getCell('B3').value = 'Dá»± Ã¡n: á»¨ng Dá»¥ng Quáº£n LÃ½ NhÃ¢n Sá»±, Cháº¥m CÃ´ng & Tá»± Äá»™ng So SÃ¡nh Duyá»‡t Video KPI';
  ws1.getCell('B3').font = { name: 'Calibri', size: 12, bold: true, color: { argb: THEME.textMuted } };
  ws1.getRow(3).height = 20;

  // Project Goals Info Box
  ws1.mergeCells('B5:E5');
  ws1.getCell('B5').value = 'Má»¤C TIÃŠU Cá»T LÃ•I Cá»¦A Há»† THá»NG:';
  ws1.getCell('B5').font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.primaryDark } };
  ws1.getCell('B5').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.primaryLight } };
  ws1.getCell('B5').alignment = { vertical: 'middle', indent: 1 };
  ws1.getRow(5).height = 24;

  const goals = [
    'â€¢ 1. Quáº£n lÃ½ nhÃ¢n viÃªn & cháº¥m cÃ´ng hÃ ng ngÃ y nhanh chÃ³ng (sá»­ dá»¥ng Ä‘á»‹nh vá»‹ vá»‹ trÃ­ lÃ m viá»‡c).',
    'â€¢ 2. NhÃ¢n viÃªn tá»± táº£i lÃªn cÃ¡c video ngáº¯n lÃ m Ä‘Æ°á»£c trong thÃ¡ng (chá»‰ tiÃªu 25 - 40 video/thÃ¡ng).',
    'â€¢ 3. Tá»° Äá»˜NG HÃ“A DUYá»†T VIDEO: MÃ¡y tÃ­nh tá»± Ä‘á»™ng soi vÃ  so sÃ¡nh video má»›i vá»›i táº¥t cáº£ video cÅ© trong thÃ¡ng. Náº¿u phÃ¡t hiá»‡n trÃ¹ng láº·p tá»« 90% trá»Ÿ lÃªn sáº½ láº­p tá»©c cáº£nh bÃ¡o Quáº£n lÃ½.',
    'â€¢ 4. Tá»± Ä‘á»™ng tÃ­nh toÃ¡n sá»‘ lÆ°á»£ng video há»£p lá»‡ Ä‘á»ƒ tá»•ng há»£p chá»‰ tiÃªu KPI vÃ  xuáº¥t bÃ¡o cÃ¡o cuá»‘i thÃ¡ng.'
  ];

  goals.forEach((g, idx) => {
    const rowNum = 6 + idx;
    ws1.mergeCells(`B${rowNum}:E${rowNum}`);
    ws1.getCell(`B${rowNum}`).value = g;
    ws1.getCell(`B${rowNum}`).font = fontNormal;
    ws1.getCell(`B${rowNum}`).alignment = { vertical: 'middle', indent: 1 };
    ws1.getRow(rowNum).height = 20;
  });

  // Comparison Table Header
  const compHeaderRow = 11;
  ws1.getRow(compHeaderRow).height = 30;
  ws1.getCell(`B${compHeaderRow}`).value = 'TIÃŠU CHÃ SO SÃNH';
  ws1.getCell(`C${compHeaderRow}`).value = 'GÃ“I 1: TIáº¾T KIá»†M\n(Web App Äa NÄƒng)';
  ws1.getCell(`D${compHeaderRow}`).value = 'GÃ“I 2: TOÃ€N DIá»†N\n(App Mobile + Web ChuyÃªn Nghiá»‡p)';
  ws1.getCell(`E${compHeaderRow}`).value = 'Lá»¢I ÃCH & Gá»¢I Ã';

  ['B', 'C', 'D', 'E'].forEach(col => {
    const cell = ws1.getCell(`${col}${compHeaderRow}`);
    cell.font = fontColHeader;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: col === 'D' ? THEME.secondaryDark : THEME.primaryDark } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = borderHeader;
  });

  const compData = [
    [
      'Ná»n táº£ng sá»­ dá»¥ng',
      '1 Trang Web thÃ´ng minh cháº¡y chung trÃªn cáº£ Ä‘iá»‡n thoáº¡i vÃ  mÃ¡y tÃ­nh',
      'á»¨ng dá»¥ng cÃ i trÃªn Ä‘iá»‡n thoáº¡i (App) + Trang Web Quáº£n trá»‹ trÃªn mÃ¡y tÃ­nh',
      'GÃ³i 2 cÃ³ tráº£i nghiá»‡m mÆ°á»£t mÃ , chuyÃªn nghiá»‡p hÆ¡n'
    ],
    [
      'CÃ¡ch nhÃ¢n viÃªn thao tÃ¡c',
      'Má»Ÿ link trÃªn trÃ¬nh duyá»‡t Ä‘iá»‡n thoáº¡i (cÃ³ thá»ƒ ghim ra mÃ n hÃ¬nh chÃ­nh nhÆ° App)',
      'Má»Ÿ trá»±c tiáº¿p á»¨ng dá»¥ng Ä‘Ã£ cÃ i Ä‘áº·t trÃªn Ä‘iá»‡n thoáº¡i (iOS / Android)',
      'GÃ³i 1 khÃ´ng cáº§n cÃ i Ä‘áº·t; GÃ³i 2 thao tÃ¡c nhanh vÃ  quen thuá»™c hÆ¡n'
    ],
    [
      'Cháº¥m cÃ´ng nhÃ¢n viÃªn',
      'Báº¥m nÃºt Cháº¥m cÃ´ng + Tá»± Ä‘á»™ng láº¥y tá»a Ä‘á»™ Ä‘á»‹nh vá»‹ GPS cá»­a hÃ ng/cÃ´ng ty',
      'Báº¥m nÃºt Cháº¥m cÃ´ng + Äá»‹nh vá»‹ GPS + Chá»¥p áº£nh khuÃ´n máº·t xÃ¡c thá»±c',
      'Äáº£m báº£o nhÃ¢n viÃªn cÃ³ máº·t Ä‘Ãºng nÆ¡i quy Ä‘á»‹nh'
    ],
    [
      'Táº£i video & TÃ­nh KPI',
      'Chá»n video tá»« mÃ¡y táº£i lÃªn. Há»‡ thá»‘ng tá»± Ä‘á»™ng tÃ­nh KPI khi video há»£p lá»‡',
      'Chá»n video trá»±c tiáº¿p tá»« thÆ° viá»‡n App, xem chi tiáº¿t tiáº¿n Ä‘á»™ KPI trá»±c quan',
      'ÄÃ¡p á»©ng Ä‘áº§y Ä‘á»§ 25 - 40 video/thÃ¡ng'
    ],
    [
      'Tá»± Ä‘á»™ng so sÃ¡nh video 90%',
      'CÃ“ (Tá»± Ä‘á»™ng trÃ­ch xuáº¥t cÃ¡c khoáº£nh kháº¯c Ä‘á»ƒ soi trÃ¹ng láº·p hÃ¬nh áº£nh)',
      'CÃ“ (Tá»± Ä‘á»™ng trÃ­ch xuáº¥t & soi trÃ¹ng láº·p chi tiáº¿t cáº£ hÃ¬nh áº£nh vÃ  Ã¢m thanh)',
      'TÃ­nh nÄƒng quan trá»ng nháº¥t: GiÃºp giáº£m 90% cÃ´ng sá»©c xem video thá»§ cÃ´ng'
    ],
    [
      'MÃ n hÃ¬nh duyá»‡t cá»§a Quáº£n lÃ½',
      'Xem video má»›i vÃ  kÃ¨m Ä‘Æ°á»ng dáº«n video cÅ© nghi ngá» trÃ¹ng Ä‘á»ƒ Ä‘á»‘i chiáº¿u',
      'MÃ n hÃ¬nh chuyÃªn dá»¥ng phÃ¡t 2 video song song cáº¡nh nhau (Side-by-side)',
      'GÃ³i 2 giÃºp Quáº£n lÃ½ Ä‘á»‘i chiáº¿u cÃ¡c Ä‘oáº¡n trÃ¹ng láº·p cá»±c ká»³ nhanh chÃ³ng'
    ],
    [
      'ThÃ´ng bÃ¡o nháº¯c nhá»Ÿ',
      'Xem thÃ´ng bÃ¡o trá»±c tiáº¿p khi Ä‘Äƒng nháº­p vÃ o há»‡ thá»‘ng',
      'ThÃ´ng bÃ¡o Ä‘áº©y (Notification) ting ting tháº³ng vá» mÃ n hÃ¬nh Ä‘iá»‡n thoáº¡i',
      'GÃ³i 2 giÃºp nháº¯c nhá»Ÿ nhÃ¢n viÃªn hoÃ n thÃ nh Ä‘á»§ chá»‰ tiÃªu video'
    ],
    [
      'Thá»i gian hoÃ n thiá»‡n dá»± kiáº¿n',
      'Khoáº£ng 2 thÃ¡ng (~8 â€“ 9 tuáº§n)',
      'Khoáº£ng 3.5 thÃ¡ng (~14 â€“ 15 tuáº§n)',
      'Thá»i gian bao gá»“m toÃ n bá»™ khÃ¢u láº­p trÃ¬nh, thá»­ nghiá»‡m vÃ  tá»‘i Æ°u'
    ],
    [
      'Chi phÃ­ duy trÃ¬ mÃ¡y chá»§ hÃ ng thÃ¡ng',
      'Ráº¥t ráº»: ~100.000 â€“ 150.000 VNÄ / thÃ¡ng',
      'Ráº¥t ráº»: ~150.000 â€“ 250.000 VNÄ / thÃ¡ng',
      'Sá»­ dá»¥ng cÃ´ng nghá»‡ lÆ°u trá»¯ Ä‘Ã¡m mÃ¢y tá»‘i Æ°u (Gáº§n nhÆ° khÃ´ng phÃ¡t sinh thÃªm)'
    ],
    [
      'ÄÃ¡nh giÃ¡ & Khuyáº¿n nghá»‹',
      'â˜… PhÃ¹ há»£p náº¿u muá»‘n tiáº¿t kiá»‡m chi phÃ­ tá»‘i Ä‘a, Ä‘Ã¡p á»©ng Ä‘Ãºng vÃ  Ä‘á»§ yÃªu cáº§u',
      'â˜… PhÃ¹ há»£p náº¿u muá»‘n dÃ¹ng lÃ¢u dÃ i, chuyÃªn nghiá»‡p, tráº£i nghiá»‡m tiá»‡n lá»£i nháº¥t',
      'Cáº£ 2 gÃ³i Ä‘á»u giáº£i quyáº¿t triá»‡t Ä‘á»ƒ bÃ i toÃ¡n kiá»ƒm duyá»‡t video tá»± Ä‘á»™ng'
    ]
  ];

  compData.forEach((row, idx) => {
    const rowNum = compHeaderRow + 1 + idx;
    ws1.getRow(rowNum).height = 36;
    row.forEach((val, cIdx) => {
      const colLetter = ['B', 'C', 'D', 'E'][cIdx];
      const cell = ws1.getCell(`${colLetter}${rowNum}`);
      cell.value = val;
      cell.font = (cIdx === 0) ? fontBold : fontNormal;
      cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
      cell.border = borderThin;
      if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.grayLight } };
      }
      if (idx === compData.length - 1) {
        cell.font = fontHighlight;
      }
    });
  });

  // -------------------------------------------------------------
  // SHEET 2: ðŸ’¡ GÃ“I 1 - TIáº¾T KIá»†M (Web App Äa NÄƒng)
  // -------------------------------------------------------------
  const ws2 = workbook.addWorksheet('ðŸ’¡ GÃ³i 1 - Tiáº¿t Kiá»‡m (Web)', {
    views: [{ showGridLines: true }]
  });

  ws2.columns = [
    { width: 4 },   // A
    { width: 8 },   // B: STT
    { width: 25 },  // C: NhÃ³m háº¡ng má»¥c
    { width: 46 },  // D: TÃ­nh nÄƒng & Diá»…n giáº£i dá»… hiá»ƒu
    { width: 22 },  // E: Thá»i gian thá»±c hiá»‡n
    { width: 26 }   // F: Káº¿t quáº£ bÃ n giao
  ];

  // Header Title
  ws2.mergeCells('B2:F2');
  ws2.getCell('B2').value = 'GÃ“I 1: Há»† THá»NG WEB APP ÄA NÄ‚NG (TIáº¾T KIá»†M CHI PHÃ)';
  ws2.getCell('B2').font = fontTitle;
  ws2.getRow(2).height = 28;

  ws2.mergeCells('B3:F3');
  ws2.getCell('B3').value = 'MÃ´ hÃ¬nh 1 á»©ng dá»¥ng Web thÃ´ng minh duy nháº¥t: Sá»­ dá»¥ng mÆ°á»£t mÃ  trÃªn cáº£ trÃ¬nh duyá»‡t Äiá»‡n Thoáº¡i vÃ  MÃ¡y TÃ­nh, khÃ´ng cáº§n cÃ i Ä‘áº·t App Store.';
  ws2.getCell('B3').font = fontItalic;
  ws2.getRow(3).height = 20;

  // Features Table
  const g1HeaderRow = 5;
  ws2.getRow(g1HeaderRow).height = 26;
  const g1Headers = ['STT', 'Háº NG Má»¤C', 'Ná»˜I DUNG TÃNH NÄ‚NG (GIáº¢I THÃCH Dá»„ HIá»‚U)', 'THá»œI GIAN', 'Káº¾T QUáº¢ BÃ€N GIAO'];
  ['B', 'C', 'D', 'E', 'F'].forEach((col, idx) => {
    const cell = ws2.getCell(`${col}${g1HeaderRow}`);
    cell.value = g1Headers[idx];
    cell.font = fontColHeader;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.primaryDark } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = borderHeader;
  });

  const g1Features = [
    [
      1,
      'TÃ i khoáº£n & PhÃ¢n quyá»n',
      'Há»‡ thá»‘ng Ä‘Äƒng nháº­p báº£o máº­t cho NhÃ¢n viÃªn vÃ  Quáº£n lÃ½ (Admin). PhÃ¢n chia quyá»n háº¡n rÃµ rÃ ng.',
      'Giai Ä‘oáº¡n 1 (Tuáº§n 1 - 2)',
      'Há»‡ thá»‘ng tÃ i khoáº£n Ä‘Äƒng nháº­p an toÃ n'
    ],
    [
      2,
      'Cháº¥m cÃ´ng Ä‘á»‹nh vá»‹ GPS',
      'NhÃ¢n viÃªn báº¥m "Cháº¥m cÃ´ng" trÃªn Ä‘iá»‡n thoáº¡i. Há»‡ thá»‘ng tá»± Ä‘á»™ng kiá»ƒm tra xem cÃ³ Ä‘Ãºng Ä‘ang Ä‘á»©ng táº¡i Ä‘á»‹a chá»‰ cÃ´ng ty/cá»­a hÃ ng khÃ´ng.',
      'Giai Ä‘oáº¡n 2 (Tuáº§n 3 - 4)',
      'Báº£ng ghi nháº­n giá» Ä‘i lÃ m & vá»‹ trÃ­ GPS'
    ],
    [
      3,
      'Táº£i lÃªn & Quáº£n lÃ½ Video',
      'NhÃ¢n viÃªn chá»n video ngáº¯n (< 1 phÃºt) tá»« Ä‘iá»‡n thoáº¡i táº£i lÃªn. Há»‡ thá»‘ng tá»± Ä‘á»™ng nÃ©n nháº¹ Ä‘á»ƒ tiáº¿t kiá»‡m dung lÆ°á»£ng vÃ  gá»­i vá» mÃ¡y chá»§.',
      'Giai Ä‘oáº¡n 2 (Tuáº§n 3 - 4)',
      'Kho lÆ°u trá»¯ video theo tá»«ng nhÃ¢n viÃªn'
    ],
    [
      4,
      'Tá»° Äá»˜NG SOI TRÃ™NG Láº¶P\n(So sÃ¡nh video 90%)',
      'MÃ¡y tÃ­nh tá»± Ä‘á»™ng quÃ©t cÃ¡c khoáº£nh kháº¯c trong video má»›i táº£i lÃªn vÃ  Ä‘á»‘i chiáº¿u vá»›i toÃ n bá»™ video cÅ© trong thÃ¡ng cá»§a nhÃ¢n viÃªn Ä‘Ã³. Náº¿u Ä‘á»™ tÆ°Æ¡ng Ä‘á»“ng >= 90% sáº½ gáº¯n cá» cáº£nh bÃ¡o.',
      'Giai Ä‘oáº¡n 3 (Tuáº§n 5 - 6)',
      'Bá»™ lá»c tá»± Ä‘á»™ng phÃ¡t hiá»‡n gian láº­n video'
    ],
    [
      5,
      'TÃ­nh toÃ¡n chá»‰ tiÃªu KPI',
      'Náº¿u video há»£p lá»‡ (< 90% trÃ¹ng), há»‡ thá»‘ng tá»± Ä‘á»™ng cá»™ng 1 Ä‘iá»ƒm KPI. Tá»± Ä‘á»™ng thá»‘ng kÃª tiáº¿n Ä‘á»™ Ä‘áº¡t chá»‰ tiÃªu (25 - 40 video/thÃ¡ng).',
      'Giai Ä‘oáº¡n 3 (Tuáº§n 5 - 6)',
      'Báº£ng tá»•ng káº¿t Ä‘iá»ƒm KPI tá»± Ä‘á»™ng'
    ],
    [
      6,
      'Trang Quáº£n lÃ½ & Duyá»‡t video',
      'Quáº£n lÃ½ cÃ³ trang xem danh sÃ¡ch cÃ¡c video bá»‹ cáº£nh bÃ¡o trÃ¹ng láº·p. Quáº£n lÃ½ xem láº¡i vÃ  báº¥m nÃºt "Duyá»‡t há»£p lá»‡" hoáº·c "Há»§y tÃ­nh KPI".',
      'Giai Ä‘oáº¡n 4 (Tuáº§n 7)',
      'Trang duyá»‡t video cho Quáº£n lÃ½'
    ],
    [
      7,
      'BÃ¡o cÃ¡o & Xuáº¥t Excel',
      'Tá»•ng há»£p sá»‘ ngÃ y cÃ´ng, tá»•ng sá»‘ video Ä‘áº¡t chuáº©n vÃ  xuáº¥t bÃ¡o cÃ¡o hoÃ n chá»‰nh ra file Excel cuá»‘i thÃ¡ng Ä‘á»ƒ tÃ­nh lÆ°Æ¡ng/thÆ°á»Ÿng.',
      'Giai Ä‘oáº¡n 4 (Tuáº§n 7)',
      'TÃ­nh nÄƒng xuáº¥t file Excel bÃ¡o cÃ¡o'
    ],
    [
      8,
      'Kiá»ƒm thá»­ & BÃ n giao',
      'Kiá»ƒm tra toÃ n bá»™ cÃ¡c lá»—i cÃ³ thá»ƒ xáº£y ra, cháº¡y thá»­ nghiá»‡m thá»±c táº¿ vá»›i nhÃ¢n viÃªn, hÆ°á»›ng dáº«n sá»­ dá»¥ng vÃ  bÃ n giao há»‡ thá»‘ng.',
      'Giai Ä‘oáº¡n 5 (Tuáº§n 8)',
      'BÃ n giao há»‡ thá»‘ng hoÃ n chá»‰nh 100%'
    ]
  ];

  g1Features.forEach((row, idx) => {
    const rowNum = g1HeaderRow + 1 + idx;
    ws2.getRow(rowNum).height = 34;
    row.forEach((val, cIdx) => {
      const colLetter = ['B', 'C', 'D', 'E', 'F'][cIdx];
      const cell = ws2.getCell(`${colLetter}${rowNum}`);
      cell.value = val;
      cell.font = (cIdx === 0 || cIdx === 1) ? fontBold : fontNormal;
      cell.alignment = { vertical: 'middle', horizontal: (cIdx === 0 || cIdx === 3) ? 'center' : 'left', wrapText: true };
      cell.border = borderThin;
      if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.grayLight } };
      }
      if (cIdx === 3 && val.includes('So sÃ¡nh')) {
        cell.font = fontHighlight;
      }
    });
  });

  // G1 Timeline & Cost Summary Box
  const g1SumStart = g1HeaderRow + g1Features.length + 2;
  ws2.mergeCells(`B${g1SumStart}:F${g1SumStart}`);
  ws2.getCell(`B${g1SumStart}`).value = 'Tá»”NG Káº¾T TIáº¾N Äá»˜ & CHI PHÃ DUY TRÃŒ HÃ€NG THÃNG (GÃ“I 1)';
  ws2.getCell(`B${g1SumStart}`).font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.primaryDark } };
  ws2.getCell(`B${g1SumStart}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.primaryLight } };
  ws2.getRow(g1SumStart).height = 24;

  const g1SummaryRows = [
    ['Tá»•ng thá»i gian triá»ƒn khai:', 'Khoáº£ng 2 thÃ¡ng (~8 â€“ 9 tuáº§n lÃ m viá»‡c)', 'Bao gá»“m phÃ¢n tÃ­ch, láº­p trÃ¬nh, lÃ m bá»™ lá»c video vÃ  thá»­ nghiá»‡m thá»±c táº¿'],
    ['Chi phÃ­ duy trÃ¬ mÃ¡y chá»§ (VPS):', '~100.000 VNÄ / thÃ¡ng', 'ThuÃª mÃ¡y chá»§ Ä‘Ã¡m mÃ¢y Ä‘á»ƒ cháº¡y há»‡ thá»‘ng vÃ  xá»­ lÃ½ video'],
    ['Chi phÃ­ lÆ°u trá»¯ video Ä‘Ã¡m mÃ¢y:', '~0 â€“ 30.000 VNÄ / thÃ¡ng', 'Sá»­ dá»¥ng dá»‹ch vá»¥ Cloudflare R2 tá»‘i Æ°u, miá»…n phÃ­ 10GB Ä‘áº§u tiÃªn má»—i thÃ¡ng'],
    ['Tá»”NG CHI PHÃ Váº¬N HÃ€NH THá»°C Táº¾:', '~100.000 â€“ 150.000 VNÄ / thÃ¡ng', 'Cá»±c ká»³ tiáº¿t kiá»‡m cho doanh nghiá»‡p nhá» vÃ  vá»«a']
  ];

  g1SummaryRows.forEach((item, idx) => {
    const rowNum = g1SumStart + 1 + idx;
    ws2.mergeCells(`D${rowNum}:F${rowNum}`);
    ws2.getCell(`B${rowNum}`).value = item[0];
    ws2.getCell(`C${rowNum}`).value = item[1];
    ws2.getCell(`D${rowNum}`).value = item[2];

    ws2.getCell(`B${rowNum}`).font = fontBold;
    ws2.getCell(`C${rowNum}`).font = (idx === g1SummaryRows.length - 1) ? fontHighlight : fontNormal;
    ws2.getCell(`D${rowNum}`).font = fontItalic;

    ws2.getCell(`B${rowNum}`).border = borderThin;
    ws2.getCell(`C${rowNum}`).border = borderThin;
    ws2.getCell(`D${rowNum}`).border = borderThin;
    ws2.getRow(rowNum).height = 22;
  });

  // -------------------------------------------------------------
  // SHEET 3: ðŸš€ GÃ“I 2 - TOÃ€N DIá»†N (App Mobile + Web Admin)
  // -------------------------------------------------------------
  const ws3 = workbook.addWorksheet('ðŸš€ GÃ³i 2 - ToÃ n Diá»‡n (App)', {
    views: [{ showGridLines: true }]
  });

  ws3.columns = [
    { width: 4 },   // A
    { width: 8 },   // B: STT
    { width: 25 },  // C: NhÃ³m háº¡ng má»¥c
    { width: 46 },  // D: TÃ­nh nÄƒng & Diá»…n giáº£i dá»… hiá»ƒu
    { width: 22 },  // E: Thá»i gian thá»±c hiá»‡n
    { width: 26 }   // F: Káº¿t quáº£ bÃ n giao
  ];

  // Header Title
  ws3.mergeCells('B2:F2');
  ws3.getCell('B2').value = 'GÃ“I 2: Há»† THá»NG TOÃ€N DIá»†N (APP MOBILE + WEB CHUYÃŠN NGHIá»†P)';
  ws3.getCell('B2').font = { name: 'Calibri', size: 15, bold: true, color: { argb: THEME.secondaryDark } };
  ws3.getRow(2).height = 28;

  ws3.mergeCells('B3:F3');
  ws3.getCell('B3').value = 'á»¨ng dá»¥ng di Ä‘á»™ng (Mobile App) riÃªng biá»‡t cÃ i trÃªn Ä‘iá»‡n thoáº¡i cho NhÃ¢n viÃªn + Trang Quáº£n trá»‹ Web chuyÃªn sÃ¢u trÃªn mÃ¡y tÃ­nh cho Quáº£n lÃ½.';
  ws3.getCell('B3').font = fontItalic;
  ws3.getRow(3).height = 20;

  // Features Table
  const g2HeaderRow = 5;
  ws3.getRow(g2HeaderRow).height = 26;
  const g2Headers = ['STT', 'Háº NG Má»¤C', 'Ná»˜I DUNG TÃNH NÄ‚NG (NÃ‚NG Cáº¤P CHUYÃŠN SÃ‚U)', 'THá»œI GIAN', 'Káº¾T QUáº¢ BÃ€N GIAO'];
  ['B', 'C', 'D', 'E', 'F'].forEach((col, idx) => {
    const cell = ws3.getCell(`${col}${g2HeaderRow}`);
    cell.value = g2Headers[idx];
    cell.font = fontColHeader;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.secondaryDark } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = borderHeader;
  });

  const g2Features = [
    [
      1,
      'á»¨ng dá»¥ng Mobile App riÃªng',
      'á»¨ng dá»¥ng riÃªng biá»‡t cÃ i Ä‘áº·t trÃªn Ä‘iá»‡n thoáº¡i (Android & iOS). Giao diá»‡n hiá»‡n Ä‘áº¡i, mÆ°á»£t mÃ , tiá»‡n dá»¥ng tá»‘i Ä‘a cho nhÃ¢n viÃªn.',
      'Giai Ä‘oáº¡n 1 (Tuáº§n 1 - 3)',
      'Bá»™ cÃ i á»©ng dá»¥ng di Ä‘á»™ng cho nhÃ¢n viÃªn'
    ],
    [
      2,
      'Cháº¥m cÃ´ng GPS & Selfie',
      'Cháº¥m cÃ´ng Ä‘á»‹nh vá»‹ vá»‹ trÃ­ cÃ´ng ty káº¿t há»£p chá»¥p áº£nh khuÃ´n máº·t selfie táº¡i chá»—. Chá»‘ng triá»‡t Ä‘á»ƒ viá»‡c cháº¥m cÃ´ng há»™.',
      'Giai Ä‘oáº¡n 2 (Tuáº§n 4 - 6)',
      'Há»‡ thá»‘ng cháº¥m cÃ´ng chá»‘ng gian láº­n'
    ],
    [
      3,
      'Upload Video & Xem KPI',
      'Táº£i video trá»±c tiáº¿p tá»« kho áº£nh/video cá»§a Ä‘iá»‡n thoáº¡i. MÃ n hÃ¬nh theo dÃµi sá»‘ lÆ°á»£ng video Ä‘Ã£ duyá»‡t/chá» duyá»‡t cá»±c ká»³ Ä‘áº¹p máº¯t.',
      'Giai Ä‘oáº¡n 2 (Tuáº§n 4 - 6)',
      'Giao diá»‡n quáº£n lÃ½ video cÃ¡ nhÃ¢n'
    ],
    [
      4,
      'Tá»° Äá»˜NG SOI TRÃ™NG Láº¶P\n(Thuáº­t toÃ¡n chuyÃªn sÃ¢u)',
      'MÃ¡y chá»§ trÃ­ch xuáº¥t chi tiáº¿t tá»«ng khung hÃ¬nh vÃ  phÃ¢n tÃ­ch cáº£ tá»‡p Ã¢m thanh (Audio Fingerprint). PhÃ¡t hiá»‡n video dÃ¹ bá»‹ cáº¯t bá»›t vÃ i giÃ¢y hay Ä‘á»•i mÃ u sáº¯c.',
      'Giai Ä‘oáº¡n 3 (Tuáº§n 7 - 10)',
      'Bá»™ lá»c nháº­n diá»‡n trÃ¹ng láº·p cao cáº¥p'
    ],
    [
      5,
      'ThÃ´ng bÃ¡o Ä‘áº©y (Notification)',
      'Tá»± Ä‘á»™ng gá»­i thÃ´ng bÃ¡o ting ting vá» Ä‘iá»‡n thoáº¡i khi video Ä‘Æ°á»£c duyá»‡t hoáº·c nháº¯c nhá»Ÿ khi sáº¯p háº¿t thÃ¡ng mÃ  chÆ°a Ä‘á»§ KPI (25 - 40 vid).',
      'Giai Ä‘oáº¡n 3 (Tuáº§n 7 - 10)',
      'Há»‡ thá»‘ng thÃ´ng bÃ¡o Ä‘áº©y tá»± Ä‘á»™ng'
    ],
    [
      6,
      'Web Admin: So sÃ¡nh Side-by-Side',
      'Giao diá»‡n Quáº£n trá»‹ mÃ¡y tÃ­nh cao cáº¥p: Má»Ÿ cÃ¹ng lÃºc 2 video song song Ä‘á»ƒ Quáº£n lÃ½ vá»«a xem vá»«a báº¥m dá»«ng/tua Ä‘á»“ng bá»™ Ä‘á»ƒ Ä‘á»‘i chiáº¿u ngay láº­p tá»©c.',
      'Giai Ä‘oáº¡n 4 (Tuáº§n 11 - 13)',
      'TrÃ¬nh Ä‘á»‘i chiáº¿u video song song trá»±c quan'
    ],
    [
      7,
      'Dashboard & BÃ¡o cÃ¡o nÃ¢ng cao',
      'Biá»ƒu Ä‘á»“ thá»‘ng kÃª hiá»‡u suáº¥t lÃ m viá»‡c cá»§a toÃ n bá»™ nhÃ¢n viÃªn theo ngÃ y/thÃ¡ng, xuáº¥t bÃ¡o cÃ¡o cháº¥m cÃ´ng & KPI chi tiáº¿t ra Excel.',
      'Giai Ä‘oáº¡n 4 (Tuáº§n 11 - 13)',
      'Báº£ng biá»ƒu Dashboard & BÃ¡o cÃ¡o Excel'
    ],
    [
      8,
      'Kiá»ƒm thá»­ Ä‘a thiáº¿t bá»‹ & BÃ n giao',
      'Kiá»ƒm thá»­ trÃªn nhiá»u dÃ²ng Ä‘iá»‡n thoáº¡i (iPhone, Samsung, Xiaomi...) vÃ  cÃ¡c trÃ¬nh duyá»‡t web khÃ¡c nhau. HÆ°á»›ng dáº«n sá»­ dá»¥ng & BÃ n giao.',
      'Giai Ä‘oáº¡n 5 (Tuáº§n 14 - 15)',
      'BÃ n giao toÃ n bá»™ há»‡ thá»‘ng chuáº©n chá»‰nh'
    ]
  ];

  g2Features.forEach((row, idx) => {
    const rowNum = g2HeaderRow + 1 + idx;
    ws3.getRow(rowNum).height = 36;
    row.forEach((val, cIdx) => {
      const colLetter = ['B', 'C', 'D', 'E', 'F'][cIdx];
      const cell = ws3.getCell(`${colLetter}${rowNum}`);
      cell.value = val;
      cell.font = (cIdx === 0 || cIdx === 1) ? fontBold : fontNormal;
      cell.alignment = { vertical: 'middle', horizontal: (cIdx === 0 || cIdx === 3) ? 'center' : 'left', wrapText: true };
      cell.border = borderThin;
      if (idx % 2 === 1) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.grayLight } };
      }
    });
  });

  // G2 Timeline & Cost Summary Box
  const g2SumStart = g2HeaderRow + g2Features.length + 2;
  ws3.mergeCells(`B${g2SumStart}:F${g2SumStart}`);
  ws3.getCell(`B${g2SumStart}`).value = 'Tá»”NG Káº¾T TIáº¾N Äá»˜ & CHI PHÃ DUY TRÃŒ HÃ€NG THÃNG (GÃ“I 2)';
  ws3.getCell(`B${g2SumStart}`).font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.secondaryDark } };
  ws3.getCell(`B${g2SumStart}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.secondaryLight } };
  ws3.getRow(g2SumStart).height = 24;

  const g2SummaryRows = [
    ['Tá»•ng thá»i gian triá»ƒn khai:', 'Khoáº£ng 3.5 thÃ¡ng (~14 â€“ 15 tuáº§n lÃ m viá»‡c)', 'Bao gá»“m xÃ¢y dá»±ng cáº£ Mobile App, Web Admin, thuáº­t toÃ¡n so sÃ¡nh vÃ  kiá»ƒm thá»­ Ä‘a ná»n táº£ng'],
    ['Chi phÃ­ duy trÃ¬ mÃ¡y chá»§ (VPS):', '~150.000 â€“ 200.000 VNÄ / thÃ¡ng', 'MÃ¡y chá»§ cáº¥u hÃ¬nh máº¡nh máº½ Ä‘á»ƒ xá»­ lÃ½ Ä‘á»“ há»a video mÆ°á»£t mÃ '],
    ['Chi phÃ­ lÆ°u trá»¯ video Ä‘Ã¡m mÃ¢y:', '~30.000 â€“ 50.000 VNÄ / thÃ¡ng', 'LÆ°u trá»¯ Ä‘Ã¡m mÃ¢y Cloudflare R2 an toÃ n, dung lÆ°á»£ng thoáº£i mÃ¡i cho nhiá»u nhÃ¢n viÃªn'],
    ['Tá»”NG CHI PHÃ Váº¬N HÃ€NH THá»°C Táº¾:', '~180.000 â€“ 250.000 VNÄ / thÃ¡ng', 'Ráº¥t tá»‘i Æ°u so vá»›i chi phÃ­ thuÃª nhÃ¢n sá»± kiá»ƒm duyá»‡t video thá»§ cÃ´ng má»—i thÃ¡ng']
  ];

  g2SummaryRows.forEach((item, idx) => {
    const rowNum = g2SumStart + 1 + idx;
    ws3.mergeCells(`D${rowNum}:F${rowNum}`);
    ws3.getCell(`B${rowNum}`).value = item[0];
    ws3.getCell(`C${rowNum}`).value = item[1];
    ws3.getCell(`D${rowNum}`).value = item[2];

    ws3.getCell(`B${rowNum}`).font = fontBold;
    ws3.getCell(`C${rowNum}`).font = (idx === g2SummaryRows.length - 1) ? { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.secondaryDark } } : fontNormal;
    ws3.getCell(`D${rowNum}`).font = fontItalic;

    ws3.getCell(`B${rowNum}`).border = borderThin;
    ws3.getCell(`C${rowNum}`).border = borderThin;
    ws3.getCell(`D${rowNum}`).border = borderThin;
    ws3.getRow(rowNum).height = 22;
  });

  // -------------------------------------------------------------
  // SHEET 4: ðŸ“ˆ PHÃ‚N TÃCH GIÃ THá»Š TRÆ¯á»œNG (Junior Fullstack)
  // -------------------------------------------------------------
  const ws4 = workbook.addWorksheet('ðŸ“ˆ PhÃ¢n TÃ­ch GiÃ¡ Thá»‹ TrÆ°á»ng', {
    views: [{ showGridLines: true }]
  });

  ws4.columns = [
    { width: 4 },   // A
    { width: 32 },  // B: Háº¡ng má»¥c cÃ´ng viá»‡c
    { width: 18 },  // C: Sá»‘ ngÃ y cÃ´ng Æ°á»›c tÃ­nh
    { width: 28 },  // D: ÄÆ¡n giÃ¡ thá»‹ trÆ°á»ng tham kháº£o
    { width: 30 }   // E: ThÃ nh tiá»n Æ°á»›c tÃ­nh
  ];

  // Header Title
  ws4.mergeCells('B2:E2');
  ws4.getCell('B2').value = 'Báº¢NG PHÃ‚N TÃCH Äá»ŠNH GIÃ Dá»° ÃN THEO Máº¶T Báº°NG THá»Š TRÆ¯á»œNG';
  ws4.getCell('B2').font = fontTitle;
  ws4.getRow(2).height = 28;

  ws4.mergeCells('B3:E3');
  ws4.getCell('B3').value = 'CÆ¡ sá»Ÿ Ä‘Ã¡nh giÃ¡: Má»©c lÆ°Æ¡ng & ÄÆ¡n giÃ¡ ngÃ y cÃ´ng thá»±c táº¿ cá»§a láº­p trÃ¬nh viÃªn Junior Fullstack (1-2 nÄƒm kinh nghiá»‡m) táº¡i Viá»‡t Nam.';
  ws4.getCell('B3').font = fontItalic;
  ws4.getRow(3).height = 20;

  // Market rate benchmark notes
  ws4.mergeCells('B5:E5');
  ws4.getCell('B5').value = '1. THÃ”NG Sá» THAM CHIáº¾U THá»Š TRÆ¯á»œNG VIá»†T NAM (JUNIOR FULLSTACK DEV):';
  ws4.getCell('B5').font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.primaryDark } };
  ws4.getCell('B5').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.primaryLight } };
  ws4.getRow(5).height = 24;

  const marketBenchmarks = [
    ['Má»©c lÆ°Æ¡ng cá»©ng Full-time hÃ ng thÃ¡ng:', '12.000.000 â€“ 16.000.000 VNÄ / thÃ¡ng', '(Theo bÃ¡o cÃ¡o tuyá»ƒn dá»¥ng IT TopCV / ITviec)'],
    ['ÄÆ¡n giÃ¡ lÃ m viá»‡c Freelance theo giá»/ngÃ y:', '120.000 â€“ 160.000 VNÄ / giá»', '(TÆ°Æ¡ng Ä‘Æ°Æ¡ng 1.000.000 â€“ 1.300.000 VNÄ / ngÃ y cÃ´ng 8 tiáº¿ng)'],
    ['ÄÆ¡n giÃ¡ trá»n gÃ³i theo thÃ¡ng cÃ´ng sá»©c (Man-Month):', '15.000.000 â€“ 20.000.000 VNÄ / thÃ¡ng', '(Bao gá»“m cáº£ quáº£n lÃ½ dá»± Ã¡n, thiáº¿t káº¿ vÃ  kiá»ƒm thá»­)']
  ];

  marketBenchmarks.forEach((bm, idx) => {
    const rowNum = 6 + idx;
    ws4.getCell(`B${rowNum}`).value = bm[0];
    ws4.getCell(`C${rowNum}`).value = bm[1];
    ws4.mergeCells(`D${rowNum}:E${rowNum}`);
    ws4.getCell(`D${rowNum}`).value = bm[2];

    ws4.getCell(`B${rowNum}`).font = fontBold;
    ws4.getCell(`C${rowNum}`).font = fontNormal;
    ws4.getCell(`D${rowNum}`).font = fontItalic;
    ws4.getRow(rowNum).height = 20;
  });

  // Table 1: Breakdown for Option 1
  const t1Start = 10;
  ws4.mergeCells(`B${t1Start}:E${t1Start}`);
  ws4.getCell(`B${t1Start}`).value = '2. Báº¢NG PHÃ‚N Bá»” CÃ”NG VIá»†C & Äá»ŠNH GIÃ GÃ“I 1 (WEB APP ÄA NÄ‚NG):';
  ws4.getCell(`B${t1Start}`).font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.white } };
  ws4.getCell(`B${t1Start}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.primaryDark } };
  ws4.getRow(t1Start).height = 24;

  const t1Headers = ['Háº NG Má»¤C CÃ”NG VIá»†C (GÃ“I 1)', 'NGÃ€Y CÃ”NG THá»°C Táº¾', 'ÄÆ N GIÃ THá»Š TRÆ¯á»œNG', 'THÃ€NH TIá»€N THAM KHáº¢O'];
  ws4.getRow(t1Start + 1).height = 24;
  ['B', 'C', 'D', 'E'].forEach((col, idx) => {
    const cell = ws4.getCell(`${col}${t1Start + 1}`);
    cell.value = t1Headers[idx];
    cell.font = fontColHeader;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.grayHeader } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = borderThin;
  });

  const t1Rows = [
    ['Thiáº¿t káº¿ giao diá»‡n Web App (Mobile + PC)', '4 ngÃ y cÃ´ng', '1.000.000 â€“ 1.200.000 Ä‘/ngÃ y', '4.000.000 â€“ 4.800.000 VNÄ'],
    ['XÃ¢y dá»±ng Há»‡ thá»‘ng Cháº¥m cÃ´ng GPS & PhÃ¢n quyá»n', '6 ngÃ y cÃ´ng', '1.000.000 â€“ 1.200.000 Ä‘/ngÃ y', '6.000.000 â€“ 7.200.000 VNÄ'],
    ['XÃ¢y dá»±ng Bá»™ lá»c So sÃ¡nh Video 90% & TÃ­nh KPI', '8 ngÃ y cÃ´ng', '1.100.000 â€“ 1.300.000 Ä‘/ngÃ y', '8.800.000 â€“ 10.400.000 VNÄ'],
    ['Trang Quáº£n trá»‹ Admin, Duyá»‡t video & Xuáº¥t Excel', '5 ngÃ y cÃ´ng', '1.000.000 â€“ 1.200.000 Ä‘/ngÃ y', '5.000.000 â€“ 6.000.000 VNÄ'],
    ['Kiá»ƒm thá»­ pháº§n má»m (Testing), Sá»­a lá»—i & BÃ n giao', '3 ngÃ y cÃ´ng', '800.000 â€“ 1.000.000 Ä‘/ngÃ y', '2.400.000 â€“ 3.000.000 VNÄ']
  ];

  t1Rows.forEach((r, idx) => {
    const rowNum = t1Start + 2 + idx;
    ws4.getRow(rowNum).height = 22;
    r.forEach((val, cIdx) => {
      const colLetter = ['B', 'C', 'D', 'E'][cIdx];
      const cell = ws4.getCell(`${colLetter}${rowNum}`);
      cell.value = val;
      cell.font = (cIdx === 0) ? fontNormal : fontNormal;
      cell.alignment = { vertical: 'middle', horizontal: (cIdx === 1 || cIdx === 2) ? 'center' : (cIdx === 3 ? 'right' : 'left') };
      cell.border = borderThin;
      if (idx % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.grayLight } };
    });
  });

  const t1TotalRow = t1Start + 2 + t1Rows.length;
  ws4.getRow(t1TotalRow).height = 26;
  ws4.getCell(`B${t1TotalRow}`).value = 'Tá»”NG Cá»˜NG GÃ“I 1 (THAM KHáº¢O THá»Š TRÆ¯á»œNG):';
  ws4.getCell(`C${t1TotalRow}`).value = '~26 ngÃ y cÃ´ng';
  ws4.getCell(`D${t1TotalRow}`).value = 'Lá»‹ch bÃ n giao: ~2 thÃ¡ng';
  ws4.getCell(`E${t1TotalRow}`).value = '26.200.000 â€“ 31.400.000 VNÄ';

  ['B', 'C', 'D', 'E'].forEach(col => {
    const cell = ws4.getCell(`${col}${t1TotalRow}`);
    cell.font = fontBold;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.primaryLight } };
    cell.border = borderHeader;
    if (col === 'E') {
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.primaryDark } };
      cell.alignment = { vertical: 'middle', horizontal: 'right' };
    } else if (col === 'C' || col === 'D') {
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    }
  });

  // Table 2: Breakdown for Option 2
  const t2Start = t1TotalRow + 2;
  ws4.mergeCells(`B${t2Start}:E${t2Start}`);
  ws4.getCell(`B${t2Start}`).value = '3. Báº¢NG PHÃ‚N Bá»” CÃ”NG VIá»†C & Äá»ŠNH GIÃ GÃ“I 2 (APP MOBILE + WEB CHUYÃŠN NGHIá»†P):';
  ws4.getCell(`B${t2Start}`).font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.white } };
  ws4.getCell(`B${t2Start}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.secondaryDark } };
  ws4.getRow(t2Start).height = 24;

  const t2Headers = ['Háº NG Má»¤C CÃ”NG VIá»†C (GÃ“I 2)', 'NGÃ€Y CÃ”NG THá»°C Táº¾', 'ÄÆ N GIÃ THá»Š TRÆ¯á»œNG', 'THÃ€NH TIá»€N THAM KHáº¢O'];
  ws4.getRow(t2Start + 1).height = 24;
  ['B', 'C', 'D', 'E'].forEach((col, idx) => {
    const cell = ws4.getCell(`${col}${t2Start + 1}`);
    cell.value = t2Headers[idx];
    cell.font = fontColHeader;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.grayHeader } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.border = borderThin;
  });

  const t2Rows = [
    ['Thiáº¿t káº¿ & Láº­p trÃ¬nh á»¨ng dá»¥ng Mobile App (Flutter)', '13 ngÃ y cÃ´ng', '1.000.000 â€“ 1.300.000 Ä‘/ngÃ y', '13.000.000 â€“ 16.900.000 VNÄ'],
    ['Há»‡ thá»‘ng Cháº¥m cÃ´ng GPS + Chá»¥p áº£nh Selfie chá»‘ng gian láº­n', '7 ngÃ y cÃ´ng', '1.000.000 â€“ 1.200.000 Ä‘/ngÃ y', '7.000.000 â€“ 8.400.000 VNÄ'],
    ['Bá»™ mÃ¡y So sÃ¡nh Video 90% (PhÃ¢n tÃ­ch HÃ¬nh áº£nh + Ã‚m thanh)', '11 ngÃ y cÃ´ng', '1.100.000 â€“ 1.400.000 Ä‘/ngÃ y', '12.100.000 â€“ 15.400.000 VNÄ'],
    ['TrÃ¬nh Ä‘á»‘i chiáº¿u 2 video Side-by-Side & Web Dashboard', '9 ngÃ y cÃ´ng', '1.000.000 â€“ 1.250.000 Ä‘/ngÃ y', '9.000.000 â€“ 11.250.000 VNÄ'],
    ['Kiá»ƒm thá»­ Ä‘a ná»n táº£ng (iOS, Android, Web) & BÃ n giao', '5 ngÃ y cÃ´ng', '800.000 â€“ 1.000.000 Ä‘/ngÃ y', '4.000.000 â€“ 5.000.000 VNÄ']
  ];

  t2Rows.forEach((r, idx) => {
    const rowNum = t2Start + 2 + idx;
    ws4.getRow(rowNum).height = 22;
    r.forEach((val, cIdx) => {
      const colLetter = ['B', 'C', 'D', 'E'][cIdx];
      const cell = ws4.getCell(`${colLetter}${rowNum}`);
      cell.value = val;
      cell.font = (cIdx === 0) ? fontNormal : fontNormal;
      cell.alignment = { vertical: 'middle', horizontal: (cIdx === 1 || cIdx === 2) ? 'center' : (cIdx === 3 ? 'right' : 'left') };
      cell.border = borderThin;
      if (idx % 2 === 1) cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.grayLight } };
    });
  });

  const t2TotalRow = t2Start + 2 + t2Rows.length;
  ws4.getRow(t2TotalRow).height = 26;
  ws4.getCell(`B${t2TotalRow}`).value = 'Tá»”NG Cá»˜NG GÃ“I 2 (THAM KHáº¢O THá»Š TRÆ¯á»œNG):';
  ws4.getCell(`C${t2TotalRow}`).value = '~45 ngÃ y cÃ´ng';
  ws4.getCell(`D${t2TotalRow}`).value = 'Lá»‹ch bÃ n giao: ~3.5 thÃ¡ng';
  ws4.getCell(`E${t2TotalRow}`).value = '45.100.000 â€“ 56.950.000 VNÄ';

  ['B', 'C', 'D', 'E'].forEach(col => {
    const cell = ws4.getCell(`${col}${t2TotalRow}`);
    cell.font = fontBold;
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.secondaryLight } };
    cell.border = borderHeader;
    if (col === 'E') {
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.secondaryDark } };
      cell.alignment = { vertical: 'middle', horizontal: 'right' };
    } else if (col === 'C' || col === 'D') {
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    }
  });

  // Payment Milestone Recommendation Box
  const pStart = t2TotalRow + 2;
  ws4.mergeCells(`B${pStart}:E${pStart}`);
  ws4.getCell(`B${pStart}`).value = '4. Gá»¢I Ã TIáº¾N Äá»˜ THANH TOÃN CHUáº¨N KHI LÃ€M VIá»†C Vá»šI KHÃCH HÃ€NG:';
  ws4.getCell(`B${pStart}`).font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.primaryDark } };
  ws4.getCell(`B${pStart}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.primaryLight } };
  ws4.getRow(pStart).height = 24;

  const paymentSteps = [
    ['Äá»£t 1 (30% - Khá»Ÿi Ä‘á»™ng dá»± Ã¡n):', 'Táº¡m á»©ng sau khi chá»‘t phÆ°Æ¡ng Ã¡n vÃ  hoÃ n thiá»‡n thiáº¿t káº¿ giao diá»‡n demo.'],
    ['Äá»£t 2 (40% - Nghiá»‡m thu giai Ä‘oáº¡n 1):', 'Thanh toÃ¡n khi hoÃ n thÃ nh chá»©c nÄƒng ÄÄƒng nháº­p, Cháº¥m cÃ´ng GPS vÃ  Táº£i video lÃªn server.'],
    ['Äá»£t 3 (30% - BÃ n giao & Nghiá»‡m thu):', 'Thanh toÃ¡n sau khi hoÃ n thÃ nh tÃ­nh nÄƒng So sÃ¡nh video 90%, kiá»ƒm thá»­ toÃ n diá»‡n vÃ  bÃ n giao hoÃ n táº¥t.']
  ];

  paymentSteps.forEach((ps, idx) => {
    const rowNum = pStart + 1 + idx;
    ws4.getCell(`B${rowNum}`).value = ps[0];
    ws4.mergeCells(`C${rowNum}:E${rowNum}`);
    ws4.getCell(`C${rowNum}`).value = ps[1];

    ws4.getCell(`B${rowNum}`).font = fontBold;
    ws4.getCell(`C${rowNum}`).font = fontNormal;
    ws4.getCell(`B${rowNum}`).border = borderThin;
    ws4.getCell(`C${rowNum}`).border = borderThin;
    ws4.getRow(rowNum).height = 22;
  });

  // Save Workbook to File
  const outputFilePath = path.join('d:', 'Work', 'PROJECTS', 'web', 'icy_web', 'Ke_Hoach_Va_Bao_Gia_App_Quan_Ly_Video_KPI.xlsx');
  await workbook.xlsx.writeFile(outputFilePath);
  console.log(`Successfully generated Excel file at: ${outputFilePath}`);
}

createQuotationWorkbook().catch(err => {
  console.error('Error generating Excel file:', err);
  process.exit(1);
});
