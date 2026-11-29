/* =========================================================================
     * === MODULE MOD_04_TAB1_KNOWLEDGE START ===
     * TASK 2.1 + 2.2: Master-Detail 28%/72%, Parser ===CONCEPT=== + bao toan
     * [ASSET_START]..[ASSET_END], 4 Tab con ung dung, Living Guide Merger,
     * Nut Giai Ngo AI, Dong Ho Lab 10 Phut, Ghi chu ca nhan, Gui sang MMO
     * ========================================================================= */
    var MOD_04_TAB1_KNOWLEDGE = (function () {
      var state = {
        allCards: [],
        filteredCards: [],
        selectedId: null,
        activeDetailTab: 'read',
        activeSubtab: 'p1',
        showRawSource: false,
        categoryFilter: 'ALL',
        sourceFilter: 'ALL',
        statusFilter: 'ALL',
        bookSourceFilter: 'ALL',
        onlyNewBatch: false,
        groupBySource: true,
        bookshelfMode: false,
        splitRatio: 40,
        viewMode: 'split', // 'split' | 'full_left' | 'full_right'
        searchQuery: '',
        page: 1,
        checkedIds: {},
        labTimerSec: 600,
        labTimerId: null
      };

      /* Tu dong nhan dien Nen Tang / Cong Cu can dung de ap dung the nay (hien truc quan o Phan 2) */
      function detectCardPlatforms(card) {
        var hay = [
          card.ConceptTitle, card.CoreSummary3Bullets, card.SopSteps,
          card.Pillar1_VibeCode, card.Pillar2_SingleAgent, card.Pillar3_VirtualOffice,
          card.Pillar4_PitfallAndLab, card.ExtractedAssetsJson, card.RawSourcePreview
        ].join(' ').toLowerCase();

        var catalog = [
          { re: /gemini|google ai studio|aistudio/i, name: 'Gemini Pro / AI Studio', where: 'Web trình duyệt (0đ — công cụ chính của bạn)' },
          { re: /notebooklm/i, name: 'Google NotebookLM', where: 'Web notebooklm.google.com (0đ)' },
          { re: /google apps script|code\.gs|google sheets|sheets/i, name: 'Google Apps Script & Sheets', where: 'script.google.com (Backend 0đ)' },
          { re: /indexeddb|single-file|html|javascript|pwa/i, name: 'HTML / JS / IndexedDB', where: 'Chạy trực tiếp trình duyệt (0 lag máy cũ)' },
          { re: /github\.com|github|git /i, name: 'GitHub / Git', where: 'Kho mã nguồn mở & Tab 3 Phòng Mổ Repo' },
          { re: /mcp|model context protocol/i, name: 'MCP (Model Context Protocol)', where: 'Kết nối công cụ cho AI Agent' },
          { re: /n8n|make\.com|zapier/i, name: 'n8n / Automation', where: 'Tự động hóa luồng việc (Cloud / Local)' },
          { re: /cloudflare|supabase|pocketbase/i, name: 'Cloudflare / Supabase / PocketBase', where: 'Triển khai & Scale-up 0đ (100–1.000 user)' },
          { re: /tampermonkey|userscript/i, name: 'Tampermonkey Extension', where: 'Tiện ích tự động hóa trình duyệt' },
          { re: /python|pip |venv|colab/i, name: 'Python / Google Colab', where: 'Chạy kịch bản cục bộ hoặc Cloud Colab 0đ' },
          { re: /claude code|claude\.md|anthropic/i, name: 'Claude Code (Có cách thay bằng Gemini Pro)', where: 'CLI / Web (hỗ trợ chuyển đổi sang Gemini Pro)' },
          { re: /docker|vps|kubernetes/i, name: 'Docker / VPS', where: 'Cần máy mạnh hoặc Cloud (cân nhắc bản nhẹ hơn)' }
        ];

        var found = [];
        for (var i = 0; i < catalog.length; i++) {
          if (catalog[i].re.test(hay)) {
            found.push({ name: catalog[i].name, where: catalog[i].where });
          }
        }
        if (found.length === 0) {
          found.push({ name: 'Gemini Pro (Trợ lý thực thi)', where: 'Dán lệnh trực tiếp tại gemini.google.com' });
          found.push({ name: 'VAM Studio (Hạ tầng 0đ)', where: 'Áp dụng trực tiếp vào Tab 4 / Tab 5 MMO' });
        }
        return found.slice(0, 6);
      }

      function extractGithubUrlsFromCard(card) {
        var text = String(card.RawSourcePreview || '') + '\n' + String(card.SourceUrl || '') + '\n' + String(card.ExtractedAssetsJson || '');
        var matches = text.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/gi) || [];
        var unique = [];
        for (var i = 0; i < matches.length; i++) {
          var u = matches[i].replace(/\.git$/i, '').replace(/[),.;]+$/, '');
          if (u.indexOf('http') !== 0) u = 'https://' + u;
          if (unique.indexOf(u) === -1) unique.push(u);
        }
        return unique;
      }

      /* Sinh Lenh Thuc Thi 1-Click toi uu rieng cho GEMINI PRO (kem phuong an thay the neu tai lieu dung Claude) */
      function buildGeminiProActionPrompt(card, platforms) {
        var platNames = (platforms || []).map(function (p) { return p.name; }).join(', ');
        var assets = getCardAssets(card);
        return [
          'Hãy đóng vai Senior Architect hướng dẫn từng bước cầm tay chỉ việc (A đến Z) cho người không biết code (Low-Tech / Vibe Coder) áp dụng thực tế kiến thức sau bằng duy nhất GEMINI PRO (gemini.google.com):',
          '',
          '=== TRI THỨC ĐẦU VÀO ===',
          '- Chủ đề: [' + (card.CategoryCode || 'CAT_01') + '] ' + (card.ConceptTitle || ''),
          '- Nguồn tài liệu: ' + (card.SourceTitle || 'Kho tri thức VAM Studio'),
          '- Công cụ / Nền tảng liên quan: ' + platNames,
          '- Tóm tắt cốt lõi:\n' + (card.CoreSummary3Bullets || ''),
          card.SopSteps ? ('- Quy trình SOP:\n' + card.SopSteps) : '',
          assets.length > 0 ? ('- Code / Prompt gốc kèm theo:\n[ASSET_START]\n' + assets[0].substring(0, 1500) + '\n[ASSET_END]') : '',
          '',
          '=== BỐI CẢNH CỦA TÔI ===',
          '- Tôi dùng laptop cấu hình vừa/cũ, ưu tiên giải pháp 0 đồng (Single-file HTML/JS + IndexedDB + Google Apps Script/Sheets), hiện chỉ dùng duy nhất Gemini Pro.',
          '- Mục tiêu ứng dụng: Nâng cấp hệ thống VAM_STUDIO hoặc làm sản phẩm MMO thực chiến (ưu tiên #1: App dạy Tiếng Anh EMI/CLIL cho giáo viên Toán/Lý/Hóa/Sinh/Tin).',
          '',
          '=== YÊU CẦU TRẢ LỜI (TIẾNG VIỆT THUẦN SẠCH, DỄ LÀM NGAY) ===',
          '1. Cần cài thêm phần mềm/nền tảng nào không? Nếu tài liệu gốc nhắc tới Claude Code hay công cụ trả phí -> hãy chỉ rõ cách làm THAY THẾ hiệu quả tương đương 100% bằng Gemini Pro.',
          '2. Hướng dẫn cầm tay chỉ việc từng bước (Bước 1, Bước 2, Bước 3 — bấm vào đâu, dán vào đâu, thấy gì là thành công).',
          '3. Đánh giá cụ thể: Kiến thức này giúp ích được gì ngay hôm nay cho App/dự án hiện tại của tôi?',
          '4. Xuất luôn sản phẩm đầu tiên chạy thử được trong 10 phút!'
        ].filter(Boolean).join('\n');
      }

      /* Dieu khien Split-View Ngang + Thanh Truot + Full-Screen 1-Click */
      function applySplitLayout(mode, ratio) {
        var shell = document.getElementById('tab1SplitShell');
        var leftPane = document.getElementById('tab1PaneKnowledge');
        var rightPane = document.getElementById('tab1DetailContainer');
        var slider = document.getElementById('tab1SplitSlider');
        var lbl = document.getElementById('tab1SplitRatioLbl');
        var sliderWrap = document.getElementById('tab1SplitSliderWrap');
        if (!shell || !leftPane || !rightPane) return;

        if (mode) state.viewMode = mode;
        if (ratio !== undefined && ratio !== null && !isNaN(Number(ratio))) {
          state.splitRatio = Math.max(25, Math.min(75, Math.round(Number(ratio))));
        }

        shell.classList.remove('mode-full-left', 'mode-full-right');
        if (state.viewMode === 'full_left') shell.classList.add('mode-full-left');
        else if (state.viewMode === 'full_right') shell.classList.add('mode-full-right');

        leftPane.style.flex = '0 0 ' + state.splitRatio + '%';
        rightPane.style.flex = '1 1 ' + (100 - state.splitRatio) + '%';

        if (slider) slider.value = String(state.splitRatio);
        if (lbl) lbl.textContent = state.splitRatio + '% / ' + (100 - state.splitRatio) + '%';
        if (sliderWrap) sliderWrap.style.display = state.viewMode === 'split' ? 'flex' : 'none';

        var bL = document.getElementById('btnTab1ModeFullLeft');
        var bS = document.getElementById('btnTab1ModeSplit');
        var bR = document.getElementById('btnTab1ModeFullRight');
        if (bL) bL.className = state.viewMode === 'full_left' ? 'btn btn-primary' : 'btn';
        if (bS) bS.className = state.viewMode === 'split' ? 'btn btn-primary' : 'btn';
        if (bR) bR.className = state.viewMode === 'full_right' ? 'btn btn-primary' : 'btn';

        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB1_SPLIT_RATIO, String(state.splitRatio));
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.TAB1_VIEW_MODE, state.viewMode);
      }

      /* Ve dai 9 Dai Chu De kem so the & huy hieu +N NEW cho dot nap moi nhat */
      function renderCategoryChips(latestBatchId) {
        var box = document.getElementById('tab1CategoryChips');
        if (!box) return;

        var totalNew = 0;
        var catCounts = {};
        var catNewCounts = {};
        for (var i = 0; i < state.allCards.length; i++) {
          var c = state.allCards[i];
          var code = c.CategoryCode || 'CAT_09';
          catCounts[code] = (catCounts[code] || 0) + 1;
          if (latestBatchId && c.BatchId === latestBatchId) {
            totalNew++;
            catNewCounts[code] = (catNewCounts[code] || 0) + 1;
          }
        }

        var elNewCnt = document.getElementById('tab1NewOnlyCount');
        if (elNewCnt) elNewCnt.textContent = String(totalNew);

        var html = '<button type="button" class="cat-chip-btn ' + (state.categoryFilter === 'ALL' ? 'active' : '') + '" data-chip-cat="ALL">' +
          'Tất cả (' + state.allCards.length + ')' +
          (totalNew > 0 ? ' <span class="cat-chip-new">+' + totalNew + ' NEW</span>' : '') +
          '</button>';

        for (var j = 0; j < MOD_00_CONFIG.CATEGORIES.length; j++) {
          var cat = MOD_00_CONFIG.CATEGORIES[j];
          var cnt = catCounts[cat.code] || 0;
          var nCnt = catNewCounts[cat.code] || 0;
          var shortName = cat.name.replace(cat.code + ': ', '').split('&')[0].trim().substring(0, 18);
          html += '<button type="button" class="cat-chip-btn ' + (state.categoryFilter === cat.code ? 'active' : '') + '" ' +
            'data-chip-cat="' + MOD_01_CORE_UTILS.escapeHtmlSafe(cat.code) + '" ' +
            'title="' + MOD_01_CORE_UTILS.escapeHtmlSafe(cat.name) + '">' +
            MOD_01_CORE_UTILS.escapeHtmlSafe(cat.code.replace('CAT_0', 'C')) + ': ' + MOD_01_CORE_UTILS.escapeHtmlSafe(shortName) +
            ' (' + cnt + ')' +
            (nCnt > 0 ? ' <span class="cat-chip-new">+' + nCnt + '</span>' : '') +
            '</button>';
        }
        box.innerHTML = html;

        var btns = box.querySelectorAll('[data-chip-cat]');
        for (var b = 0; b < btns.length; b++) {
          btns[b].onclick = function () {
            var chosen = this.getAttribute('data-chip-cat');
            state.categoryFilter = chosen;
            state.page = 1;
            var sel = document.getElementById('tab1CatFilter');
            if (sel) sel.value = chosen;
            render();
          };
        }
      }

      function initFilters() {
        var selCat = document.getElementById('tab1CatFilter');
        if (selCat) {
          var html = '<option value="ALL">Tất cả 9 Đại Chủ Đề</option>';
          for (var i = 0; i < MOD_00_CONFIG.CATEGORIES.length; i++) {
            var c = MOD_00_CONFIG.CATEGORIES[i];
            html += '<option value="' + MOD_01_CORE_UTILS.escapeHtmlSafe(c.code) + '">' + MOD_01_CORE_UTILS.escapeHtmlSafe(c.name) + '</option>';
          }
          selCat.innerHTML = html;
          selCat.onchange = function () { state.categoryFilter = selCat.value; state.page = 1; render(); };
        }
        var selSrc = document.getElementById('tab1SourceFilter');
        if (selSrc) {
          selSrc.onchange = function () { state.sourceFilter = selSrc.value; state.page = 1; render(); };
        }
        var selSt = document.getElementById('tab1StatusFilter');
        if (selSt) {
          selSt.onchange = function () { state.statusFilter = selSt.value; state.page = 1; render(); };
        }
      }

      /* LUAT #001: Trich xuat nguyen ven 100% moi khoi ben trong [ASSET_START]...[ASSET_END] */
      function extractAssetsPreserved(rawText) {
        var text = String(rawText || '');
        var matches = [];
        var regex = /\[ASSET_START\]([\s\S]*?)\[ASSET_END\]/g;
        var m;
        while ((m = regex.exec(text)) !== null) {
          matches.push(m[1].replace(/^\r?\n/, '').replace(/\r?\n$/, ''));
        }
        return matches;
      }

      /* LUAT #004 + #001: Parser ===CONCEPT=== tach the theo khai niem tron ven, KHONG pha dinh dang ASSET */
      function parseConceptBlocks(rawText, defaultSourceType, defaultSourceTitle) {
        var text = String(rawText || '').trim();
        if (!text) return [];

        var chunks = [];
        if (text.indexOf('===CONCEPT===') !== -1) {
          var parts = text.split(/===CONCEPT===/);
          for (var i = 0; i < parts.length; i++) {
            var p = parts[i].trim();
            if (p) chunks.push(p);
          }
        } else {
          chunks.push(text);
        }

        function grabSection(block, fieldNames) {
          var lines = block.split(/\r?\n/);
          var collecting = false;
          var collected = [];
          var headerRe = /^([A-Z0-9_]+)\s*:\s*(.*)$/;
          var knownHeaders = {
            TITLE: 1, CATEGORY: 1, SOURCE_TYPE: 1, SOURCE_TITLE: 1, SOURCE_URL: 1,
            SUMMARY: 1, FLOW_ASCII: 1, SOP: 1,
            PILLAR1_VIBE_CODE: 1, PILLAR2_SINGLE_AGENT: 1,
            PILLAR3_VIRTUAL_OFFICE: 1, PILLAR4_PITFALL_LAB: 1
          };
          var inAsset = false;

          for (var li = 0; li < lines.length; li++) {
            var line = lines[li];
            if (line.indexOf('[ASSET_START]') !== -1) inAsset = true;
            if (inAsset) {
              if (line.indexOf('[ASSET_END]') !== -1) inAsset = false;
              continue; // Mien tru tuyet doi noi dung ben trong [ASSET_START]..[ASSET_END]
            }
            var m = line.match(headerRe);
            if (m && knownHeaders[m[1]]) {
              if (fieldNames.indexOf(m[1]) !== -1) {
                collecting = true;
                if (m[2] && m[2].trim()) collected.push(m[2].trim());
              } else {
                collecting = false;
              }
            } else if (collecting) {
              collected.push(line);
            }
          }
          return collected.join('\n').trim();
        }

        var cards = [];
        var validCats = MOD_00_CONFIG.CATEGORIES.map(function (c) { return c.code; });

        for (var c = 0; c < chunks.length; c++) {
          var blk = chunks[c];
          var assets = extractAssetsPreserved(blk);
          var title = grabSection(blk, ['TITLE']);
          if (!title) {
            var firstLine = blk.split(/\r?\n/)[0].replace(/\[ASSET_START\][\s\S]*/, '').trim();
            title = firstLine.substring(0, 95) || ('Khái niệm #' + (c + 1));
          }
          var cat = grabSection(blk, ['CATEGORY']).toUpperCase();
          if (validCats.indexOf(cat) === -1) cat = 'CAT_01';

          var summary = grabSection(blk, ['SUMMARY']);
          if (!summary) {
            var plainNoAsset = blk.replace(/\[ASSET_START\][\s\S]*?\[ASSET_END\]/g, '').trim();
            summary = plainNoAsset.substring(0, 320);
          }

          var card = {
            CardUUID: MOD_01_CORE_UTILS.generateUUID(),
            CategoryCode: cat,
            SourceType: grabSection(blk, ['SOURCE_TYPE']) || defaultSourceType || 'PDF_NLM',
            SourceTitle: grabSection(blk, ['SOURCE_TITLE']) || defaultSourceTitle || 'Import ===CONCEPT===',
            SourceUrl: grabSection(blk, ['SOURCE_URL']) || '',
            ConceptTitle: title,
            CoreSummary3Bullets: summary,
            FlowAscii: grabSection(blk, ['FLOW_ASCII']),
            SopSteps: grabSection(blk, ['SOP']),
            ExtractedAssetsJson: JSON.stringify(assets),
            Pillar1_VibeCode: grabSection(blk, ['PILLAR1_VIBE_CODE']),
            Pillar2_SingleAgent: grabSection(blk, ['PILLAR2_SINGLE_AGENT']),
            Pillar3_VirtualOffice: grabSection(blk, ['PILLAR3_VIRTUAL_OFFICE']),
            Pillar4_PitfallAndLab: grabSection(blk, ['PILLAR4_PITFALL_LAB']),
            PracticeStatus: 'NEW',
            UserNote: '',
            QualityScore: '',
            RawSourcePreview: blk
          };
          cards.push(card);
        }
        return cards;
      }

      function getCardAssets(card) {
        var list = [];
        if (card.ExtractedAssetsJson) {
          try {
            var parsed = JSON.parse(card.ExtractedAssetsJson);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
          } catch (e) { /* fallback */ }
        }
        return extractAssetsPreserved(card.RawSourcePreview || '');
      }

      function reload() {
        return MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false).then(function (cards) {
          cards.sort(function (a, b) {
            return String(b.UpdatedAt || '').localeCompare(String(a.UpdatedAt || ''));
          });
          state.allCards = cards;
          render();
        }).catch(function (err) {
          MOD_01_CORE_UTILS.FlightRecorder.record('ERROR', 'TAB1_RELOAD', err);
        });
      }

      function setSearch(q) {
        state.searchQuery = String(q || '').trim().toLowerCase();
        state.page = 1;
        render();
      }

      function formatClock(sec) {
        var m = Math.floor(sec / 60);
        var s = sec % 60;
        return (m < 10 ? '0' + m : String(m)) + ':' + (s < 10 ? '0' + s : String(s));
      }

      function stopLabTimer() {
        if (state.labTimerId) {
          clearInterval(state.labTimerId);
          state.labTimerId = null;
        }
      }

      function updateMergeBar() {
        var bar = document.getElementById('tab1MergeBar');
        var cntEl = document.getElementById('tab1MergeCount');
        var keys = Object.keys(state.checkedIds).filter(function (k) { return state.checkedIds[k]; });
        if (bar && cntEl) {
          bar.style.display = keys.length >= 2 ? 'flex' : 'none';
          cntEl.textContent = String(keys.length);
        }
      }

      /* V1.1 UX1: Trinh Nap Tai Lieu 3 Che Do Truc Quan (PDF 21 trang | File .txt/.md | Dan Van Ban) */
      function openConceptImportModal(initialMode) {
        var activeMode = initialMode || 'pdf';
        var sampleText = [
          '===CONCEPT===',
          'TITLE: Thiết Kế Kiến Trúc 3 Tầng Cho Web App Không Lag',
          'CATEGORY: CAT_01',
          'SOURCE_TYPE: PDF_NLM',
          'SOURCE_TITLE: Cẩm nang Vibe Code thực chiến',
          'SUMMARY:',
          '- Tách bạch hoàn toàn Giao diện (UI), Nghiệp vụ (6 Tab Modules) và Lưu trữ (Adapter).',
          '- Giao tiếp chéo qua EventBus giúp tháo 1 Tab mà 5 Tab còn lại không bao giờ sập.',
          '- Lưu dữ liệu lớn 100% trong IndexedDB để chạy siêu mượt trên laptop cũ.',
          'FLOW_ASCII:',
          '[UI Topbar & 6 Tabs] ---> [EventBus] ---> [Tab Modules]',
          '                                              |',
          '                                   +----------+----------+',
          '                                   v                     v',
          '                         [IndexedDB + Sheets]     [AI Key Pool 60s]',
          'SOP:',
          '1. Khai báo Config & Feature Flags tại MOD_00_CONFIG.',
          '2. Đóng gói lưu trữ tại MOD_02_STORAGE_ADAPTER (không gọi thẳng DB từ UI).',
          '3. Đặt mốc comment === MODULE START === / END để GPS Map tự định vị.',
          'PILLAR1_VIBE_CODE: Luôn viết từng Module nhỏ dưới 300 dòng, test Smoke Test xong mới ghép tiếp.',
          'PILLAR2_SINGLE_AGENT: Giao AI đọc đúng ranh giới 1 Module thay vì đọc cả file khổng lồ giúp tiết kiệm 70% token.',
          'PILLAR3_VIRTUAL_OFFICE: Agent Kiến trúc sư chỉ duyệt Schema; Agent Coder chỉ viết bên trong 1 Module được cấp phép.',
          'PILLAR4_PITFALL_LAB: Bẫy thường gặp là để Tab A gọi thẳng biến nội bộ của Tab B. Lab 10 phút: Thử tắt 1 cờ Feature Flag và kiểm tra 5 Tab kia vẫn chạy mượt.',
          '[ASSET_START]',
          '# SYSTEM RULE: 3-LAYER ARCHITECTURE',
          '* Never call Tab B directly from Tab A -> emit EventBus event.',
          '* Always preserve exact indentation inside [ASSET_START]...[ASSET_END].',
          'const eventPayload = { type: "SEND_TO_MMO", cardId: "UUID" };',
          '[ASSET_END]'
        ].join('\n');

        var loadedFileText = '';
        var loadedFileName = '';

        var bodyHtml =
          '<div class="subtab-bar" style="margin-top:0;margin-bottom:12px;">' +
            '<button type="button" class="subtab-btn ' + (activeMode === 'pdf' ? 'active' : '') + '" id="wizTabPdf">1. Nạp File PDF (Ebook Dày)</button>' +
            '<button type="button" class="subtab-btn ' + (activeMode === 'file' ? 'active' : '') + '" id="wizTabFile">2. Nạp File .TXT / .MD</button>' +
            '<button type="button" class="subtab-btn ' + (activeMode === 'paste' ? 'active' : '') + '" id="wizTabPaste">3. Dán Bài Viết / ===CONCEPT===</button>' +
          '</div>' +

          /* MODE 1: PDF FULL-AUTO WIZARD (1-CLICK CHAY TU DONG 100%) */
          '<div id="wizPanePdf" style="display:' + (activeMode === 'pdf' ? 'block' : 'none') + ';">' +
            '<div class="wizard-step-box" style="border-color:#93c5fd;background:#eff6ff;">' +
              '<div class="wizard-step-title"><span class="ux-step-num">A</span> CÁCH 1 (KHUYÊN DÙNG — 100% TỰ ĐỘNG KHÔNG CẦN MỞ TAB NGOÀI)</div>' +
              '<p class="muted" style="margin:0 0 8px 0;">Chọn file PDF -> bấm <strong>1 nút duy nhất</strong> -> đóng popup -> App tự cắt 21 trang, tự dùng dàn Key <strong>AQ. / AIza</strong> đọc PDF trực tiếp, lưu 0B và tự đổ thẻ <strong>NEW</strong> về Tab 1!</p>' +
              '<div class="field-row"><input id="wizPdfFile" type="file" accept="application/pdf,.pdf" class="text-input"></div>' +
              '<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px;">' +
                '<label style="font-size:12px;">Số trang/Part: <input id="wizPdfChunk" type="number" min="1" max="100" value="21" style="width:62px;padding:4px;border:1px solid #cbd5e1;border-radius:4px;"></label>' +
                '<label style="font-size:12px;"><input type="checkbox" id="wizPdfAuto0A" checked> Lưu dự phòng Part vào Drive <strong>0A_PDF_QUEUE</strong></label>' +
              '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="btn btn-primary" id="btnWizPdfFullAutoApp">1-CLICK FULL AUTO: Cắt PDF &amp; Tự Xử Lý Về Tab 1</button>' +
                '<button type="button" class="btn btn-green" id="btnWizRunExisting0A">Chạy Auto Ngay Các Part Đang Chờ Trong 0A</button>' +
              '</div>' +
              '<div id="wizPdfStatus" class="muted" style="margin-top:6px;">Nếu bạn đã cắt sẵn 11 Part trong 0A trước đó, chỉ cần bấm nút xanh lá "Chạy Auto Ngay Các Part Đang Chờ Trong 0A"!</div>' +
            '</div>' +

            '<div class="wizard-step-box" style="margin-bottom:0;">' +
              '<div class="wizard-step-title"><span class="ux-step-num">B</span> CÁCH 2 (DÙNG NOTEBOOKLM FULL-AUTO v2.0 + TỰ KÉO 0B VỀ APP)</div>' +
              '<p class="muted" style="margin:0 0 8px 0;">Cài <strong>Tampermonkey_NLM_IT_V1.user.js (v2.0.0)</strong> -> bấm nút bên dưới: App tự mở NotebookLM chế độ Auto-Pilot (tự tạo sổ mới, tự upload PDF, tự bơm &amp; gửi Prompt, tự lưu 0B) đồng thời App tự bật Thanh Tiến Độ kéo kết quả về Tab 1 mỗi 8 giây!</p>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="btn" id="btnWizPdfSplitOnly">Chỉ Cắt &amp; Đẩy Lên 0A</button>' +
                '<button type="button" class="btn btn-primary" id="btnWizOpenNlmAuto">Mở NotebookLM Full-Auto &amp; Bật Theo Dõi 0B</button>' +
                '<button type="button" class="btn" id="btnWizCopyNlmPrompt">Copy Prompt NLM</button>' +
                '<button type="button" class="btn btn-green" id="btnWizPull0B">Kéo Ngay 0B Về Tab 1</button>' +
              '</div>' +
              '<div id="wizPull0BStatus" class="muted" style="margin-top:6px;">Sẵn sàng kết nối NotebookLM Full-Auto v2.0.</div>' +
            '</div>' +
          '</div>' +

          /* MODE 2: LOCAL .TXT / .MD FILE UPLOAD */
          '<div id="wizPaneFile" style="display:' + (activeMode === 'file' ? 'block' : 'none') + ';">' +
            '<p class="muted" style="margin-top:0;">Chọn 1 hoặc nhiều file <strong>.txt</strong> / <strong>.md</strong> có sẵn trên máy (ghi chú, tài liệu Markdown, hoặc kết quả bạn tự copy từ NotebookLM/Gemini).</p>' +
            '<div class="field-row"><input id="wizTextFiles" type="file" multiple accept=".txt,.md,text/plain,text/markdown" class="text-input"></div>' +
            '<div id="wizTextFileInfo" class="muted" style="margin-bottom:8px;">Chưa chọn file nào.</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-primary" id="btnWizFileSaveDirect">Tách &amp; Lưu Ngay (0 Đồng)</button>' +
              '<button type="button" class="btn btn-green" id="btnWizFileAiFormat">Nhờ AI Chuẩn Hóa Thành 4 Khối &amp; Lưu</button>' +
            '</div>' +
          '</div>' +

          /* MODE 3: PASTE TEXT / CONCEPT */
          '<div id="wizPanePaste" style="display:' + (activeMode === 'paste' ? 'block' : 'none') + ';">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px;">' +
              '<span class="muted">Dán bài viết bất kỳ (bấm AI Chuẩn Hóa) hoặc dán khối <strong>===CONCEPT===</strong> chuẩn.</span>' +
              '<button type="button" class="btn" id="btnWizLoadSample" style="padding:3px 8px;font-size:11px;">Điền Thẻ Mẫu Để Thử</button>' +
            '</div>' +
            '<div class="field-row">' +
              '<textarea id="impConceptArea" class="text-area" style="min-height:210px;font-family:var(--font-mono);font-size:12px;" placeholder="Dán bài viết, ghi chú kỹ thuật, hoặc nội dung ===CONCEPT=== vào đây..."></textarea>' +
            '</div>' +
            '<div id="impConceptStatus" class="muted" style="margin-bottom:8px;">Bảo toàn 100% Code/Prompt trong [ASSET_START]...[ASSET_END].</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-green" id="btnWizPasteAi">AI Format (Nhờ AI Chuẩn Hóa)</button>' +
              '<button type="button" class="btn btn-primary" id="btnWizPasteSave">Parse &amp; Save Cards (Tách &amp; Lưu Kho)</button>' +
            '</div>' +
          '</div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Nạp PDF & Tài Liệu Vào Kho Học Tập (Tab 1)',
          bodyHtml: bodyHtml,
          buttons: [
            { label: 'Đóng (Esc)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });

        setTimeout(function () {
          function setWizTab(m) {
            document.getElementById('wizTabPdf').classList.toggle('active', m === 'pdf');
            document.getElementById('wizTabFile').classList.toggle('active', m === 'file');
            document.getElementById('wizTabPaste').classList.toggle('active', m === 'paste');
            document.getElementById('wizPanePdf').style.display = m === 'pdf' ? 'block' : 'none';
            document.getElementById('wizPaneFile').style.display = m === 'file' ? 'block' : 'none';
            document.getElementById('wizPanePaste').style.display = m === 'paste' ? 'block' : 'none';
          }
          document.getElementById('wizTabPdf').onclick = function () { setWizTab('pdf'); };
          document.getElementById('wizTabFile').onclick = function () { setWizTab('file'); };
          document.getElementById('wizTabPaste').onclick = function () { setWizTab('paste'); };

          // Mode 1: Full-Auto App AI Engine & Full-Auto NotebookLM v2.0
          document.getElementById('btnWizPdfFullAutoApp').onclick = function () {
            var fInp = document.getElementById('wizPdfFile');
            var file = fInp && fInp.files && fInp.files[0];
            var chunk = Number(document.getElementById('wizPdfChunk').value || 21);
            var auto0A = document.getElementById('wizPdfAuto0A').checked;
            if (!file) return MOD_01_CORE_UTILS.AppToast.show('Vui lòng chọn 1 file PDF trước (hoặc bấm nút xanh lá chạy ngay Part đã có trong 0A)!', 'warn');
            MOD_01_CORE_UTILS.AppModal.close();
            MOD_10_TECH_DRAWER_PDF.runFullAutoPdfFromFile(file, chunk, auto0A);
          };

          document.getElementById('btnWizRunExisting0A').onclick = function () {
            MOD_01_CORE_UTILS.AppModal.close();
            MOD_10_TECH_DRAWER_PDF.runDirectGeminiAutoQueue();
          };

          document.getElementById('btnWizPdfSplitOnly').onclick = function () {
            var btn = this;
            var fInp = document.getElementById('wizPdfFile');
            var file = fInp && fInp.files && fInp.files[0];
            var chunk = Number(document.getElementById('wizPdfChunk').value || 21);
            var auto0A = document.getElementById('wizPdfAuto0A').checked;
            var stEl = document.getElementById('wizPdfStatus');
            if (!file) return MOD_01_CORE_UTILS.AppToast.show('Vui lòng chọn 1 file PDF trước!', 'warn');
            btn.disabled = true;
            MOD_10_TECH_DRAWER_PDF.splitPdfFileDirect(file, chunk, auto0A, function (msg) {
              stEl.textContent = msg;
            }).then(function () { btn.disabled = false; }).catch(function () { btn.disabled = false; });
          };

          document.getElementById('btnWizOpenNlmAuto').onclick = function () {
            window.open('https://notebooklm.google.com/#vam_auto=1', '_blank', 'noopener');
            MOD_01_CORE_UTILS.AppModal.close();
            MOD_10_TECH_DRAWER_PDF.startNotebookLmAutoWatcher();
          };

          document.getElementById('btnWizCopyNlmPrompt').onclick = function () {
            MOD_01_CORE_UTILS.copyPlainText(MOD_10_TECH_DRAWER_PDF.getSuperPrompt(), 'Đã sao chép Super Prompt ===CONCEPT=== cho NotebookLM!');
          };

          document.getElementById('btnWizPull0B').onclick = function () {
            var btn = this;
            var stEl = document.getElementById('wizPull0BStatus');
            btn.disabled = true;
            MOD_10_TECH_DRAWER_PDF.importAll0BTextsToTab1(function (msg) {
              stEl.textContent = msg;
            }).then(function (cnt) {
              btn.disabled = false;
              if (cnt > 0) MOD_01_CORE_UTILS.AppModal.close();
            }).catch(function () { btn.disabled = false; });
          };

          // Mode 2: Local .txt / .md files
          var txtInp = document.getElementById('wizTextFiles');
          var txtInfo = document.getElementById('wizTextFileInfo');
          txtInp.onchange = function () {
            var files = txtInp.files;
            if (!files || files.length === 0) return;
            loadedFileText = '';
            loadedFileName = files.length === 1 ? files[0].name : (files.length + ' files (' + files[0].name + '...)');
            var parts = [];
            var rem = files.length;
            for (var i = 0; i < files.length; i++) {
              (function (fo) {
                var rd = new FileReader();
                rd.onload = function () {
                  parts.push(String(rd.result || ''));
                  rem--;
                  if (rem === 0) {
                    loadedFileText = parts.join('\n\n===CONCEPT===\n');
                    txtInfo.textContent = 'Đã đọc ' + loadedFileName + ' (' + loadedFileText.length + ' ký tự). Chọn 1 trong 2 nút bên dưới để lưu.';
                  }
                };
                rd.readAsText(fo);
              })(files[i]);
            }
          };

          document.getElementById('btnWizFileSaveDirect').onclick = function () {
            if (!loadedFileText.trim()) return MOD_01_CORE_UTILS.AppToast.show('Vui lòng chọn ít nhất 1 file .txt hoặc .md trước.', 'warn');
            var parsed = stampCardsWithBatch(parseConceptBlocks(loadedFileText, 'PDF_NLM', loadedFileName || 'Local File'));
            MOD_02_STORAGE_ADAPTER.bulkPut('knowledge_cards', parsed).then(function (n) {
              MOD_01_CORE_UTILS.AppModal.close();
              MOD_01_CORE_UTILS.AppToast.show('Đã nạp thành công ' + n + ' thẻ từ ' + loadedFileName + '!', 'ok');
              state.selectedId = parsed[0].CardUUID;
              reload();
              MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
            });
          };

          document.getElementById('btnWizFileAiFormat').onclick = function () {
            if (!loadedFileText.trim()) return MOD_01_CORE_UTILS.AppToast.show('Vui lòng chọn file .txt hoặc .md trước.', 'warn');
            var btn = this;
            btn.disabled = true;
            txtInfo.textContent = 'Đang nhờ AI (tầng FAST) chuẩn hóa file thành thẻ ===CONCEPT=== 4 khối...';
            MOD_03_AI_ADAPTER.callAI({
              tier: 'FAST',
              maxTokens: 2500,
              prompt: 'Hãy chuyển tài liệu kỹ thuật sau thành 1 hoặc nhiều thẻ chuẩn định dạng ===CONCEPT=== tiếng Việt có dấu đầy đủ với đúng các nhãn: TITLE:, CATEGORY: (chọn CAT_01..CAT_09), SUMMARY: (3 gạch đầu dòng), FLOW_ASCII: (sơ đồ 4-6 dòng), SOP: (các bước đánh số), PILLAR1_VIBE_CODE:, PILLAR2_SINGLE_AGENT:, PILLAR3_VIRTUAL_OFFICE:, PILLAR4_PITFALL_LAB:, và giữ nguyên mọi đoạn code/prompt mẫu bên trong [ASSET_START]...[ASSET_END].\n\nTÀI LIỆU:\n' + loadedFileText.substring(0, 12000)
            }).then(function (res) {
              var parsed = stampCardsWithBatch(parseConceptBlocks(res.text, 'PDF_NLM', loadedFileName || 'AI File'));
              return MOD_02_STORAGE_ADAPTER.bulkPut('knowledge_cards', parsed).then(function (n) {
                btn.disabled = false;
                MOD_01_CORE_UTILS.AppModal.close();
                MOD_01_CORE_UTILS.AppToast.show('AI đã chuẩn hóa & lưu ' + n + ' thẻ hoàn chỉnh!', 'ok');
                state.selectedId = parsed[0].CardUUID;
                reload();
                MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
              });
            }).catch(function (err) {
              btn.disabled = false;
              txtInfo.textContent = 'Lỗi AI: ' + err.message;
              MOD_01_CORE_UTILS.AppToast.show('Lỗi AI: ' + err.message, 'err');
            });
          };

          // Mode 3: Paste text / ===CONCEPT===
          document.getElementById('btnWizLoadSample').onclick = function () {
            document.getElementById('impConceptArea').value = sampleText;
            MOD_01_CORE_UTILS.AppToast.show('Đã điền thẻ mẫu chuẩn ===CONCEPT===!', 'ok');
          };

          document.getElementById('btnWizPasteAi').onclick = function () {
            var ta = document.getElementById('impConceptArea');
            var stEl = document.getElementById('impConceptStatus');
            var raw = (ta.value || '').trim();
            if (!raw) return MOD_01_CORE_UTILS.AppToast.show('Vui lòng dán nội dung trước.', 'warn');
            stEl.textContent = 'Đang gọi AI (tầng FAST) chuẩn hóa thành định dạng ===CONCEPT===...';
            MOD_03_AI_ADAPTER.callAI({
              tier: 'FAST',
              maxTokens: 2500,
              prompt: 'Hãy chuyển tài liệu kỹ thuật sau thành 1 hoặc nhiều thẻ chuẩn định dạng ===CONCEPT=== tiếng Việt có dấu đầy đủ với đúng các nhãn: TITLE:, CATEGORY: (chọn CAT_01..CAT_09), SUMMARY: (3 gạch đầu dòng), FLOW_ASCII: (sơ đồ 4-6 dòng), SOP: (các bước đánh số), PILLAR1_VIBE_CODE:, PILLAR2_SINGLE_AGENT:, PILLAR3_VIRTUAL_OFFICE:, PILLAR4_PITFALL_LAB:, và giữ nguyên mọi đoạn code/prompt mẫu bên trong [ASSET_START]...[ASSET_END]. Không dùng dấu ** trang trí thừa.\n\nTÀI LIỆU GỐC:\n' + raw.substring(0, 12000)
            }).then(function (res) {
              ta.value = res.text;
              stEl.textContent = 'AI đã chuẩn hóa xong (' + res.elapsedMs + 'ms)! Bấm "Parse & Save Cards" để lưu.';
              MOD_01_CORE_UTILS.AppToast.show('AI đã chuẩn hóa thành thẻ ===CONCEPT===!', 'ok');
            }).catch(function (err) {
              stEl.textContent = 'Lỗi AI: ' + err.message;
              MOD_01_CORE_UTILS.AppToast.show('Lỗi gọi AI: ' + err.message, 'err');
            });
          };

          document.getElementById('btnWizPasteSave').onclick = function () {
            var raw = (document.getElementById('impConceptArea').value || '').trim();
            var parsed = stampCardsWithBatch(parseConceptBlocks(raw, 'PDF_NLM', 'Nạp Văn Bản Tab 1'));
            if (parsed.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Không có nội dung hợp lệ để tách thẻ.', 'warn');
            MOD_02_STORAGE_ADAPTER.bulkPut('knowledge_cards', parsed).then(function (n) {
              MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'IMPORT_CONCEPTS', 'Nạp thành công ' + n + ' thẻ');
              MOD_01_CORE_UTILS.AppModal.close();
              MOD_01_CORE_UTILS.AppToast.show('Đã tách & lưu thành công ' + n + ' thẻ kiến thức!', 'ok');
              state.selectedId = parsed[0].CardUUID;
              reload();
              MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
            }).catch(function (err) {
              MOD_01_CORE_UTILS.AppToast.show('Lỗi lưu thẻ: ' + err.message, 'err');
            });
          };
        }, 0);
      }

      /* TASK 2.2: Living Guide Merger — Gop nhieu the ngan thanh 1 Cam Nang Song */
      function mergeSelectedCards(useAI) {
        var ids = Object.keys(state.checkedIds).filter(function (k) { return state.checkedIds[k]; });
        var selectedCards = state.allCards.filter(function (c) { return ids.indexOf(c.CardUUID) !== -1; });
        if (selectedCards.length < 2) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy tick chọn ít nhất 2 thẻ ở cột trái để gộp.', 'warn');
        }

        // Luon gom tron ven 100% moi Vu Khi Code/Prompt tu cac the thanh phan (khong mat 1 ky tu nao)
        var allAssets = [];
        selectedCards.forEach(function (c) {
          getCardAssets(c).forEach(function (a) {
            if (allAssets.indexOf(a) === -1) allAssets.push(a);
          });
        });

        var baseCat = selectedCards[0].CategoryCode || 'CAT_01';
        var mergedTitle = 'Cẩm Nang Sống: ' + selectedCards.map(function (c) { return c.ConceptTitle; }).slice(0, 2).join(' + ') +
          (selectedCards.length > 2 ? (' (+' + (selectedCards.length - 2) + ' bài)') : '');

        // Sap xep theo dung thu tu Part 1 -> Part 2 -> Part 3 truoc khi gop!
        selectedCards = selectedCards.slice().sort(function (a, b) {
          var pa = extractPartNumber(a), pb = extractPartNumber(b);
          if (pa !== pb) return pa - pb;
          return String(a.CreatedAt || '').localeCompare(String(b.CreatedAt || ''));
        });

        if (!useAI) {
          var summary = dedupMergedLines(selectedCards.map(function (c, i) {
            return 'Chương ' + (i + 1) + '. [' + c.ConceptTitle + ']\n' + (c.CoreSummary3Bullets || '');
          }).join('\n\n'));
          var sop = dedupMergedLines(selectedCards.map(function (c, i) {
            return '=== Chương ' + (i + 1) + ': ' + c.ConceptTitle + ' ===\n' + (c.SopSteps || '(Xem tóm tắt)');
          }).join('\n\n'));
          var rawCombined = selectedCards.map(function (c) { return '===CONCEPT===\n' + (c.RawSourcePreview || c.ConceptTitle); }).join('\n\n');

          var guideCard = {
            CardUUID: MOD_01_CORE_UTILS.generateUUID(),
            CategoryCode: baseCat,
            SourceType: 'LIVING_GUIDE',
            SourceTitle: 'Gộp từ ' + selectedCards.length + ' thẻ',
            ConceptTitle: mergedTitle,
            CoreSummary3Bullets: summary,
            FlowAscii: selectedCards.map(function (c) { return c.FlowAscii; }).filter(Boolean).join('\n  |\n  v\n'),
            SopSteps: sop,
            ExtractedAssetsJson: JSON.stringify(allAssets),
            Pillar1_VibeCode: selectedCards.map(function (c) { return c.Pillar1_VibeCode; }).filter(Boolean).join('\n- '),
            Pillar2_SingleAgent: selectedCards.map(function (c) { return c.Pillar2_SingleAgent; }).filter(Boolean).join('\n- '),
            Pillar3_VirtualOffice: selectedCards.map(function (c) { return c.Pillar3_VirtualOffice; }).filter(Boolean).join('\n- '),
            Pillar4_PitfallAndLab: selectedCards.map(function (c) { return c.Pillar4_PitfallAndLab; }).filter(Boolean).join('\n- '),
            PracticeStatus: 'NEW',
            UserNote: 'Gộp thủ công 0 đồng lúc ' + MOD_01_CORE_UTILS.nowIso().slice(0, 16),
            RawSourcePreview: rawCombined
          };

          MOD_02_STORAGE_ADAPTER.put('knowledge_cards', guideCard).then(function () {
            state.checkedIds = {};
            state.selectedId = guideCard.CardUUID;
            MOD_01_CORE_UTILS.AppModal.close();
            MOD_01_CORE_UTILS.AppToast.show('Đã tạo Cẩm Nang Sống từ ' + selectedCards.length + ' thẻ!', 'ok');
            reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
          return;
        }

        // Che do gop tong hop bang AI (tang SMART)
        var statusEl = document.getElementById('mergeModalStatus');
        if (statusEl) statusEl.textContent = 'Đang gọi AI (tầng SMART) tổng hợp thành Cẩm Nang Sống mạch lạc...';
        var digest = selectedCards.map(function (c, idx) {
          return '--- BÀI ' + (idx + 1) + ': ' + c.ConceptTitle + ' ---\nTóm tắt:\n' + (c.CoreSummary3Bullets || '') + '\nSOP:\n' + (c.SopSteps || '');
        }).join('\n\n').substring(0, 12000);

        MOD_03_AI_ADAPTER.callAI({
          tier: 'SMART',
          maxTokens: 2400,
          prompt: 'Hãy gộp các bài ghi chú kỹ thuật sau thành 1 Cẩm Nang Sống (Living Guide) duy nhất chuẩn định dạng ===CONCEPT=== bằng tiếng Việt có dấu (đủ các mục TITLE:, CATEGORY:, SUMMARY:, FLOW_ASCII:, SOP:, PILLAR1_VIBE_CODE:, PILLAR2_SINGLE_AGENT:, PILLAR3_VIRTUAL_OFFICE:, PILLAR4_PITFALL_LAB:). Loại bỏ ý trùng lặp, giữ trọn ý thực chiến:\n\n' + digest
        }).then(function (res) {
          var parsed = parseConceptBlocks(res.text, 'LIVING_GUIDE', 'AI Living Guide (' + selectedCards.length + ' thẻ)');
          var mergedCard = parsed[0] || {
            CardUUID: MOD_01_CORE_UTILS.generateUUID(),
            CategoryCode: baseCat,
            SourceType: 'LIVING_GUIDE',
            ConceptTitle: mergedTitle,
            CoreSummary3Bullets: res.text
          };
          mergedCard.SourceType = 'LIVING_GUIDE';
          mergedCard.ExtractedAssetsJson = JSON.stringify(allAssets);
          return MOD_02_STORAGE_ADAPTER.put('knowledge_cards', mergedCard).then(function () {
            state.checkedIds = {};
            state.selectedId = mergedCard.CardUUID;
            MOD_01_CORE_UTILS.AppModal.close();
            MOD_01_CORE_UTILS.AppToast.show('AI đã gộp xong Cẩm Nang Sống (' + res.elapsedMs + 'ms)!', 'ok');
            reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        }).catch(function (err) {
          if (statusEl) statusEl.textContent = 'Lỗi AI: ' + err.message;
          MOD_01_CORE_UTILS.AppToast.show('Lỗi gộp AI: ' + err.message, 'err');
        });
      }

      function openMergeModal() {
        var ids = Object.keys(state.checkedIds).filter(function (k) { return state.checkedIds[k]; });
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Living Guide Merger (Gộp ' + ids.length + ' Thẻ Thành Cẩm Nang Sống)',
          bodyHtml:
            '<p>Bạn đang chọn <strong>' + ids.length + ' thẻ</strong>. Chọn cách gộp:</p>' +
            '<ul><li><strong>Gộp Nhanh 0 Đồng:</strong> Nối sạch tóm tắt, SOP và gom đủ 100% Hộp Vũ Khí Code/Prompt ngay lập tức không tốn API Key.</li>' +
            '<li><strong>Gộp Tổng Hợp Bằng AI:</strong> Nhờ AI (tầng SMART) lọc trùng, viết lại thành 1 quy trình SOP liền mạch + vẫn bảo toàn 100% Code/Prompt gốc.</li></ul>' +
            '<div id="mergeModalStatus" class="muted">Sẵn sàng gộp...</div>',
          buttons: [
            { label: 'Gộp Nhanh 0 Đồng', cls: 'btn btn-primary', onClick: function () { mergeSelectedCards(false); } },
            { label: 'Gộp Tổng Hợp Bằng AI', cls: 'btn btn-green', onClick: function () { mergeSelectedCards(true); } },
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });
      }

      /* TASK 2.2: Nut Giai Ngo cho nguoi khong biet code */
      function openExplainSimpleModal(card) {
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Giải Ngố (Explain Like I\'m Non-Coder): ' + card.ConceptTitle,
          bodyHtml: '<div class="state-box"><p>Đang nhờ AI giải thích khái niệm này bằng ví dụ đời thường siêu dễ hiểu...</p></div>',
          buttons: [{ label: 'Đóng (Esc)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
        });

        var contextText = 'Tiêu đề: ' + card.ConceptTitle + '\nTóm tắt:\n' + (card.CoreSummary3Bullets || '') + '\nSOP:\n' + (card.SopSteps || '');
        MOD_03_AI_ADAPTER.callAI({
          tier: 'FAST',
          maxTokens: 1200,
          prompt: 'Hãy giải thích kiến thức IT sau cho người hoàn toàn không biết lập trình (Vibe Coder) bằng tiếng Việt thuần sạch (không dùng ký tự Markdown thừa). Trình bày đúng 3 phần ngắn gọn:\n1. Ví von đời thường (giống cái gì ngoài đời thật?).\n2. Tại sao người làm App/MMO phải quan tâm?\n3. Cách sai khiến AI làm hộ chỉ trong 1 câu lệnh mẫu.\n\nNỘI DUNG:\n' + contextText.substring(0, 6000)
        }).then(function (res) {
          var cleanAns = String(res.text || '').trim();
          MOD_01_CORE_UTILS.AppModal.open({
            title: 'Giải Ngố — ' + card.ConceptTitle,
            bodyHtml:
              '<div style="white-space:pre-wrap;line-height:1.6;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(cleanAns) + '</div>' +
              '<div class="muted" style="margin-top:10px;">AI phản hồi sau ' + res.elapsedMs + 'ms (' + MOD_01_CORE_UTILS.escapeHtmlSafe(res.model) + ')</div>',
            buttons: [
              {
                label: 'Lưu Vào Ghi Chú Thẻ',
                cls: 'btn btn-green',
                onClick: function () {
                  card.UserNote = (card.UserNote ? (card.UserNote + '\n\n') : '') + '[GIẢI NGỐ AI]\n' + cleanAns;
                  MOD_02_STORAGE_ADAPTER.put('knowledge_cards', card).then(function () {
                    MOD_01_CORE_UTILS.AppModal.close();
                    MOD_01_CORE_UTILS.AppToast.show('Đã lưu bản Giải Ngố vào Ghi chú cá nhân của thẻ!', 'ok');
                    reload();
                  });
                }
              },
              {
                label: 'Copy (Sao Chép)',
                cls: 'btn btn-primary',
                onClick: function () { MOD_01_CORE_UTILS.copyPlainText(cleanAns, 'Đã sao chép bản Giải Ngố!'); }
              },
              { label: 'Đóng (Esc)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
            ]
          });
        }).catch(function (err) {
          MOD_01_CORE_UTILS.AppModal.open({
            title: 'Chưa Gọi Được AI Giải Ngố',
            bodyText: 'Lỗi: ' + err.message + '\n\nMẹo: Hãy mở Engine Room (Phòng Máy) dán ít nhất 1 Gemini API Key miễn phí rồi bấm Save AI Keys.',
            buttons: [{ label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
          });
        });
      }

      /* Gui nguyen lieu the hien tai sang Tab 5 Xuong MMO (luu vao mmo_and_assets) */
      function sendCardToMmoStudio(card) {
        var draft = {
          RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
          RecordType: 'MMO_IDEA_SEED',
          NicheTag: '8A_EDTECH_EMI_CLIL',
          Title: 'Ý tưởng MMO từ: ' + card.ConceptTitle,
          LinkedCardIds: JSON.stringify([card.CardUUID]),
          LinkedRepoIds: '[]',
          Stage1_MarketAndPricing: 'Nguyên liệu gửi từ Tab 1 (' + card.CategoryCode + '): ' + (card.CoreSummary3Bullets || '').substring(0, 300),
          CompletionPercent: 5,
          IsPinned: false
        };
        MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', draft).then(function () {
          card.PracticeStatus = 'APPLIED_MMO';
          return MOD_02_STORAGE_ADAPTER.put('knowledge_cards', card);
        }).then(function () {
          MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'SEND_CARD_TO_MMO', card.CardUUID);
          MOD_01_CORE_UTILS.AppToast.show('Đã gửi thẻ sang Xưởng MMO (Tab 5) và đánh dấu APPLIED_MMO!', 'ok');
          reload();
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
        });
      }

      /* V1.2.3 T1_PRO: Chuan hoa ten nguon (gom 11 Part cua cung 1 cuon PDF thanh 1 Cuon Sach duy nhat!) */
      function normalizeBookSourceName(rawSourceTitle) {
        var s = String(rawSourceTitle || 'Nguồn khác').trim();
        if (!s) return 'Nguồn khác';
        s = s.replace(/__CONCEPTS\.txt$/i, '');
        s = s.replace(/[_\-\s]*Part[_\-\s]*\d+(?:[_\-\s]*Tr\d+\-\d+)?(?:\.pdf)?$/i, '');
        s = s.replace(/\.pdf$/i, '');
        s = s.replace(/_+/g, ' ').trim();
        return s || 'Nguồn khác';
      }

      /* Thong ke toan bo Nguon/Sach (xuyen qua tat ca cac trang, chiu tai 100+ tai lieu) */
      function getSourceGroupsSummary(cards, latestBatchId) {
        var map = {};
        var order = [];
        (cards || []).forEach(function (c) {
          var key = normalizeBookSourceName(c.SourceTitle || c.SourceType || 'Nguồn khác');
          if (!map[key]) {
            map[key] = { key: key, count: 0, newCount: 0, cards: [], categories: {} };
            order.push(key);
          }
          map[key].count++;
          map[key].cards.push(c);
          if (c.CategoryCode) map[key].categories[c.CategoryCode] = true;
          if (latestBatchId && c.BatchId === latestBatchId) map[key].newCount++;
        });
        return order.map(function (k) { return map[k]; }).sort(function (a, b) {
          if (b.newCount !== a.newCount) return b.newCount - a.newCount;
          return b.count - a.count;
        });
      }

      function renderBookSourceFilterDropdown(latestBatchId) {
        var sel = document.getElementById('tab1BookSourceFilter');
        if (!sel) return;
        var groups = getSourceGroupsSummary(state.allCards, latestBatchId);
        var validKeys = groups.map(function (g) { return g.key; });
        if (state.bookSourceFilter !== 'ALL' && validKeys.indexOf(state.bookSourceFilter) === -1) {
          state.bookSourceFilter = 'ALL';
        }
        var html = '<option value="ALL">Tất cả Sách / Nguồn (' + groups.length + ' nguồn)</option>';
        for (var i = 0; i < groups.length; i++) {
          var g = groups[i];
          var label = g.key.substring(0, 42) + ' (' + g.count + ' thẻ' + (g.newCount > 0 ? (' | +' + g.newCount + ' NEW') : '') + ')';
          html += '<option value="' + MOD_01_CORE_UTILS.escapeHtmlSafe(g.key) + '"' +
            (state.bookSourceFilter === g.key ? ' selected' : '') + '>' +
            MOD_01_CORE_UTILS.escapeHtmlSafe(label) + '</option>';
        }
        sel.innerHTML = html;
      }

      /* Tinh Buoc hien tai (1..4) cho Stepper sang den tuong tac o dau Tab 1 */
      function computeCardWorkflowStep(card, totalCardsCount) {
        if (!totalCardsCount || !card) {
          return {
            currentStep: 1,
            allDone: false,
            hint: 'Bước 1: Bấm "+ Nạp PDF / Tài Liệu" hoặc "Chạy Auto 0A" để nạp nguồn tri thức đầu tiên vào kho.'
          };
        }
        if (card.PracticeStatus === 'APPLIED_MMO' || card.SourceType === 'LIVING_GUIDE') {
          return {
            currentStep: 4,
            allDone: true,
            hint: 'Hoàn tất 4/4 bước cho thẻ này! Bạn có thể bấm "Xuất Cẩm Nang (.HTML)" hoặc chuyển sang Tab 5 triển khai dự án MMO.'
          };
        }
        if (card.PracticeStatus === 'PRACTICED') {
          return {
            currentStep: 4,
            allDone: false,
            hint: 'Bước 4 (Đang sáng): Bạn đã làm Lab xong! Bấm "1-Click Gửi Sang Xưởng MMO" hoặc "Tổng Hợp Nguồn" để đóng gói tài sản.'
          };
        }
        var hasNoteOrDigest = Boolean(String(card.UserNote || '').trim().length > 5);
        if (hasNoteOrDigest) {
          return {
            currentStep: 3,
            allDone: false,
            hint: 'Bước 3 (Đang sáng): Bấm "1-Click Chạy Trên Gemini Pro" hoặc "Chạy Lab 10p" ở Phần 2 rồi đổi trạng thái sang PRACTICED.'
          };
        }
        return {
          currentStep: 2,
          allDone: false,
          hint: 'Bước 2 (Đang sáng): Đọc Tóm tắt 3 ý &amp; Huy hiệu Công cụ ở Phần 2; bấm "Giải Ngố AI" nếu cần ví dụ đời thường dễ hiểu.'
        };
      }

      function updateTab1StepperUI(activeCard) {
        var info = computeCardWorkflowStep(activeCard, state.allCards.length);
        for (var s = 1; s <= 4; s++) {
          var btn = document.getElementById('t1StepBtn' + s);
          if (!btn) continue;
          btn.classList.remove('active', 'done');
          var dot = btn.querySelector('.step-dot');
          if (info.allDone || s < info.currentStep) {
            btn.classList.add('done');
            if (dot) dot.textContent = '✓';
          } else if (s === info.currentStep) {
            btn.classList.add('active');
            if (dot) dot.textContent = String(s);
          } else {
            if (dot) dot.textContent = String(s);
          }
        }
        var hintEl = document.getElementById('tab1StepNextHint');
        if (hintEl) {
          hintEl.innerHTML = 'Tiến độ thẻ đang xem: <strong>' + info.hint + '</strong>';
        }
      }

      /* Tong Hop Nhanh Theo Nguon / Cuon Sach (Gom tat ca the cua cung 1 sach xuyen cac trang!) */
      function openSourceSynthesisModal(bookKey) {
        var targetKey = bookKey;
        if (!targetKey || targetKey === 'ALL') {
          var activeCard = state.allCards.find(function (c) { return c.CardUUID === state.selectedId; });
          if (activeCard) {
            targetKey = normalizeBookSourceName(activeCard.SourceTitle || activeCard.SourceType || '');
          }
        }
        var groups = getSourceGroupsSummary(state.allCards, MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.LAST_IMPORT_BATCH_ID, ''));
        if (groups.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Chưa có nguồn tài liệu nào trong kho để tổng hợp.', 'warn');
        }
        var grp = groups.find(function (g) { return g.key === targetKey; }) || groups[0];
        var cards = grp.cards;
        var allAssets = [];
        cards.forEach(function (c) {
          getCardAssets(c).forEach(function (a) {
            if (allAssets.indexOf(a) === -1) allAssets.push(a);
          });
        });
        var catCodes = Object.keys(grp.categories);

        var bodyHtml =
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">' +
            '<span class="badge badge-blue">Nguồn / Sách: ' + MOD_01_CORE_UTILS.escapeHtmlSafe(grp.key) + '</span>' +
            '<span class="badge badge-green">Tổng: ' + cards.length + ' thẻ tri thức</span>' +
            '<span class="badge">Vũ Khí Code/Prompt: ' + allAssets.length + '</span>' +
            '<span class="badge">Chủ đề: ' + MOD_01_CORE_UTILS.escapeHtmlSafe(catCodes.join(', ') || 'CAT_01') + '</span>' +
          '</div>' +
          '<p class="muted" style="margin-top:0;">Hệ thống đã gom trọn bộ <strong>' + cards.length + ' thẻ</strong> thuộc nguồn này (xuyên qua tất cả các Part PDF &amp; các trang). Chọn 1 trong 3 hành động 1-Click bên dưới:</p>' +
          '<ul style="font-size:13px;padding-left:18px;margin:8px 0;">' +
            '<li><strong>Gộp Nhanh 0 Đồng:</strong> Đóng gói toàn bộ ' + cards.length + ' thẻ + ' + allAssets.length + ' Vũ Khí thành 1 thẻ Cẩm Nang Sống duy nhất.</li>' +
            '<li><strong>AI Tổng Hợp Toàn Bộ Nguồn (SMART):</strong> AI rút gọn toàn bộ cuốn sách thành 1 Bản Kế Hoạch Hành Động + SOP tinh túy nhất (vẫn giữ 100% Vũ Khí gốc).</li>' +
            '<li><strong>Xuất Riêng Nguồn Này (.HTML):</strong> Tải ngay 1 file Cẩm Nang HTML độc lập chỉ chứa đúng tài liệu này để đọc offline / in PDF.</li>' +
          '</ul>' +
          '<div id="srcSynthStatus" class="muted">Sẵn sàng tổng hợp...</div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Tổng Hợp Toàn Bộ Nguồn / Cuốn Sách (1-Click)',
          bodyHtml: bodyHtml,
          buttons: [
            {
              label: 'Gộp Nhanh 0 Đồng',
              cls: 'btn btn-primary',
              onClick: function () {
                var guideCard = {
                  CardUUID: MOD_01_CORE_UTILS.generateUUID(),
                  CategoryCode: catCodes[0] || 'CAT_01',
                  SourceType: 'LIVING_GUIDE',
                  SourceTitle: 'Cẩm Nang: ' + grp.key,
                  ConceptTitle: 'Cẩm Nang Toàn Tập: ' + grp.key + ' (' + cards.length + ' khái niệm)',
                  CoreSummary3Bullets: cards.map(function (c, i) { return (i + 1) + '. ' + c.ConceptTitle + '\n' + (c.CoreSummary3Bullets || ''); }).join('\n\n'),
                  FlowAscii: cards.map(function (c) { return c.FlowAscii; }).filter(Boolean).slice(0, 3).join('\n  |\n  v\n'),
                  SopSteps: cards.map(function (c, i) { return '=== ' + (i + 1) + '. ' + c.ConceptTitle + ' ===\n' + (c.SopSteps || '(Xem tóm tắt)'); }).join('\n\n'),
                  ExtractedAssetsJson: JSON.stringify(allAssets),
                  Pillar1_VibeCode: cards.map(function (c) { return c.Pillar1_VibeCode; }).filter(Boolean).join('\n- '),
                  Pillar2_SingleAgent: cards.map(function (c) { return c.Pillar2_SingleAgent; }).filter(Boolean).join('\n- '),
                  Pillar3_VirtualOffice: cards.map(function (c) { return c.Pillar3_VirtualOffice; }).filter(Boolean).join('\n- '),
                  Pillar4_PitfallAndLab: cards.map(function (c) { return c.Pillar4_PitfallAndLab; }).filter(Boolean).join('\n- '),
                  PracticeStatus: 'PRACTICED',
                  UserNote: 'Tổng hợp toàn bộ ' + cards.length + ' thẻ từ nguồn: ' + grp.key,
                  RawSourcePreview: cards.map(function (c) { return '===CONCEPT===\n' + (c.RawSourcePreview || c.ConceptTitle); }).join('\n\n')
                };
                var stamped = stampCardsWithBatch([guideCard])[0];
                MOD_02_STORAGE_ADAPTER.put('knowledge_cards', stamped).then(function () {
                  state.selectedId = stamped.CardUUID;
                  state.bookSourceFilter = 'ALL';
                  MOD_01_CORE_UTILS.AppModal.close();
                  MOD_01_CORE_UTILS.AppToast.show('Đã tạo Cẩm Nang Toàn Tập cho "' + grp.key + '"!', 'ok');
                  reload();
                  MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                });
              }
            },
            {
              label: 'AI Tổng Hợp Toàn Bộ (SMART)',
              cls: 'btn btn-green',
              onClick: function () {
                var stEl = document.getElementById('srcSynthStatus');
                if (stEl) stEl.textContent = 'Đang gọi AI (tầng SMART) tổng hợp tinh túy toàn bộ ' + cards.length + ' thẻ của "' + grp.key + '"...';
                var digest = cards.map(function (c, idx) {
                  return (idx + 1) + '. [' + c.CategoryCode + '] ' + c.ConceptTitle + '\n' + String(c.CoreSummary3Bullets || '').substring(0, 220);
                }).join('\n\n').substring(0, 14000);

                MOD_03_AI_ADAPTER.callAI({
                  tier: 'SMART',
                  maxTokens: 2600,
                  prompt: 'Bạn là Senior Architect tổng hợp toàn bộ cuốn sách/nguồn tài liệu "' + grp.key + '" (' + cards.length + ' khái niệm) thành DUY NHẤT 1 bản Cẩm Nang Hành Động Sống chuẩn định dạng ===CONCEPT=== bằng tiếng Việt có dấu (đủ nhãn TITLE:, CATEGORY:, SUMMARY: 5 ý đắt giá nhất, FLOW_ASCII: sơ đồ tổng thể 6 dòng, SOP: lộ trình áp dụng 5 bước thực chiến, PILLAR1_VIBE_CODE:, PILLAR2_SINGLE_AGENT:, PILLAR3_VIRTUAL_OFFICE:, PILLAR4_PITFALL_LAB:):\n\n' + digest
                }).then(function (res) {
                  var parsed = parseConceptBlocks(res.text, 'LIVING_GUIDE', 'AI Tổng Hợp: ' + grp.key);
                  var outCard = parsed[0] || {
                    CardUUID: MOD_01_CORE_UTILS.generateUUID(),
                    CategoryCode: catCodes[0] || 'CAT_01',
                    SourceType: 'LIVING_GUIDE',
                    ConceptTitle: 'AI Tổng Hợp: ' + grp.key,
                    CoreSummary3Bullets: res.text
                  };
                  outCard.SourceType = 'LIVING_GUIDE';
                  outCard.SourceTitle = 'AI Tổng Hợp: ' + grp.key;
                  outCard.ExtractedAssetsJson = JSON.stringify(allAssets);
                  outCard.PracticeStatus = 'PRACTICED';
                  var stamped = stampCardsWithBatch([outCard])[0];
                  return MOD_02_STORAGE_ADAPTER.put('knowledge_cards', stamped).then(function () {
                    state.selectedId = stamped.CardUUID;
                    state.bookSourceFilter = 'ALL';
                    MOD_01_CORE_UTILS.AppModal.close();
                    MOD_01_CORE_UTILS.AppToast.show('AI đã tổng hợp xong toàn bộ nguồn "' + grp.key + '" (' + res.elapsedMs + 'ms)!', 'ok');
                    reload();
                    MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                  });
                }).catch(function (err) {
                  if (stEl) stEl.textContent = 'Lỗi AI: ' + err.message;
                  MOD_01_CORE_UTILS.AppToast.show('Lỗi AI tổng hợp: ' + err.message, 'err');
                });
              }
            },
            {
              label: 'Xuất Riêng Nguồn (.HTML)',
              cls: 'btn',
              onClick: function () {
                var htmlOut = MOD_11_LIVING_DOCS.buildStandaloneHandbookHtml('Cẩm Nang Tài Liệu: ' + grp.key, cards, null);
                var blob = new Blob([htmlOut], { type: 'text/html;charset=utf-8' });
                var url = URL.createObjectURL(blob);
                var a = document.createElement('a');
                a.href = url;
                a.download = 'CAM_NANG_' + grp.key.replace(/[^0-9A-Za-z_\-]/g, '_').substring(0, 36) + '.html';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
                MOD_01_CORE_UTILS.AppToast.show('Đã xuất Cẩm Nang HTML riêng cho "' + grp.key + '"!', 'ok');
              }
            },
            { label: 'Đóng (Esc)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });
      }

      function openGeminiProOneClickModal(card, platforms) {
        var promptTxt = buildGeminiProActionPrompt(card, platforms);
        MOD_01_CORE_UTILS.copyPlainText(promptTxt, 'Đã sao chép sẵn Lệnh Thực Thi A-Z cho Gemini Pro!');

        var bodyHtml =
          '<p style="margin-top:0;font-size:13px;">Lệnh thực thi chuẩn A–Z dành riêng cho <strong>Gemini Pro</strong> đã được <strong>tự động sao chép</strong> vào bộ nhớ tạm! Bạn chỉ cần bấm nút xanh bên dưới để mở Gemini Pro -> nhấn <strong>Ctrl+V</strong> -> nhấn <strong>Enter</strong>.</p>' +
          '<div class="field-label">Nội dung Lệnh Mồi 1-Click (tự kèm cách thay thế nếu tài liệu gốc nhắc Claude Code):</div>' +
          '<div class="code-box" style="max-height:280px;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(promptTxt) + '</div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: '1-Click Thực Thi Trên Gemini Pro — ' + (card.ConceptTitle || ''),
          bodyHtml: bodyHtml,
          buttons: [
            {
              label: 'Mở Gemini Pro (gemini.google.com)',
              cls: 'btn btn-primary',
              onClick: function () {
                window.open('https://gemini.google.com/app', '_blank', 'noopener');
              }
            },
            {
              label: 'Copy Lại Lệnh',
              cls: 'btn btn-green',
              onClick: function () {
                MOD_01_CORE_UTILS.copyPlainText(promptTxt, 'Đã sao chép Lệnh Thực Thi cho Gemini Pro!');
              }
            },
            { label: 'Đóng (Esc)', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });
      }

      function saveCardAssetsToTab6Vault(card) {
        var assets = getCardAssets(card);
        var contentToSave = assets.length > 0
          ? assets.join('\n\n---\n\n')
          : (card.SopSteps || card.CoreSummary3Bullets || '');
        if (!contentToSave.trim()) {
          return MOD_01_CORE_UTILS.AppToast.show('Thẻ này chưa có Code/Prompt hay SOP để lưu.', 'warn');
        }
        MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', {
          RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
          RecordType: 'ASSET_ITEM',
          NicheTag: card.CategoryCode || 'TAB1_ASSET',
          Title: 'Vũ khí từ Tab 1: ' + (card.ConceptTitle || ''),
          RawAssetContent: contentToSave,
          IsPinned: true
        }).then(function () {
          MOD_01_CORE_UTILS.AppToast.show('Đã lưu nguyên vẹn sang Kho Vũ Khí (Tab 6)!', 'ok');
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
        });
      }

      /* === PHASE 2 ENGINES: GLOSSARY HIGHLIGHTER, SEARCH MARKER, PART EXTRACTOR, PRACTICALITY, MINI-LAB, INFOGRAPHIC, 2-CARD COMPARE, GAP MAP, BOOKSHELF === */
      var TECH_GLOSSARY = {
        'API': 'Cổng giao tiếp cho phép 2 ứng dụng nói chuyện và trao đổi dữ liệu với nhau.',
        'Webhook': 'Cơ chế báo tin tự động: khi có việc mới (VD: bài mới), hệ thống tự bắn dữ liệu sang App ngay không cần hỏi liên tục.',
        'RAG': 'Kỹ thuật cho AI tra cứu đúng tài liệu/sách của riêng bạn trước khi trả lời để không bịa chuyện.',
        'MCP': 'Chuẩn cắm chung giúp AI Agent kết nối trực tiếp với file, trình duyệt hoặc cơ sở dữ liệu như cổng USB.',
        'DOM': 'Cấu trúc cây các thẻ hiển thị trên trang web mà trình duyệt dựng ra.',
        'JSON': 'Định dạng văn bản cấu trúc gọn gàng dùng để lưu và truyền dữ liệu giữa các ứng dụng.',
        'IndexedDB': 'Kho cơ sở dữ liệu ngay trong trình duyệt giúp lưu hàng nghìn thẻ cực nhanh không cần mạng.',
        'Prompt': 'Câu lệnh hướng dẫn giao việc cho AI — viết càng rõ ngữ cảnh và định dạng thì AI làm càng chuẩn.',
        'Token': 'Đơn vị tính độ dài chữ AI đọc và viết (khoảng 1 từ tiếng Việt tốn 1,5 đến 2 token).',
        'Rate Limit': 'Giới hạn số lượt gọi API trong 1 phút hoặc 1 ngày để tránh nghẽn máy chủ.',
        'LLM': 'Mô hình ngôn ngữ lớn (như Gemini, Claude, GPT) làm bộ não xử lý ngôn ngữ và code.',
        'Multi-Agent': 'Hệ thống chia việc cho nhiều trợ lý AI đóng vai khác nhau (người viết, người kiểm tra, người tổng hợp).',
        'SaaS': 'Phần mềm chạy trên web cho khách hàng dùng và trả phí theo tháng/năm (mô hình kiếm tiền bền vững).',
        'MVP': 'Phiên bản sản phẩm tối giản làm nhanh trong vài ngày để đưa cho người dùng thật thử nghiệm trước.',
        'PRD': 'Bản mô tả yêu cầu sản phẩm chi tiết trước khi giao AI viết code.',
        'GitHub': 'Kho lưu trữ mã nguồn mở lớn nhất thế giới — nơi săn công cụ miễn phí về dùng hoặc tùy biến.',
        'Docker': 'Phần mềm đóng gói ứng dụng vào hộp ảo; tiện cho máy chủ nhưng khá nặng RAM trên laptop cũ.',
        'VRAM': 'Bộ nhớ riêng của card đồ họa (GPU) dùng để chạy các mô hình AI tạo ảnh/video/giọng nói cục bộ.',
        'Localhost': 'Địa chỉ máy chủ nội bộ chạy ngay trên chính chiếc máy tính của bạn (VD: localhost:3000).',
        'OAuth': 'Cơ chế đăng nhập an toàn bằng tài khoản Google/GitHub mà không phải chia sẻ mật khẩu.',
        'SDK': 'Bộ công cụ lập trình làm sẵn giúp kết nối nhanh với 1 dịch vụ (như Gemini SDK).',
        'CLI': 'Công cụ điều khiển bằng dòng lệnh gõ chữ trong cửa sổ đen CMD/Terminal.',
        'OCR': 'Công nghệ đọc và chuyển chữ từ ảnh chụp hoặc file PDF scan sang văn bản chỉnh sửa được.',
        'EMI': 'English as a Medium of Instruction — giảng dạy các môn chuyên ngành (Toán/Lý/Hóa...) bằng Tiếng Anh.',
        'CLIL': 'Content and Language Integrated Learning — dạy tích hợp song song kiến thức môn học và ngôn ngữ Tiếng Anh.',
        'Workflow': 'Quy trình tự động hóa nhiều bước nối tiếp nhau từ đầu vào đến kết quả cuối.',
        'Cloudflare': 'Nền tảng hạ tầng web miễn phí cực mạnh dùng để đưa Web App lên mạng với chi phí 0 đồng.'
      };

      function escapeRegexStr(s) {
        return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      }

      /* To mau 5 loai Link + Gach chan Thuat Ngu Kho (co Hover Tooltip giai thich 1 dong) + To Vang tu khoa tim kiem! */
      function renderRichLearningHtml(plainText, highlightSearchQuery) {
        var htmlOut = MOD_01_CORE_UTILS.LinkHighlighter.renderInlineHighlightedHtml(plainText || '');
        var termKeys = Object.keys(TECH_GLOSSARY).sort(function (a, b) { return b.length - a.length; });
        var termRe = new RegExp('\\b(' + termKeys.map(escapeRegexStr).join('|') + ')\\b', 'gi');

        // Chi thay the tren doan text nam NGOAI the HTML (<a ...>...</a>) de tuyet doi khong pha vo link!
        var parts = htmlOut.split(/(<[^>]+>)/g);
        var insideAnchor = false;
        var sq = String(highlightSearchQuery || '').trim();
        var sqRe = sq.length >= 2 ? new RegExp('(' + escapeRegexStr(sq) + ')', 'gi') : null;

        for (var i = 0; i < parts.length; i++) {
          var seg = parts[i];
          if (!seg) continue;
          if (seg.charAt(0) === '<') {
            if (/^<a\b/i.test(seg)) insideAnchor = true;
            else if (/^<\/a>/i.test(seg)) insideAnchor = false;
            continue;
          }
          if (!insideAnchor) {
            seg = seg.replace(termRe, function (match) {
              var foundKey = termKeys.find(function (k) { return k.toLowerCase() === match.toLowerCase(); });
              if (!foundKey) return match;
              var desc = MOD_01_CORE_UTILS.escapeHtmlSafe(TECH_GLOSSARY[foundKey]);
              return '<span class="vam-tech-term" data-tip-title="Giải thích nhanh: ' + MOD_01_CORE_UTILS.escapeHtmlSafe(foundKey) + '" data-tip-what="' + desc + '" data-tip-task="Thuật ngữ IT/AI phổ biến cho người không biết code." data-tip-outcome="Hiểu ngay bản chất trong 2 giây mà không cần tra Google.">' + match + '</span>';
            });
          }
          if (sqRe) {
            // To vang tu khoa tim kiem ma khong pha thuoc tinh the HTML vua tao
            var subParts = seg.split(/(<[^>]+>)/g);
            for (var s = 0; s < subParts.length; s++) {
              if (subParts[s] && subParts[s].charAt(0) !== '<') {
                subParts[s] = subParts[s].replace(sqRe, '<mark class="t1-search-hl">$1</mark>');
              }
            }
            seg = subParts.join('');
          }
          parts[i] = seg;
        }
        return parts.join('');
      }

      function highlightSearchPlain(text, q) {
        var safe = MOD_01_CORE_UTILS.escapeHtmlSafe(text || '');
        var sq = String(q || '').trim();
        if (sq.length < 2) return safe;
        return safe.replace(new RegExp('(' + escapeRegexStr(sq) + ')', 'gi'), '<mark class="t1-search-hl">$1</mark>');
      }

      /* Tach so thu tu Chuong / Part trong tieu de hoac nguon PDF (Part 1, Part 2, Chuong 3...) */
      function extractPartNumber(card) {
        var hay = String((card && card.SourceTitle) || '') + ' ' + String((card && card.ConceptTitle) || '');
        var m = hay.match(/(?:part|phần|phan|chương|chuong|chapter|bài|bai|module|section|p)\s*#?\s*0*(\d{1,4})\b/i);
        return m ? parseInt(m[1], 10) : 9999;
      }

      /* Chi bao "Co Tai San Thuc Chien" tren tung the (Prompt / Code / GitHub / SOP) */
      function detectCardAssetIndicators(card) {
        var assets = getCardAssets(card);
        var joinedAssets = assets.join('\n').toLowerCase();
        var fullHay = (String(card.RawSourcePreview || '') + ' ' + String(card.CoreSummary3Bullets || '') + ' ' + joinedAssets).toLowerCase();
        var hasPrompt = assets.some(function (a) { return /prompt|vai trò|hãy đóng vai|system|rule|hướng dẫn|act as/i.test(a); });
        var hasCode = assets.some(function (a) { return /function |const |var |import |def |<html|<script|npm |pip |SELECT |\{[\s\S]*\}/i.test(a); }) || (assets.length > 0 && !hasPrompt);
        var hasGithub = /github\.com\/[a-z0-9_.-]+\/[a-z0-9_.-]+/i.test(fullHay);
        var hasSop = String(card.SopSteps || '').trim().length >= 35;
        return { hasPrompt: hasPrompt, hasCode: hasCode, hasGithub: hasGithub, hasSop: hasSop, assetCount: assets.length };
      }

      /* Cham diem "Do Thuc Chien" (Cam Tay Chi Viec vs Co Quy Trinh vs Tu Duy / Ly Thuyet) */
      function classifyCardPracticality(card) {
        var ind = detectCardAssetIndicators(card);
        if (ind.hasSop && (ind.assetCount > 0 || ind.hasGithub)) {
          return { code: 'HANDS_ON', label: 'Cầm Tay Chỉ Việc', cls: 't1-prac-hands' };
        }
        if (ind.hasSop || ind.assetCount > 0 || ind.hasGithub) {
          return { code: 'PROCESS', label: 'Có Quy Trình', cls: 't1-prac-steps' };
        }
        return { code: 'THEORY', label: 'Tư Duy / Lý Thuyết', cls: 't1-prac-theory' };
      }

      /* Nut "De Ra Mini-Lab 10 Phut Bang Gemini Pro" */
      function openMiniLab10MinModal(card) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var labPrompt = [
          'Hãy đóng vai Huấn luyện viên Thực hành cho người KHÔNG BIẾT CODE (Low-Tech / Vibe Coder, chỉ dùng Gemini Pro và hạ tầng 0 đồng).',
          'Dựa trên bài học sau:',
          '- Chủ đề: ' + (card.ConceptTitle || ''),
          '- Ý chính: ' + String(card.CoreSummary3Bullets || '').substring(0, 800),
          '- Các bước: ' + String(card.SopSteps || '').substring(0, 700),
          '',
          'Hãy thiết kế 1 BÀI TẬP MINI-LAB THỰC HÀNH TRONG ĐÚNG 10 PHÚT bằng tiếng Việt thuần sạch gồm 4 phần:',
          '1. MỤC TIÊU ĐẦU RA CỤ THỂ sau 10 phút (làm xong sẽ có sản phẩm/file/kết quả gì thấy được ngay).',
          '2. DỮ LIỆU MẪU ĐẦU VÀO (soạn sẵn 1 ví dụ thật ngắn gọn để tôi copy thử luôn, ưu tiên bối cảnh giáo dục EMI/CLIL hoặc công việc cá nhân).',
          '3. TỪNG BƯỚC THỰC HÀNH (Phút 1-3, Phút 4-7, Phút 8-10 — bấm gì, dán gì vào Gemini Pro).',
          '4. KẾT QUẢ KỲ VỌNG ĐỂ TỰ KIỂM TRA (dấu hiệu nào cho biết tôi đã làm đúng 100%).'
        ].join('\n');

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Mini-Lab 10 Phút Bằng Gemini Pro — ' + (card.ConceptTitle || ''),
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Bấm <strong>Tạo Mini-Lab Ngay Bằng AI</strong> để xem đề bài mẫu tại đây, hoặc bấm <strong>Copy Lệnh &amp; Mở Gemini Pro</strong> để làm trực tiếp!</p>' +
            '<div id="t1MiniLabOut" class="code-box" style="max-height:360px;">' + esc(labPrompt) + '</div>',
          buttons: [
            {
              label: 'Tạo Đề Mini-Lab Ngay Tại Đây (AI)',
              cls: 'btn btn-green',
              onClick: function () {
                var box = document.getElementById('t1MiniLabOut');
                if (box) box.textContent = 'Đang soạn đề bài Mini-Lab 10 phút kèm dữ liệu mẫu...';
                MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 1600, prompt: labPrompt }).then(function (res) {
                  if (box) box.textContent = res.text;
                  MOD_01_CORE_UTILS.AppToast.show('Đã soạn xong Mini-Lab 10 phút!', 'ok');
                }).catch(function (err) {
                  if (box) box.textContent = 'Lỗi AI: ' + err.message + '\n\n(Bạn có thể bấm Copy Lệnh & Mở Gemini Pro bên dưới!)\n\n' + labPrompt;
                });
              }
            },
            {
              label: 'Copy Lệnh & Mở Gemini Pro',
              cls: 'btn btn-primary',
              onClick: function () {
                var box = document.getElementById('t1MiniLabOut');
                var txt = (box && box.textContent) || labPrompt;
                MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy Mini-Lab! Sang Gemini Pro nhấn Ctrl+V -> Enter.');
                window.open('https://gemini.google.com/app', '_blank', 'noopener');
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });
      }

      /* Nut "Bien Bai Hoc Thanh Prompt Ve So Do / Infographic" */
      function openInfographicPromptModal(card) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        function buildPromptByStyle(styleKey) {
          var styleDesc = styleKey === 'manga'
            ? 'Phong cách Manga Nhật Bản nét mực đen trắng (monochrome Shonen/Seinen line-art), bố cục chia khung rõ ràng, chữ tiếng Việt chuẩn không lỗi dấu, biểu cảm sinh động giúp người học nhớ cực nhanh.'
            : (styleKey === 'mindmap'
              ? 'Phong cách Sơ Đồ Tư Duy (Mindmap) nhánh màu rõ ràng trên nền trắng sạch, 1 tâm chính và 4 nhánh lớn, dễ in khổ A4.'
              : 'Phong cách Infographic hiện đại tối giản (Clean Vector Infographic), bố cục từ trên xuống dưới theo từng bước 1 -> 2 -> 3 -> Kết quả, biểu tượng trực quan dễ hiểu cho người không rành kỹ thuật.');

          return [
            'Hãy thiết kế 1 hình ảnh Infographic / Sơ đồ học tập trực quan tóm tắt trọn vẹn kiến thức sau:',
            '- Tiêu đề lớn ở đầu ảnh: ' + (card.ConceptTitle || ''),
            '- Phong cách đồ họa: ' + styleDesc,
            '- Bố cục chữ tiếng Việt chuẩn xác 100%, ngắn gọn dễ đọc:',
            '  + Khối 1 (Ý chính): ' + String(card.CoreSummary3Bullets || '').substring(0, 420),
            '  + Khối 2 (Quy trình các bước): ' + String(card.SopSteps || 'Bước 1 -> Bước 2 -> Bước 3 -> Kết quả').substring(0, 420),
            (card.FlowAscii ? ('  + Luồng tham khảo: ' + String(card.FlowAscii).substring(0, 260)) : ''),
            '- Yêu cầu: Không nhồi quá nhiều chữ nhỏ, phân cấp tiêu đề rõ ràng, dễ nhìn trong 5 giây, tỷ lệ dọc 9:16 hoặc A4 đứng.'
          ].filter(Boolean).join('\n');
        }

        var initialPrompt = buildPromptByStyle('clean');
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Biến Bài Học Thành Prompt Vẽ Sơ Đồ / Infographic',
          bodyHtml:
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">' +
              '<button type="button" class="btn btn-primary" id="btnInfoStyleClean" style="padding:4px 9px;font-size:11.5px;">Infographic Hiện Đại</button>' +
              '<button type="button" class="btn" id="btnInfoStyleMindmap" style="padding:4px 9px;font-size:11.5px;">Sơ Đồ Tư Duy (Mindmap)</button>' +
              '<button type="button" class="btn" id="btnInfoStyleManga" style="padding:4px 9px;font-size:11.5px;">Manga Đen Trắng (Line-Art)</button>' +
            '</div>' +
            '<textarea id="t1InfographicPromptArea" class="text-area" rows="11" style="font-size:12.5px;">' + esc(initialPrompt) + '</textarea>',
          buttons: [
            {
              label: 'Copy Prompt & Mở Gemini Pro',
              cls: 'btn btn-primary',
              onClick: function () {
                var val = (document.getElementById('t1InfographicPromptArea') && document.getElementById('t1InfographicPromptArea').value) || initialPrompt;
                MOD_01_CORE_UTILS.copyPlainText(val, 'Đã Copy Prompt vẽ Infographic! Dán vào Gemini Pro (hoặc NotebookLM / công cụ vẽ ảnh) để tạo ảnh ngay.');
                window.open('https://gemini.google.com/app', '_blank', 'noopener');
              }
            },
            {
              label: 'Chỉ Copy Prompt',
              cls: 'btn btn-green',
              onClick: function () {
                var val = (document.getElementById('t1InfographicPromptArea') && document.getElementById('t1InfographicPromptArea').value) || initialPrompt;
                MOD_01_CORE_UTILS.copyPlainText(val, 'Đã sao chép Prompt vẽ Sơ đồ / Infographic!');
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });

        setTimeout(function () {
          var ta = document.getElementById('t1InfographicPromptArea');
          var bC = document.getElementById('btnInfoStyleClean');
          var bM = document.getElementById('btnInfoStyleMindmap');
          var bG = document.getElementById('btnInfoStyleManga');
          if (!ta || !bC || !bM || !bG) return;
          var setStyle = function (st, activeBtn) {
            ta.value = buildPromptByStyle(st);
            [bC, bM, bG].forEach(function (b) { b.className = 'btn'; });
            activeBtn.className = 'btn btn-primary';
          };
          bC.onclick = function () { setStyle('clean', bC); };
          bM.onclick = function () { setStyle('mindmap', bM); };
          bG.onclick = function () { setStyle('manga', bG); };
        }, 40);
      }

      /* Che Do So Sanh 2 (hoac 2-4) The Kien Thuc Bang AI */
      function openCompareSelectedCardsModal() {
        var ids = Object.keys(state.checkedIds).filter(function (k) { return state.checkedIds[k]; });
        var picked = state.allCards.filter(function (c) { return ids.indexOf(c.CardUUID) !== -1; }).slice(0, 4);
        if (picked.length < 2) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy tick chọn ít nhất 2 thẻ ở cột trái để so sánh!', 'warn');
        }

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'So Sánh ' + picked.length + ' Thẻ Kiến Thức (Chốt Cách Đơn Giản & 0 Đồng Nhất)',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Đang so sánh: <strong>' + MOD_01_CORE_UTILS.escapeHtmlSafe(picked.map(function (c) { return c.ConceptTitle; }).join(' vs ')) + '</strong></p>' +
            '<div id="t1CompareCardsOut" class="code-box" style="max-height:380px;min-height:120px;">Đang gọi AI (tầng SMART) phân tích so sánh trực tiếp ' + picked.length + ' phương pháp...</div>',
          buttons: [
            {
              label: 'Copy Kết Quả',
              cls: 'btn btn-primary',
              onClick: function () {
                var t = (document.getElementById('t1CompareCardsOut') && document.getElementById('t1CompareCardsOut').textContent) || '';
                MOD_01_CORE_UTILS.copyPlainText(t, 'Đã copy bảng so sánh kiến thức!');
              }
            },
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ]
        });

        var digest = picked.map(function (c, idx) {
          return 'PHƯƠNG ÁN ' + (idx + 1) + ': ' + c.ConceptTitle + ' (' + (c.CategoryCode || '') + ')\n' +
            '- Tóm tắt: ' + String(c.CoreSummary3Bullets || '').substring(0, 480) + '\n' +
            '- Các bước: ' + String(c.SopSteps || '').substring(0, 400);
        }).join('\n\n===\n\n');

        var prompt = [
          'Bạn là chuyên gia kiến trúc hệ thống tư vấn cho người KHÔNG BIẾT CODE (Low-Tech, chỉ dùng Gemini Pro + hạ tầng 0 đồng, ưu tiên EdTech EMI/CLIL).',
          'Hãy so sánh trực tiếp ' + picked.length + ' phương án/thẻ kiến thức sau bằng tiếng Việt thuần sạch (không dùng dấu ** trang trí thừa):',
          '1. ĐIỂM GIỐNG NHAU CỐT LÕI.',
          '2. ĐIỂM KHÁC NHAU QUAN TRỌNG (độ phức tạp kỹ thuật, chi phí API/hạ tầng, độ nhẹ máy).',
          '3. CHỐT PHƯƠNG ÁN SỐ #1: Với người không biết code muốn làm nhanh và 0 đồng thì NÊN CHỌN phương án nào? Vì sao?',
          '4. CÁCH KẾT HỢP (nếu có thể lấy điểm hay của cả hai).',
          '\nDỮ LIỆU SO SÁNH:\n' + digest
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 1800, prompt: prompt }).then(function (res) {
          var box = document.getElementById('t1CompareCardsOut');
          if (box) box.textContent = res.text;
        }).catch(function (err) {
          var box = document.getElementById('t1CompareCardsOut');
          if (box) box.textContent = 'Lỗi AI so sánh: ' + err.message;
        });
      }

      /* Ban Do Lo Hong Kien Thuc (9 Dai Chu De — Chi ro chu de nao moi doc ly thuyet, chua thuc hanh!) */
      function openKnowledgeGapMapModal() {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var rowsHtml = MOD_00_CONFIG.CATEGORIES.map(function (cat) {
          var inCat = state.allCards.filter(function (c) { return c.CategoryCode === cat.code; });
          var tot = inCat.length;
          var done = inCat.filter(function (c) { return c.PracticeStatus === 'PRACTICED' || c.PracticeStatus === 'APPLIED_MMO'; }).length;
          var pct = tot > 0 ? Math.round((done / tot) * 100) : 0;
          var isGap = (tot > 0 && done === 0);
          var barColor = tot === 0 ? '#cbd5e1' : (pct >= 60 ? '#059669' : (done > 0 ? '#2563eb' : '#dc2626'));
          var statusNote = tot === 0 ? 'Chưa có bài' : (done === 0 ? ('LỖ HỔNG (0/' + tot + ')') : (done + '/' + tot + ' (' + pct + '%)'));

          return '<div class="t1-gap-row">' +
            '<div style="font-weight:700;color:' + (isGap ? '#b91c1c' : 'var(--text-main)') + ';">' + esc(cat.shortName || cat.name) + '</div>' +
            '<div class="t1-book-prog-track"><div class="t1-book-prog-fill" style="width:' + (tot === 0 ? 0 : Math.max(4, pct)) + '%;background:' + barColor + ';"></div></div>' +
            '<div style="font-size:11px;font-weight:700;color:' + barColor + ';text-align:right;">' + statusNote + '</div>' +
            '<button type="button" class="btn" data-gap-cat="' + esc(cat.code) + '" style="padding:3px 7px;font-size:11px;"' + (tot === 0 ? ' disabled' : '') + '>Học Ngay</button>' +
          '</div>';
        }).join('');

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Bản Đồ Lỗ Hổng Kiến Thức (9 Đại Chủ Đề)',
          bodyHtml:
            '<p class="muted" style="margin-top:0;">Các chủ đề tô <strong style="color:#dc2626;">đỏ (LỖ HỔNG)</strong> là những mảng bạn đã nạp bài đọc lý thuyết nhưng chưa có bài nào ở mức <strong>Đã thực hành</strong>. Bấm <strong>Học Ngay</strong> để nhảy thẳng tới chủ đề đó!</p>' +
            rowsHtml,
          buttons: [{ label: 'Đóng', cls: 'btn btn-primary', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
        });

        setTimeout(function () {
          var btns = document.querySelectorAll('[data-gap-cat]');
          for (var i = 0; i < btns.length; i++) {
            btns[i].onclick = function () {
              state.categoryFilter = this.getAttribute('data-gap-cat');
              state.bookshelfMode = false;
              state.page = 1;
              MOD_01_CORE_UTILS.AppModal.close();
              render();
            };
          }
        }, 40);
      }

      /* Render Ke Sach Truc Quan (Bookshelf View) voi thanh % tien do da doc tung cuon PDF / Nguon lon */
      function buildBookshelfViewHtml(latestBatchId) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var bookMap = {};
        var bookOrder = [];

        state.allCards.forEach(function (c) {
          var key = normalizeBookSourceName(c.SourceTitle || c.SourceType || 'Nguồn khác');
          if (!bookMap[key]) {
            bookMap[key] = { title: key, total: 0, done: 0, newCnt: 0, assetsCnt: 0 };
            bookOrder.push(key);
          }
          bookMap[key].total++;
          if (c.PracticeStatus === 'PRACTICED' || c.PracticeStatus === 'APPLIED_MMO') bookMap[key].done++;
          if (latestBatchId && c.BatchId === latestBatchId) bookMap[key].newCnt++;
          bookMap[key].assetsCnt += getCardAssets(c).length;
        });

        if (bookOrder.length === 0) {
          return '<div class="state-box"><p>Kệ sách đang trống — bấm <strong>+ Nạp Tài Liệu</strong> để thêm cuốn sách đầu tiên!</p></div>';
        }

        bookOrder.sort(function (a, b) { return bookMap[b].total - bookMap[a].total; });

        var cardsHtml = bookOrder.map(function (k) {
          var b = bookMap[k];
          var pct = b.total > 0 ? Math.round((b.done / b.total) * 100) : 0;
          return '<div class="t1-book-card ' + (pct === 100 ? 'done-book' : '') + '">' +
            '<div style="font-weight:800;font-size:13px;word-break:break-word;">' +
              esc(b.title) +
              (b.newCnt > 0 ? ' <span class="cat-chip-new">+' + b.newCnt + ' MỚI</span>' : '') +
            '</div>' +
            '<div class="muted" style="font-size:11.5px;">Tiến độ: <strong>' + b.done + '/' + b.total + ' phần (' + pct + '%)</strong>' + (b.assetsCnt > 0 ? (' | ' + b.assetsCnt + ' Code/Prompt') : '') + '</div>' +
            '<div class="t1-book-prog-track"><div class="t1-book-prog-fill" style="width:' + pct + '%;"></div></div>' +
            '<div style="display:flex;gap:5px;margin-top:2px;">' +
              '<button type="button" class="btn btn-primary" data-bs-open="' + esc(b.title) + '" style="flex:1;justify-content:center;padding:4px 7px;font-size:11px;">Mở Đọc (' + b.total + ')</button>' +
              '<button type="button" class="btn btn-green" data-bs-synth="' + esc(b.title) + '" style="padding:4px 7px;font-size:11px;">Tổng Hợp</button>' +
            '</div>' +
          '</div>';
        }).join('');

        return '<div class="t1-bookshelf-grid">' + cardsHtml + '</div>';
      }

      /* Render Muc Luc Nhay Nhanh Theo Chuong Sach PDF (Part 1, Part 2, Part 3...) khi da chon 1 cuon sach */
      function renderPartJumpStripIfBookSelected(cardsOfBook) {
        var strip = document.getElementById('tab1PartJumpStrip');
        if (!strip) return;
        if (state.bookSourceFilter === 'ALL' || !cardsOfBook || cardsOfBook.length < 2) {
          strip.classList.remove('visible');
          strip.innerHTML = '';
          return;
        }
        strip.classList.add('visible');
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var pills = cardsOfBook.slice(0, 40).map(function (c, idx) {
          var pNum = extractPartNumber(c);
          var lbl = pNum < 9999 ? ('P' + pNum) : ('#' + (idx + 1));
          var isAct = c.CardUUID === state.selectedId;
          var isDone = (c.PracticeStatus === 'PRACTICED' || c.PracticeStatus === 'APPLIED_MMO');
          return '<button type="button" class="t1-part-pill ' + (isDone ? 'done ' : '') + (isAct ? 'active' : '') + '" data-jump-part-id="' + esc(c.CardUUID) + '" title="' + esc(c.ConceptTitle || '') + '">' + lbl + (isDone ? ' ✓' : '') + '</button>';
        }).join('');
        strip.innerHTML = '<strong style="color:#1e40af;margin-right:4px;">Mục lục sách (' + cardsOfBook.length + ' phần):</strong>' + pills;

        var pBtns = strip.querySelectorAll('[data-jump-part-id]');
        for (var i = 0; i < pBtns.length; i++) {
          pBtns[i].onclick = function () {
            var cid = this.getAttribute('data-jump-part-id');
            state.selectedId = cid;
            // Jump to page containing this card
            var idxInFlt = state.filteredCards.findIndex(function (x) { return x.CardUUID === cid; });
            if (idxInFlt !== -1) state.page = Math.floor(idxInFlt / MOD_00_CONFIG.PAGE_SIZE) + 1;
            render();
          };
        }
      }

      /* Loc trung dong khi gop cam nang (Smart Dedup Lines — giu nguyen 100% thu tu & ma nguon) */
      function dedupMergedLines(textBlock) {
        var lines = String(textBlock || '').split(/\r?\n/);
        var seen = {};
        var out = [];
        for (var i = 0; i < lines.length; i++) {
          var ln = lines[i];
          var norm = ln.toLowerCase().replace(/^[-*•\d.)\s]+/, '').replace(/\s+/g, ' ').trim();
          if (norm.length >= 16) {
            if (seen[norm]) continue;
            seen[norm] = true;
          }
          out.push(ln);
        }
        return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
      }

      function formatStatusVi(st) {
        if (st === 'APPLIED_MMO') return 'Đã ra sản phẩm';
        if (st === 'PRACTICED') return 'Đã thực hành';
        return 'Chưa làm';
      }

      /* Goi y 1-Click "Hoc Tiep Hom Nay": uu tien the Chua lam moi nhat & co san Vu Khi Code/Prompt */
      function pickNextStudyCard(cardsList) {
        var list = Array.isArray(cardsList) ? cardsList : state.allCards;
        if (!list || list.length === 0) return null;
        var todo = list.filter(function (c) { return (c.PracticeStatus || 'NEW') === 'NEW'; });
        var pool = todo.length > 0 ? todo : list;
        var scored = pool.slice().sort(function (a, b) {
          var aAssets = getCardAssets(a).length > 0 ? 1 : 0;
          var bAssets = getCardAssets(b).length > 0 ? 1 : 0;
          if (bAssets !== aAssets) return bAssets - aAssets;
          return String(b.UpdatedAt || b.CreatedAt || '').localeCompare(String(a.UpdatedAt || a.CreatedAt || ''));
        });
        return scored[0] || null;
      }

      /* Tu Kiem Tra Hieu Bai 30 Giay ngay trong the */
      function runQuickQuiz30s(card) {
        var box = document.getElementById('tab1Quiz30sBox');
        if (!box) return;
        box.classList.add('open');
        box.textContent = 'Đang tạo 1 câu hỏi tình huống thực tế 30 giây từ bài "' + (card.ConceptTitle || '') + '"...';
        var prompt = [
          'Bạn là gia sư thực chiến cho người không biết code. Dựa trên bài học sau:',
          '- Tiêu đề: ' + (card.ConceptTitle || ''),
          '- Tóm tắt: ' + String(card.CoreSummary3Bullets || '').substring(0, 600),
          '\nHãy viết cực ngắn gọn (tiếng Việt thuần sạch, không dùng dấu ** thừa):',
          '1. CÂU HỎI TÌNH HUỐNG 30 GIÂY (1 câu hỏi trắc nghiệm A/B/C thực tế để kiểm tra xem người học đã hiểu bản chất chưa).',
          '2. ĐÁP ÁN & GIẢI THÍCH NGẮN (2 dòng để tự đối chiếu sau khi suy nghĩ).'
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'FAST', maxTokens: 500, prompt: prompt }).then(function (res) {
          box.textContent = '=== TỰ KIỂM TRA HIỂU BÀI 30 GIÂY ===\n' + res.text;
        }).catch(function (err) {
          box.textContent = 'Không gọi được AI (' + err.message + '). Tự hỏi nhanh: Bạn sẽ áp dụng 1 ý nào trong bài này vào công việc trong 10 phút tới?';
        });
      }

      function render() {
        var listEl = document.getElementById('tab1ListContainer');
        var detailEl = document.getElementById('tab1DetailContainer');
        var countBadge = document.getElementById('tab1CountBadge');
        var pageInfo = document.getElementById('tab1PageInfo');
        if (!listEl || !detailEl) return;

        var latestBatchId = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.LAST_IMPORT_BATCH_ID, '');
        renderCategoryChips(latestBatchId);
        renderBookSourceFilterDropdown(latestBatchId);

        // Update filter toggle button styles
        var btnNewOnly = document.getElementById('btnTab1FilterNewOnly');
        if (btnNewOnly) btnNewOnly.className = state.onlyNewBatch ? 'btn btn-red' : 'btn';
        var btnGrp = document.getElementById('btnTab1GroupBySource');
        if (btnGrp) {
          btnGrp.className = state.groupBySource ? 'btn btn-primary' : 'btn';
          btnGrp.textContent = state.groupBySource ? 'Gom Theo Sách: BẬT' : 'Gom Theo Sách: TẮT';
        }

        state.filteredCards = state.allCards.filter(function (c) {
          if (state.onlyNewBatch && (!latestBatchId || c.BatchId !== latestBatchId)) return false;
          if (state.categoryFilter !== 'ALL' && c.CategoryCode !== state.categoryFilter) return false;
          if (state.sourceFilter !== 'ALL' && String(c.SourceType || '').toUpperCase().indexOf(state.sourceFilter) === -1) return false;
          if (state.statusFilter !== 'ALL' && (c.PracticeStatus || 'NEW') !== state.statusFilter) return false;
          if (state.bookSourceFilter !== 'ALL' && normalizeBookSourceName(c.SourceTitle || c.SourceType || '') !== state.bookSourceFilter) return false;
          if (state.searchQuery) {
            var hay = (
              String(c.ConceptTitle || '') + ' ' +
              String(c.SourceTitle || '') + ' ' +
              String(c.CoreSummary3Bullets || '') + ' ' +
              String(c.SopSteps || '') + ' ' +
              String(c.ExtractedAssetsJson || '') + ' ' +
              String(c.UserNote || '') + ' ' +
              String(c.Pillar1_VibeCode || '') + ' ' +
              String(c.Pillar2_SingleAgent || '') + ' ' +
              String(c.Pillar3_VirtualOffice || '') + ' ' +
              String(c.Pillar4_PitfallAndLab || '') + ' ' +
              String(c.RawSourcePreview || '').substring(0, 6000)
            ).toLowerCase();
            if (hay.indexOf(state.searchQuery) === -1) return false;
          }
          return true;
        });

        // Khi chon 1 cuon sach PDF cu the -> TU DONG sap xep chuan thu tu Part 1 -> Part 2 -> Part 3...
        if (state.bookSourceFilter !== 'ALL') {
          state.filteredCards.sort(function (a, b) {
            var pa = extractPartNumber(a), pb = extractPartNumber(b);
            if (pa !== pb) return pa - pb;
            return String(a.CreatedAt || '').localeCompare(String(b.CreatedAt || ''));
          });
        }
        renderPartJumpStripIfBookSelected(state.filteredCards);

        countBadge.textContent = state.filteredCards.length + ' bài';
        var elKpiTot = document.getElementById('tab1KpiTotal');
        var elKpiPr = document.getElementById('tab1KpiPracticed');
        var elKpiMm = document.getElementById('tab1KpiMmo');
        if (elKpiTot) elKpiTot.textContent = String(state.allCards.length);
        if (elKpiPr) elKpiPr.textContent = String(state.allCards.filter(function (x) { return x.PracticeStatus === 'PRACTICED'; }).length);
        if (elKpiMm) elKpiMm.textContent = String(state.allCards.filter(function (x) { return x.PracticeStatus === 'APPLIED_MMO'; }).length);
        updateMergeBar();

        var totalPages = Math.max(1, Math.ceil(state.filteredCards.length / MOD_00_CONFIG.PAGE_SIZE));
        if (state.page > totalPages) state.page = totalPages;
        pageInfo.textContent = 'Trang ' + state.page + '/' + totalPages;
        document.getElementById('btnTab1Prev').disabled = (state.page <= 1);
        document.getElementById('btnTab1Next').disabled = (state.page >= totalPages);

        if (state.filteredCards.length === 0) {
          listEl.innerHTML = '<div class="state-box"><p>Chưa có thẻ nào phù hợp bộ lọc' + (state.onlyNewBatch ? ' (chưa có thẻ NEW ở mục này).' : '.') + '</p></div>';
          detailEl.innerHTML =
            '<div class="state-box">' +
            '<h4>PHẦN 2: XƯỞNG HÀNH ĐỘNG THỰC TẾ</h4>' +
            '<p>Bấm nút <strong>+ Nạp PDF / Tài Liệu</strong> phía trên (hoặc bỏ lọc <strong>Chỉ xem NEW</strong>) để chọn 1 thẻ và kích hoạt các nút <strong>1-Click Áp Dụng Thực Tiễn</strong>.</p>' +
            '<button type="button" class="btn btn-primary" onclick="VAM_APP.openConceptImportModal()">+ Nạp PDF / Tài Liệu Ngay</button>' +
            '</div>';
          updateTab1StepperUI(null);
          return;
        }

        var start = (state.page - 1) * MOD_00_CONFIG.PAGE_SIZE;
        var pageItems = state.filteredCards.slice(start, start + MOD_00_CONFIG.PAGE_SIZE);

        if (!state.selectedId || !state.filteredCards.some(function (x) { return x.CardUUID === state.selectedId; })) {
          state.selectedId = pageItems[0].CardUUID;
          state.showRawSource = false;
        }

        /* Render PHAN 1 List (Ho tro Gom Theo Nguon cho quy mo 100+ tai lieu, KHONG xa tran text tho!) */
        function buildSingleCardRowHtml(item) {
          var cls = item.CardUUID === state.selectedId ? 'list-item selected' : 'list-item';
          var stBadge = item.PracticeStatus === 'APPLIED_MMO' ? 'badge-green' : (item.PracticeStatus === 'PRACTICED' ? 'badge-blue' : '');
          var isChk = Boolean(state.checkedIds[item.CardUUID]);
          var isNewBatch = Boolean(latestBatchId && item.BatchId && item.BatchId === latestBatchId);
          var ind = detectCardAssetIndicators(item);
          var prac = classifyCardPracticality(item);
          var pNum = extractPartNumber(item);
          var partPrefix = (state.bookSourceFilter !== 'ALL' && pNum < 9999) ? ('<span class="badge" style="background:#0f172a;color:#fde68a;margin-right:3px;">P' + pNum + '</span>') : '';

          var assetPills = '';
          if (ind.hasPrompt) assetPills += '<span class="t1-asset-pill t1-ap-prompt">Prompt</span>';
          if (ind.hasCode) assetPills += '<span class="t1-asset-pill t1-ap-code">Code</span>';
          if (ind.hasGithub) assetPills += '<span class="t1-asset-pill t1-ap-gh">GitHub</span>';
          if (ind.hasSop) assetPills += '<span class="t1-asset-pill t1-ap-sop">SOP</span>';

          return '<div class="' + cls + '" data-card-id="' + MOD_01_CORE_UTILS.escapeHtmlSafe(item.CardUUID) + '">' +
            '<div class="list-item-row">' +
              '<input type="checkbox" class="tab1-merge-chk" data-chk-id="' + MOD_01_CORE_UTILS.escapeHtmlSafe(item.CardUUID) + '"' + (isChk ? ' checked' : '') + ' style="margin-top:3px;">' +
              '<div style="flex:1;min-width:0;">' +
                '<div style="font-weight:700;font-size:13px;">' +
                  partPrefix +
                  (isNewBatch ? '<span class="badge-new-hot">MỚI</span>' : '') +
                  '<span class="st-dot st-dot-' + MOD_01_CORE_UTILS.escapeHtmlSafe(item.PracticeStatus || 'NEW') + '"></span>' +
                  highlightSearchPlain(item.ConceptTitle || 'Không tiêu đề', state.searchQuery) +
                '</div>' +
                '<div class="muted" style="margin-top:4px;display:flex;flex-wrap:wrap;gap:3px;align-items:center;">' +
                  '<span class="badge">' + MOD_01_CORE_UTILS.escapeHtmlSafe(item.CategoryCode || 'CAT_09') + '</span>' +
                  '<span class="badge ' + stBadge + '">' + MOD_01_CORE_UTILS.escapeHtmlSafe(formatStatusVi(item.PracticeStatus || 'NEW')) + '</span>' +
                  '<span class="t1-prac-badge ' + prac.cls + '">' + prac.label + '</span>' +
                  assetPills +
                '</div>' +
                '<div class="muted" style="margin-top:2px;font-size:11px;">Nguồn: ' + highlightSearchPlain(String(item.SourceTitle || item.SourceType || 'Thủ công').substring(0, 42), state.searchQuery) + '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
        }

        var btnBs = document.getElementById('btnTab1ToggleBookshelf');
        if (btnBs) {
          btnBs.className = state.bookshelfMode ? 'btn btn-primary' : 'btn';
          btnBs.textContent = state.bookshelfMode ? 'Đang Xem: Kệ Sách' : 'Kệ Sách';
        }

        var listHtml = '';
        if (state.bookshelfMode) {
          listHtml = buildBookshelfViewHtml(latestBatchId);
        } else if (state.groupBySource) {
          var groupOrder = [];
          var groupMap = {};
          for (var gi = 0; gi < pageItems.length; gi++) {
            var it = pageItems[gi];
            var srcKey = normalizeBookSourceName(it.SourceTitle || it.SourceType || 'Nguồn khác');
            if (!groupMap[srcKey]) {
              groupMap[srcKey] = { title: srcKey, type: it.SourceType || 'MANUAL', items: [], newCount: 0 };
              groupOrder.push(srcKey);
            }
            groupMap[srcKey].items.push(it);
            if (latestBatchId && it.BatchId === latestBatchId) groupMap[srcKey].newCount++;
          }

          for (var g = 0; g < groupOrder.length; g++) {
            var grp = groupMap[groupOrder[g]];
            var idsCsv = grp.items.map(function (x) { return x.CardUUID; }).join(',');
            listHtml +=
              '<div class="src-group-head">' +
                '<span style="word-break:break-word;">Nguồn: ' + MOD_01_CORE_UTILS.escapeHtmlSafe(grp.title) +
                  ' (' + grp.items.length + ')' +
                  (grp.newCount > 0 ? ' <span class="cat-chip-new">+' + grp.newCount + ' NEW</span>' : '') +
                '</span>' +
                '<div style="display:flex;gap:4px;">' +
                  '<button type="button" class="btn btn-green tab1-synth-group" data-synth-key="' + MOD_01_CORE_UTILS.escapeHtmlSafe(grp.title) + '" style="padding:2px 6px;font-size:10px;">Tổng Hợp Nguồn</button>' +
                  '<button type="button" class="btn tab1-pick-group" data-grp-ids="' + MOD_01_CORE_UTILS.escapeHtmlSafe(idsCsv) + '" style="padding:2px 6px;font-size:10px;">Chọn gộp</button>' +
                '</div>' +
              '</div>';
            for (var k = 0; k < grp.items.length; k++) {
              listHtml += buildSingleCardRowHtml(grp.items[k]);
            }
          }
        } else {
          for (var i = 0; i < pageItems.length; i++) {
            listHtml += buildSingleCardRowHtml(pageItems[i]);
          }
        }
        listEl.innerHTML = listHtml;

        if (state.bookshelfMode) {
          var bsOpenBtns = listEl.querySelectorAll('[data-bs-open]');
          for (var bo = 0; bo < bsOpenBtns.length; bo++) {
            bsOpenBtns[bo].onclick = function () {
              state.bookSourceFilter = this.getAttribute('data-bs-open');
              state.bookshelfMode = false;
              state.page = 1;
              var bSel = document.getElementById('tab1BookSourceFilter');
              if (bSel) bSel.value = state.bookSourceFilter;
              render();
            };
          }
          var bsSynthBtns = listEl.querySelectorAll('[data-bs-synth]');
          for (var bs = 0; bs < bsSynthBtns.length; bs++) {
            bsSynthBtns[bs].onclick = function () {
              openSourceSynthesisModal(this.getAttribute('data-bs-synth'));
            };
          }
        }

        // Bind checkboxes, group pickers & item clicks
        var chks = listEl.querySelectorAll('.tab1-merge-chk');
        for (var ci = 0; ci < chks.length; ci++) {
          chks[ci].onclick = function (ev) {
            ev.stopPropagation();
            var cid = this.getAttribute('data-chk-id');
            if (this.checked) state.checkedIds[cid] = true;
            else delete state.checkedIds[cid];
            updateMergeBar();
          };
        }

        var grpBtns = listEl.querySelectorAll('.tab1-pick-group');
        for (var gp = 0; gp < grpBtns.length; gp++) {
          grpBtns[gp].onclick = function () {
            var arr = String(this.getAttribute('data-grp-ids') || '').split(',').filter(Boolean);
            for (var x = 0; x < arr.length; x++) state.checkedIds[arr[x]] = true;
            render();
          };
        }

        var synthBtns = listEl.querySelectorAll('.tab1-synth-group');
        for (var sy = 0; sy < synthBtns.length; sy++) {
          synthBtns[sy].onclick = function () {
            openSourceSynthesisModal(this.getAttribute('data-synth-key'));
          };
        }

        var itemsDom = listEl.querySelectorAll('.list-item');
        for (var j = 0; j < itemsDom.length; j++) {
          itemsDom[j].onclick = function () {
            var nextId = this.getAttribute('data-card-id');
            if (nextId !== state.selectedId) {
              state.selectedId = nextId;
              state.showRawSource = false;
              stopLabTimer();
            }
            // Neu dang phong to Phan 1 ma nguoi dung bam chon 1 the -> tu chuyen ve Song Song de xem Phan 2 ngay!
            if (state.viewMode === 'full_left') {
              applySplitLayout('split', state.splitRatio);
            }
            render();
          };
        }

        /* Render PHAN 2: XUONG HANH DONG THUC TE (ACTION STUDIO) */
        var activeCard = state.filteredCards.find(function (x) { return x.CardUUID === state.selectedId; });
        updateTab1StepperUI(activeCard);
        if (!activeCard) return;

        var isCardNew = Boolean(latestBatchId && activeCard.BatchId && activeCard.BatchId === latestBatchId);
        var assets = getCardAssets(activeCard);
        var platforms = detectCardPlatforms(activeCard);
        var ghUrls = extractGithubUrlsFromCard(activeCard);

        var platformPillsHtml = platforms.map(function (p) {
          return '<div class="tool-pill"><strong>' + MOD_01_CORE_UTILS.escapeHtmlSafe(p.name) +
            '</strong> <span>— ' + MOD_01_CORE_UTILS.escapeHtmlSafe(p.where) + '</span></div>';
        }).join('');

        var assetsHtml = '';
        if (assets.length > 0) {
          assetsHtml += '<div class="section-block"><div class="section-label">4. Hộp Vũ Khí Code / System Prompt (Bảo toàn 100% định dạng gốc — Copy 1-Click)</div>';
          for (var a = 0; a < assets.length; a++) {
            assetsHtml +=
              '<div class="code-box" style="margin-bottom:8px;">' +
                '<button type="button" class="code-copy-btn" data-copy-idx="' + a + '">Copy 1-Click</button>' +
                MOD_01_CORE_UTILS.escapeHtmlSafe(assets[a]) +
              '</div>';
          }
          assetsHtml += '</div>';
        }

        var subContentMap = {
          p1: activeCard.Pillar1_VibeCode || '(Chưa có ghi chú Vibe Code SOP cho thẻ này.)',
          p2: activeCard.Pillar2_SingleAgent || '(Chưa có hướng dẫn ứng dụng cho Single AI Agent.)',
          p3: activeCard.Pillar3_VirtualOffice || '(Chưa có hướng dẫn phối hợp trong Văn Phòng Ảo Multi-Agent.)',
          p4: activeCard.Pillar4_PitfallAndLab || '(Chưa có bài Lab 10 phút — bạn vẫn có thể bấm đồng hồ bên trên để thực hành ngay.)'
        };

        var labTimerHtml = state.activeSubtab === 'p4'
          ? '<div class="lab-timer-bar">' +
              '<span style="font-weight:700;font-size:12px;">Lab 10-Min Timer (Đồng Hồ Thực Hành):</span>' +
              '<span id="labClockDisplay" class="lab-timer-clock">' + formatClock(state.labTimerSec) + '</span>' +
              '<button type="button" class="btn btn-primary" id="btnLabStart" style="padding:4px 9px;">' + (state.labTimerId ? 'Pause (Tạm Dừng)' : 'Start Lab (Bắt Đầu)') + '</button>' +
              '<button type="button" class="btn" id="btnLabReset" style="padding:4px 9px;">Reset 10:00</button>' +
            '</div>'
          : '';

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var dTab = state.activeDetailTab || 'read';
        var firstTakeaway = String(activeCard.CoreSummary3Bullets || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean)[0] || 'Chọn tab bên dưới để đọc nhanh hoặc thực hành 1-Click.';
        var statusVi = formatStatusVi(activeCard.PracticeStatus || 'NEW');

        var dPaneHtml = '';
        var cardPrac = classifyCardPracticality(activeCard);
        var cardAllUrls = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls(
          String(activeCard.CoreSummary3Bullets || '') + ' ' + String(activeCard.SopSteps || '') + ' ' + String(activeCard.RawSourcePreview || '') + ' ' + String(activeCard.SourceUrl || '')
        );
        if (dTab === 'read') {
          dPaneHtml =
            MOD_01_CORE_UTILS.LinkHighlighter.renderQuickLinkStripHtml(cardAllUrls, activeCard.SourceTitle || 'Tab1') +
            '<div class="t1-step-card">' +
              '<div class="section-label">1. Ý Chính Cốt Lõi &amp; Sơ Đồ Luồng (Di chuột vào chữ gạch chấm xanh để xem giải thích thuật ngữ)</div>' +
              '<div style="white-space:pre-wrap;font-size:13px;">' + renderRichLearningHtml(activeCard.CoreSummary3Bullets || '(Chưa có tóm tắt)', state.searchQuery) + '</div>' +
              (activeCard.FlowAscii ? '<div class="flow-ascii-box">' + esc(activeCard.FlowAscii) + '</div>' : '') +
            '</div>' +
            '<div class="t1-step-card green">' +
              '<div class="section-label">2. Các Bước Thực Hiện Thực Tế</div>' +
              '<div style="white-space:pre-wrap;font-size:13px;">' + renderRichLearningHtml(activeCard.SopSteps || '(Chưa có từng bước — bấm sang tab "2. Làm Ngay 1-Click" để nhờ Gemini Pro hướng dẫn A–Z.)', state.searchQuery) + '</div>' +
            '</div>' +
            '<div class="section-block">' +
              '<div class="section-label">3. Công Cụ / Nền Tảng Cần Dùng</div>' +
              '<div class="tool-badges-row">' + platformPillsHtml + '</div>' +
            '</div>';
        } else if (dTab === 'action') {
          dPaneHtml =
            '<div class="section-block" id="tab1OneClickAnchor">' +
              '<div class="section-label">Khu Làm Ngay 1-Click (Biến Kiến Thức Thành Kết Quả)</div>' +
              '<div class="action-1click-grid">' +
                '<div class="action-1click-card highlight">' +
                  '<div>' +
                    '<div class="action-card-title">1-Click Chạy Trên Gemini Pro</div>' +
                    '<div class="action-card-meta">Tự đóng gói lệnh A–Z (kèm cách thay Claude) -&gt; Copy sẵn &amp; mở gemini.google.com!</div>' +
                  '</div>' +
                  '<button type="button" class="btn btn-primary" id="btnOneClickGemini" style="width:100%;justify-content:center;">Copy Lệnh &amp; Mở Gemini Pro</button>' +
                '</div>' +
                '<div class="action-1click-card mmo-hl">' +
                  '<div>' +
                    '<div class="action-card-title">1-Click Gửi Sang Xưởng MMO</div>' +
                    '<div class="action-card-meta">Biến bài học này thành dự án MMO (EMI/CLIL) ở Tab 5 và đánh dấu Đã ra sản phẩm.</div>' +
                  '</div>' +
                  '<button type="button" class="btn btn-green" id="btnSendToMmo" style="width:100%;justify-content:center;">Gửi Sang Xưởng MMO (Tab 5)</button>' +
                '</div>' +
                '<div class="action-1click-card">' +
                  '<div>' +
                    '<div class="action-card-title">Giải Ngố &amp; Tự Kiểm Tra 30 Giây</div>' +
                    '<div class="action-card-meta">Dịch thuật ngữ sang ví dụ đời thường hoặc làm 1 câu hỏi nhanh 30 giây để nhớ lâu.</div>' +
                  '</div>' +
                  '<div style="display:flex;gap:6px;">' +
                    '<button type="button" class="btn" id="btnExplainSimple" style="flex:1;justify-content:center;">Giải Ngố AI</button>' +
                    '<button type="button" class="btn btn-primary" id="btnTab1QuickQuiz" style="flex:1;justify-content:center;">Hỏi Nhanh 30s</button>' +
                  '</div>' +
                '</div>' +
                '<div class="action-1click-card">' +
                  '<div>' +
                    '<div class="action-card-title">' + (ghUrls.length > 0 ? ('Mổ ' + ghUrls.length + ' Link GitHub Trong Bài') : 'Cất Vào Kho Vũ Khí (Tab 6)') + '</div>' +
                    '<div class="action-card-meta">' + (ghUrls.length > 0 ? 'Phát hiện link GitHub -&gt; đẩy thẳng sang Phòng Mổ Tab 3!' : 'Lưu nhanh Prompt/Các bước làm sang Kho Vũ Khí Copy 1-Click.') + '</div>' +
                  '</div>' +
                  '<div style="display:flex;gap:6px;">' +
                    (ghUrls.length > 0 ? '<button type="button" class="btn btn-primary" id="btnOneClickSendRepo" style="flex:1;justify-content:center;">Mổ Repo (Tab 3)</button>' : '') +
                    '<button type="button" class="btn" id="btnOneClickSaveVault" style="flex:1;justify-content:center;">Lưu Kho Tab 6</button>' +
                  '</div>' +
                '</div>' +
                '<div class="action-1click-card" style="border-color:#93c5fd;background:#eff6ff;">' +
                  '<div>' +
                    '<div class="action-card-title">Đẻ Ra Mini-Lab 10 Phút (Gemini Pro)</div>' +
                    '<div class="action-card-meta">Tự soạn bài tập thực hành 10 phút kèm dữ liệu mẫu đầu vào &amp; kết quả kỳ vọng để làm ra sản phẩm thật.</div>' +
                  '</div>' +
                  '<button type="button" class="btn btn-primary" id="btnTab1MiniLab10" style="width:100%;justify-content:center;">Tạo Mini-Lab 10 Phút</button>' +
                '</div>' +
                '<div class="action-1click-card" style="border-color:#c4b5fd;background:#faf5ff;">' +
                  '<div>' +
                    '<div class="action-card-title">Biến Thành Prompt Vẽ Sơ Đồ / Infographic</div>' +
                    '<div class="action-card-meta">Xuất sẵn câu lệnh vẽ Infographic hiện đại, Mindmap hoặc Manga đen trắng (Line-Art) để dạy học &amp; ghi nhớ.</div>' +
                  '</div>' +
                  '<button type="button" class="btn btn-primary" id="btnTab1InfographicPrompt" style="width:100%;justify-content:center;background:#7c3aed;border-color:#7c3aed;">Tạo Prompt Vẽ Sơ Đồ</button>' +
                '</div>' +
              '</div>' +
              '<div id="tab1Quiz30sBox" class="t1-quiz-box"></div>' +
            '</div>' +
            '<div class="section-block">' +
              '<div class="section-label">Đồng Hồ Thực Hành 10 Phút (Làm Xong Nhớ Đổi Trạng Thái Thành "Đã thực hành")</div>' +
              '<div class="lab-timer-bar">' +
                '<span style="font-weight:700;font-size:12px;">Đồng hồ thực hành:</span>' +
                '<span id="labClockDisplay" class="lab-timer-clock">' + formatClock(state.labTimerSec) + '</span>' +
                '<button type="button" class="btn btn-primary" id="btnLabStart" style="padding:4px 10px;">' + (state.labTimerId ? 'Tạm Dừng' : 'Bắt Đầu 10 Phút') + '</button>' +
                '<button type="button" class="btn" id="btnLabReset" style="padding:4px 9px;">Đặt Lại 10:00</button>' +
              '</div>' +
              '<div class="subtab-pane" style="margin-top:6px;">' + esc(activeCard.Pillar4_PitfallAndLab || '(Thực hành: mở Gemini Pro, dán lệnh ở trên và chạy thử ví dụ đầu tiên trong 10 phút!)') + '</div>' +
            '</div>';
        } else if (dTab === 'assets') {
          dPaneHtml =
            (assets.length > 0 ? assetsHtml : '<div class="state-box" style="margin-bottom:10px;"><p>Thẻ này chưa có khối Code/Prompt tách riêng. Bạn có thể bấm sang tab <strong>2. Làm Ngay 1-Click</strong> để dùng Lệnh A–Z trên Gemini Pro.</p></div>') +
            '<div class="section-block" id="tab1PillarBlock">' +
              '<div class="section-label">4 Góc Nhìn Ứng Dụng (Vibe Code / AI Agent / Văn Phòng Ảo / Lưu Ý Bẫy)</div>' +
              '<div class="subtab-bar">' +
                '<button type="button" class="subtab-btn ' + (state.activeSubtab === 'p1' ? 'active' : '') + '" data-sub="p1">Vibe Code</button>' +
                '<button type="button" class="subtab-btn ' + (state.activeSubtab === 'p2' ? 'active' : '') + '" data-sub="p2">AI Agent Đơn</button>' +
                '<button type="button" class="subtab-btn ' + (state.activeSubtab === 'p3' ? 'active' : '') + '" data-sub="p3">Đội Nhóm AI</button>' +
                '<button type="button" class="subtab-btn ' + (state.activeSubtab === 'p4' ? 'active' : '') + '" data-sub="p4">Bẫy &amp; Thực Hành</button>' +
              '</div>' +
              '<div class="subtab-pane">' + renderRichLearningHtml(subContentMap[state.activeSubtab], state.searchQuery) + '</div>' +
            '</div>';
        } else {
          dPaneHtml =
            '<div class="section-block">' +
              '<div class="section-label">Ghi Chú Cá Nhân (Tự Lưu Trên Máy)</div>' +
              '<textarea id="tab1UserNoteArea" class="text-area" rows="4" placeholder="Ghi lại ý tưởng áp dụng riêng của bạn cho bài học này...">' + esc(activeCard.UserNote || '') + '</textarea>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">' +
                '<span class="muted">Mã bài: ' + esc(String(activeCard.CardUUID || '').slice(0, 12)) + '</span>' +
                '<button type="button" class="btn btn-primary" id="btnSaveUserNote">Lưu Ghi Chú</button>' +
              '</div>' +
            '</div>' +
            '<div class="section-block">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                '<div class="section-label" style="margin:0;">Nội Dung Gốc Ban Đầu (Nguyên Văn)</div>' +
                '<button type="button" class="btn" id="btnToggleRawSource" style="padding:3px 9px;font-size:11px;">' + (state.showRawSource ? 'Ẩn Bản Gốc' : 'Mở Bản Gốc') + '</button>' +
              '</div>' +
              (state.showRawSource ? '<div class="code-box" style="max-height:360px;">' + esc(activeCard.RawSourcePreview || '(Trống)') + '</div>' : '<p class="muted" style="margin:0;">Đang ẩn để tiết kiệm bộ nhớ trình duyệt — bấm "Mở Bản Gốc" khi cần đối chiếu nguyên văn.</p>') +
            '</div>';
        }

        detailEl.innerHTML =
          '<div class="card-header">' +
            '<div>' +
              '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">' +
                (isCardNew ? '<span class="badge-new-hot">MỚI</span>' : '') +
                '<span class="badge badge-blue">' + esc(activeCard.CategoryCode || 'CAT_09') + '</span>' +
                '<span class="badge">Nguồn: ' + esc(activeCard.SourceTitle || activeCard.SourceType || 'Thủ công') + '</span>' +
                '<span class="t1-prac-badge ' + cardPrac.cls + '">' + cardPrac.label + '</span>' + (assets.length > 0 ? '<span class="badge badge-green">' + assets.length + ' Code/Prompt</span>' : '') +
              '</div>' +
              '<h2 class="card-title" style="margin-top:6px;">' + esc(activeCard.ConceptTitle) + '</h2>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
              '<select id="tab1PracticeSelect" class="ws-select" style="font-weight:600;">' +
                '<option value="NEW"' + (activeCard.PracticeStatus === 'NEW' ? ' selected' : '') + '>Tiến độ: Chưa làm</option>' +
                '<option value="PRACTICED"' + (activeCard.PracticeStatus === 'PRACTICED' ? ' selected' : '') + '>Tiến độ: Đã thực hành</option>' +
                '<option value="APPLIED_MMO"' + (activeCard.PracticeStatus === 'APPLIED_MMO' ? ' selected' : '') + '>Tiến độ: Đã ra sản phẩm</option>' +
              '</select>' +
              '<button type="button" class="btn" id="btnTogglePart2Full">' + (state.viewMode === 'full_right' ? 'Thu Về 2 Cột' : 'Toàn Màn Hình') + '</button>' +
              '<button type="button" class="btn" id="btnSoftDeleteCard">Xóa</button>' +
            '</div>' +
          '</div>' +

          /* KHUNG TOM TAT 3 GIAY */
          '<div class="t1-summary3s-box">' +
            '<strong>Tóm tắt nhanh (' + esc(statusVi) + '):</strong> ' + esc(firstTakeaway.substring(0, 220)) +
          '</div>' +

          /* 4 TAB CON GON SACH — CHI RENDER 1 TAB MOI LUC (GIAM 70% DOM, SIEU NHE RAM!) */
          '<div class="subtab-bar" style="margin-bottom:12px;">' +
            '<button type="button" class="subtab-btn ' + (dTab === 'read' ? 'active' : '') + '" data-t1-dtab="read">1. Đọc Nhanh</button>' +
            '<button type="button" class="subtab-btn ' + (dTab === 'action' ? 'active' : '') + '" data-t1-dtab="action">2. Làm Ngay 1-Click</button>' +
            '<button type="button" class="subtab-btn ' + (dTab === 'assets' ? 'active' : '') + '" data-t1-dtab="assets">3. Code &amp; Prompt (' + assets.length + ')</button>' +
            '<button type="button" class="subtab-btn ' + (dTab === 'notes' ? 'active' : '') + '" data-t1-dtab="notes">4. Ghi Chú &amp; Bản Gốc</button>' +
          '</div>' +

          dPaneHtml;

        // Bind 4 Detail Sub-Tabs
        var dTabBtns = detailEl.querySelectorAll('[data-t1-dtab]');
        for (var dt = 0; dt < dTabBtns.length; dt++) {
          dTabBtns[dt].onclick = function () {
            state.activeDetailTab = this.getAttribute('data-t1-dtab');
            render();
          };
        }

        // Bind Copy buttons (only present in active tab)
        var copyBtns = detailEl.querySelectorAll('.code-copy-btn');
        for (var k = 0; k < copyBtns.length; k++) {
          (function (btn) {
            btn.onclick = function () {
              var idx = Number(btn.getAttribute('data-copy-idx'));
              MOD_01_CORE_UTILS.copyPlainText(assets[idx], 'Đã sao chép nguyên vẹn 100% Code/Prompt!');
            };
          })(copyBtns[k]);
        }

        var subBtns = detailEl.querySelectorAll('.subtab-btn[data-sub]');
        for (var sb = 0; sb < subBtns.length; sb++) {
          subBtns[sb].onclick = function () {
            state.activeSubtab = this.getAttribute('data-sub');
            render();
          };
        }

        var pracSel = document.getElementById('tab1PracticeSelect');
        if (pracSel) {
          pracSel.onchange = function () {
            activeCard.PracticeStatus = pracSel.value;
            MOD_02_STORAGE_ADAPTER.put('knowledge_cards', activeCard).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã cập nhật tiến độ: ' + formatStatusVi(activeCard.PracticeStatus), 'ok');
              reload();
            });
          };
        }

        var btnFull2 = document.getElementById('btnTogglePart2Full');
        if (btnFull2) {
          btnFull2.onclick = function () {
            applySplitLayout(state.viewMode === 'full_right' ? 'split' : 'full_right', state.splitRatio);
            render();
          };
        }

        var btnGem = document.getElementById('btnOneClickGemini');
        if (btnGem) btnGem.onclick = function () { openGeminiProOneClickModal(activeCard, platforms); };
        var btnExp = document.getElementById('btnExplainSimple');
        if (btnExp) btnExp.onclick = function () { openExplainSimpleModal(activeCard); };
        var btnQuiz = document.getElementById('btnTab1QuickQuiz');
        if (btnQuiz) btnQuiz.onclick = function () { runQuickQuiz30s(activeCard); };
        var btnMiniLab = document.getElementById('btnTab1MiniLab10');
        if (btnMiniLab) btnMiniLab.onclick = function () { openMiniLab10MinModal(activeCard); };
        var btnInfoG = document.getElementById('btnTab1InfographicPrompt');
        if (btnInfoG) btnInfoG.onclick = function () { openInfographicPromptModal(activeCard); };

        var t1GhPills = detailEl.querySelectorAll('[data-hl-gh]');
        for (var tg = 0; tg < t1GhPills.length; tg++) {
          t1GhPills[tg].onclick = function (ev) {
            ev.stopPropagation();
            MOD_01_CORE_UTILS.EventBus.emit('SEND_REPO_TO_LAB', { repoText: this.getAttribute('data-hl-gh') });
          };
        }
        var t1ClPills = detailEl.querySelectorAll('[data-hl-clone]');
        for (var tc = 0; tc < t1ClPills.length; tc++) {
          t1ClPills[tc].onclick = function (ev) {
            ev.stopPropagation();
            var u = this.getAttribute('data-hl-clone');
            MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'cloneResourceToDrive', url: u, sourceName: activeCard.ConceptTitle || 'Tab1', sendToPdfQueue: /\.pdf($|\?)|drive\.google\.com/i.test(u) }).then(function (r) {
              MOD_01_CORE_UTILS.AppToast.show(r && r.ok ? ('Đã Clone vào Drive 0F: ' + r.fileName) : ((r && r.error) || 'Không thể Clone link này.'), r && r.ok ? 'ok' : 'warn');
            });
          };
        }
        var btnMmo = document.getElementById('btnSendToMmo');
        if (btnMmo) btnMmo.onclick = function () { sendCardToMmoStudio(activeCard); };
        var btnSendRepo = document.getElementById('btnOneClickSendRepo');
        if (btnSendRepo) {
          btnSendRepo.onclick = function () {
            MOD_01_CORE_UTILS.EventBus.emit('SEND_REPO_TO_LAB', { repoText: ghUrls.join('\n') });
          };
        }
        var btnSaveVault = document.getElementById('btnOneClickSaveVault');
        if (btnSaveVault) btnSaveVault.onclick = function () { saveCardAssetsToTab6Vault(activeCard); };

        var btnRaw = document.getElementById('btnToggleRawSource');
        if (btnRaw) btnRaw.onclick = function () { state.showRawSource = !state.showRawSource; render(); };

        var btnNote = document.getElementById('btnSaveUserNote');
        if (btnNote) {
          btnNote.onclick = function () {
            activeCard.UserNote = document.getElementById('tab1UserNoteArea').value;
            MOD_02_STORAGE_ADAPTER.put('knowledge_cards', activeCard).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã lưu Ghi chú cá nhân!', 'ok');
              reload();
            });
          };
        }

        var btnLabStart = document.getElementById('btnLabStart');
        if (btnLabStart) {
          btnLabStart.onclick = function () {
            if (state.labTimerId) {
              stopLabTimer();
              render();
              return;
            }
            if (state.labTimerSec <= 0) state.labTimerSec = 600;
            state.labTimerId = setInterval(function () {
              state.labTimerSec--;
              var clk = document.getElementById('labClockDisplay');
              if (clk) clk.textContent = formatClock(Math.max(0, state.labTimerSec));
              if (state.labTimerSec <= 0) {
                stopLabTimer();
                MOD_01_CORE_UTILS.AppToast.show('Hoàn thành 10 phút thực hành! Hãy đổi tiến độ sang "Đã thực hành".', 'ok');
                render();
              }
            }, 1000);
            render();
          };
        }

        var btnLabReset = document.getElementById('btnLabReset');
        if (btnLabReset) {
          btnLabReset.onclick = function () {
            stopLabTimer();
            state.labTimerSec = 600;
            render();
          };
        }

        var delBtn = document.getElementById('btnSoftDeleteCard');
        if (delBtn) {
          delBtn.onclick = function () {
            MOD_01_CORE_UTILS.AppModal.confirm(
              'Xác nhận xóa bài học',
              'Bài học này sẽ được ẩn khỏi danh sách (xóa mềm an toàn). Tiếp tục?',
              function () {
                MOD_02_STORAGE_ADAPTER.softDelete('knowledge_cards', activeCard.CardUUID).then(function () {
                  MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'TAB1_DELETE', activeCard.CardUUID);
                  MOD_01_CORE_UTILS.AppToast.show('Đã xóa bài học.', 'ok');
                  reload();
                  MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                });
              }
            );
          };
        }
      }

      function bindToolbar() {
        document.getElementById('btnTab1Prev').onclick = function () {
          if (state.page > 1) { state.page--; render(); }
        };
        document.getElementById('btnTab1Next').onclick = function () {
          state.page++; render();
        };
        document.getElementById('btnTab1ImportConcept').onclick = function () { openConceptImportModal('pdf'); };

        var btnStudyNext = document.getElementById('btnTab1StudyNext');
        if (btnStudyNext) {
          btnStudyNext.onclick = function () {
            var chosen = pickNextStudyCard(state.allCards);
            if (!chosen) return MOD_01_CORE_UTILS.AppToast.show('Kho học tập chưa có bài nào — bấm "+ Nạp Tài Liệu" trước nhé!', 'info');
            state.categoryFilter = 'ALL';
            state.sourceFilter = 'ALL';
            state.statusFilter = 'ALL';
            state.bookSourceFilter = 'ALL';
            state.onlyNewBatch = false;
            state.selectedId = chosen.CardUUID;
            state.activeDetailTab = 'read';
            state.page = 1;
            if (state.viewMode === 'full_left') applySplitLayout('split', state.splitRatio);
            render();
            MOD_01_CORE_UTILS.AppToast.show('Gợi ý học hôm nay: "' + chosen.ConceptTitle + '"!', 'ok');
          };
        }

        var btnAdvFlt = document.getElementById('btnTab1ToggleAdvFilter');
        if (btnAdvFlt) {
          btnAdvFlt.onclick = function () {
            var d = document.getElementById('tab1AdvFilterDrawer');
            var open = d.classList.toggle('open');
            this.textContent = open ? 'Đóng Bộ Lọc ^' : 'Bộ Lọc Nâng Cao v';
          };
        }

        var btnQStrip = document.getElementById('btnTab1ToggleQueueStrip');
        if (btnQStrip) {
          btnQStrip.onclick = function () {
            var s = document.getElementById('tab1QueueAutoStrip');
            if (s) s.classList.toggle('visible');
          };
        }

        var auto0aBtn = document.getElementById('btnTab1AutoRun0A');
        if (auto0aBtn) auto0aBtn.onclick = function () { MOD_10_TECH_DRAWER_PDF.runDirectGeminiAutoQueue(); };

        var pull0bBtn = document.getElementById('btnTab1Pull0B');
        if (pull0bBtn) pull0bBtn.onclick = function () { MOD_10_TECH_DRAWER_PDF.startNotebookLmAutoWatcher(); };

        document.getElementById('btnTab1MergeGuide').onclick = openMergeModal;
        var btnCmpCards = document.getElementById('btnTab1CompareCards');
        if (btnCmpCards) btnCmpCards.onclick = openCompareSelectedCardsModal;
        var btnGapMap = document.getElementById('btnTab1GapMap');
        if (btnGapMap) btnGapMap.onclick = openKnowledgeGapMapModal;
        var btnBsTgl = document.getElementById('btnTab1ToggleBookshelf');
        if (btnBsTgl) {
          btnBsTgl.onclick = function () {
            state.bookshelfMode = !state.bookshelfMode;
            if (state.bookshelfMode) state.bookSourceFilter = 'ALL';
            state.page = 1;
            render();
          };
        }
        document.getElementById('btnTab1ClearMerge').onclick = function () {
          state.checkedIds = {};
          render();
        };

        // Interactive 4-Step Illuminated Stepper Buttons
        var st1 = document.getElementById('t1StepBtn1');
        var st2 = document.getElementById('t1StepBtn2');
        var st3 = document.getElementById('t1StepBtn3');
        var st4 = document.getElementById('t1StepBtn4');
        if (st1) st1.onclick = function () { openConceptImportModal('pdf'); };
        if (st2) st2.onclick = function () {
          state.activeDetailTab = 'read';
          if (state.viewMode === 'full_left') applySplitLayout('split', state.splitRatio);
          render();
        };
        if (st3) st3.onclick = function () {
          state.activeDetailTab = 'action';
          if (state.viewMode === 'full_left') applySplitLayout('split', state.splitRatio);
          render();
        };
        if (st4) st4.onclick = function () {
          openSourceSynthesisModal(state.bookSourceFilter);
        };

        var bookSel = document.getElementById('tab1BookSourceFilter');
        if (bookSel) {
          bookSel.onchange = function () {
            state.bookSourceFilter = this.value;
            state.page = 1;
            render();
          };
        }
        var btnSynthBook = document.getElementById('btnTab1SynthesizeBook');
        if (btnSynthBook) {
          btnSynthBook.onclick = function () {
            openSourceSynthesisModal(state.bookSourceFilter);
          };
        }

        // New Only & Group By Source toggles
        var btnNew = document.getElementById('btnTab1FilterNewOnly');
        if (btnNew) {
          btnNew.onclick = function () {
            state.onlyNewBatch = !state.onlyNewBatch;
            state.page = 1;
            render();
          };
        }
        var btnGrp = document.getElementById('btnTab1GroupBySource');
        if (btnGrp) {
          btnGrp.onclick = function () {
            state.groupBySource = !state.groupBySource;
            render();
          };
        }

        // Split-View Mode Buttons + Range Slider + Draggable Handle
        var savedRatio = Number(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB1_SPLIT_RATIO, '40')) || 40;
        var savedMode = MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB1_VIEW_MODE, 'split') || 'split';
        applySplitLayout(savedMode, savedRatio);

        var bL = document.getElementById('btnTab1ModeFullLeft');
        var bS = document.getElementById('btnTab1ModeSplit');
        var bR = document.getElementById('btnTab1ModeFullRight');
        if (bL) bL.onclick = function () { applySplitLayout('full_left', state.splitRatio); };
        if (bS) bS.onclick = function () { applySplitLayout('split', state.splitRatio); };
        if (bR) bR.onclick = function () { applySplitLayout('full_right', state.splitRatio); render(); };

        var slider = document.getElementById('tab1SplitSlider');
        if (slider) {
          slider.oninput = function () {
            applySplitLayout('split', Number(this.value));
          };
        }

        // Keo tha thanh doc o giua 2 phan (sieu nhe, khong lag)
        var handle = document.getElementById('tab1SplitHandle');
        if (handle) {
          handle.onmousedown = function (ev) {
            ev.preventDefault();
            var shell = document.getElementById('tab1SplitShell');
            if (!shell) return;
            var rect = shell.getBoundingClientRect();
            function onMove(mv) {
              var pct = ((mv.clientX - rect.left) / Math.max(1, rect.width)) * 100;
              applySplitLayout('split', pct);
            }
            function onUp() {
              document.removeEventListener('mousemove', onMove);
              document.removeEventListener('mouseup', onUp);
            }
            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
          };
        }
      }

      function startNewBatchId() {
        var bid = 'BATCH_' + Date.now();
        MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.LAST_IMPORT_BATCH_ID, bid);
        return bid;
      }

      function stampCardsWithBatch(cards, batchId) {
        var bid = batchId || startNewBatchId();
        return (cards || []).map(function (c) {
          c.BatchId = bid;
          return c;
        });
      }

      /* CHONG TRUNG LOP 3 (Client-Side IndexedDB): Chan luu trung the cung ConceptTitle + 120 ky tu dau */
      function computeCardFingerprint(card) {
        var title = String((card && card.ConceptTitle) || '').toLowerCase().replace(/\s+/g, ' ').trim();
        var body = String((card && (card.CoreSummary3Bullets || card.RawSourcePreview)) || '')
          .toLowerCase().replace(/\s+/g, ' ').trim().substring(0, 120);
        return title + '||' + body;
      }

      function filterDuplicateCards(incomingCards, existingCards) {
        var seen = {};
        (existingCards || []).forEach(function (ec) {
          seen[computeCardFingerprint(ec)] = true;
        });
        var unique = [];
        var skipped = 0;
        (incomingCards || []).forEach(function (ic) {
          var fp = computeCardFingerprint(ic);
          if (fp && seen[fp]) {
            skipped++;
          } else {
            if (fp) seen[fp] = true;
            unique.push(ic);
          }
        });
        return { unique: unique, skipped: skipped };
      }

      function bulkPutDeduplicatedCards(incomingCards, batchId) {
        return MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false).then(function (existing) {
          var check = filterDuplicateCards(incomingCards, existing);
          var stamped = stampCardsWithBatch(check.unique, batchId);
          if (stamped.length === 0) {
            return { added: 0, skippedDuplicates: check.skipped };
          }
          return MOD_02_STORAGE_ADAPTER.bulkPut('knowledge_cards', stamped).then(function () {
            return { added: stamped.length, skippedDuplicates: check.skipped };
          });
        });
      }

      return {
        init: function () { initFilters(); bindToolbar(); return reload(); },
        reload: reload,
        setSearch: setSearch,
        extractAssetsPreserved: extractAssetsPreserved,
        parseConceptBlocks: parseConceptBlocks,
        openConceptImportModal: openConceptImportModal,
        startNewBatchId: startNewBatchId,
        stampCardsWithBatch: stampCardsWithBatch,
        filterDuplicateCards: filterDuplicateCards,
        bulkPutDeduplicatedCards: bulkPutDeduplicatedCards,
        detectCardPlatforms: detectCardPlatforms,
        buildGeminiProActionPrompt: buildGeminiProActionPrompt,
        applySplitLayout: applySplitLayout,
        normalizeBookSourceName: normalizeBookSourceName,
        getSourceGroupsSummary: getSourceGroupsSummary,
        computeCardWorkflowStep: computeCardWorkflowStep,
        pickNextStudyCard: pickNextStudyCard,
        extractPartNumber: extractPartNumber,
        classifyCardPracticality: classifyCardPracticality,
        renderRichLearningHtml: renderRichLearningHtml,
        focusCardById: function (cardUuid) {
          state.categoryFilter = 'ALL';
          state.sourceFilter = 'ALL';
          state.statusFilter = 'ALL';
          state.bookSourceFilter = 'ALL';
          state.onlyNewBatch = false;
          state.selectedId = cardUuid;
          state.page = 1;
          reload();
        }
      };
    })();
    /* === MODULE MOD_04_TAB1_KNOWLEDGE END === */
