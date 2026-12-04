/* =========================================================================
     * === MODULE MOD_20_BRAIN_PRO START ===
     * V5.0.0 GIAI DOAN 1 — TRUNG TAM CHUNG CAT SAU & SO TAY VIBE CODE 8 CHUONG
     * 1. Topic Gatekeeper: Tach VIBE_CORE vs SIDE_TECH (Pentest/Game/Tin tuc)
     * 2. Actionability Score (1-10) + Freshness Decay (> 6 thang) + Battle-Tested Boost
     * 3. Auto-Pilot Batch Deep Distill (Doc ca Binh luan & Link, chay lien tuc co Pause/Resume)
     * 4. Semantic Deduplicator (Gop trung thanh Hat Chu + cong don Consensus)
     * 5. Consensus Ranking (Luat Vang Dong Thuan >= 3 nguon) + AI Conflict Resolver
     * 6. Bo So Tay 8 Chuong Chuyen Sau (Map-Reduce 2 Vong khong bo sot 1 hat nao)
     * 7. Personal War-Story [ME-xxxx] + Top-20 Anti-Patterns + Xuat .agent/skills/ (.BAT) & NotebookLM (.MD)
     * ========================================================================= */
    var MOD_20_BRAIN_PRO = (function () {
      var CHAPTERS_META_KEY = 'tab9_brain_pro_8chapters_v5';
      var CHAPTERS = [
        {
          id: 'CH1_DEEP_SPEC',
          num: 1,
          slug: 'skill-01-deep-reasoning-spec',
          shortTitle: '1. Deep Reasoning & Spec',
          title: 'Chương 1: Tư Duy Deep Reasoning, Phân Rã Bài Toán & Viết Spec Trước Khi Code',
          pillarHints: ['P1_IDEA'],
          re: /deep\s*reason|spec\b|prd\b|phạm vi|ý tưởng|bài toán|luồng người dùng|edge\s*case|phân rã|plan|blueprint|architecture\s*first|tư duy|thinking|roadmap|chặng|phase/i,
          focusGuide: 'Tập trung vào tư duy phân rã bài toán sâu (Deep Reasoning), chốt phạm vi V1, viết Spec/PRD rõ luồng màn hình, các ca lỗi biên (Edge Cases) và chia Phase trước khi viết dòng code đầu tiên.'
        },
        {
          id: 'CH2_ARCH_DATA',
          num: 2,
          slug: 'skill-02-architecture-database',
          shortTitle: '2. Kiến Trúc & Database',
          title: 'Chương 2: Kiến Trúc Hệ Thống, Thiết Kế Database/Schema & Luật Bảo Toàn Dữ Liệu',
          pillarHints: ['P2_ARCH_DB'],
          re: /database|schema|indexeddb|google\s*sheets|sqlite|postgres|supabase|neon|uuid|khóa chính|cột|migration|data\s*contract|backend|apps\s*script|\bgas\b|webhook|sync|cache|lưu trữ|json/i,
          focusGuide: 'Tập trung vào thiết kế kiến trúc 0 đồng (Web tĩnh + IndexedDB + GAS/Sheets hoặc Serverless), khóa cứng Schema chống lệch cột, giới hạn 45k ký tự/ô, đồng bộ 2 chiều và chống mất dữ liệu.'
        },
        {
          id: 'CH3_UI_UX_MOB',
          num: 3,
          slug: 'skill-03-ui-ux-mobile-first',
          shortTitle: '3. UI/UX & Mobile-First',
          title: 'Chương 3: Thiết Kế UI/UX Chống AI Slop & Responsive Mobile-First Bắt Buộc',
          pillarHints: ['P3_UX_UI'],
          re: /\bui\b|\bux\b|giao diện|design\s*system|ai\s*slop|responsive|mobile|css|tailwind|layout|nút chính|tương phản|ngăn kéo|drawer|modal|toast|bố cục|tràn ngang|frontend|trực quan|dashboard/i,
          focusGuide: 'Tập trung vào luật thiết kế giao diện thân thiện người không chuyên code (Low-Tech), chống AI slop (cấm màu tím gradient sáo rỗng, giới hạn nút chính, gom nút phụ), bắt buộc Mobile-First không tràn ngang dưới 768px.'
        },
        {
          id: 'CH4_FOLDER_RULE',
          num: 4,
          slug: 'skill-04-folder-rules-modular',
          shortTitle: '4. Folder, Rules & Module',
          title: 'Chương 4: Cấu Trúc Thư Mục, File Luật Dự Án (AGENTS.md / CLAUDE.md / GEMINI.md) & Chia Module',
          pillarHints: ['P4_MODULES'],
          re: /folder|thư mục|module|tách file|claude\.md|agents\.md|gemini\.md|cursorrules|rules\.md|hiến pháp|monorepo|component|trách nhiệm|root|độc lập|kiến trúc file|cấu trúc dự án/i,
          focusGuide: 'Tập trung vào cách tổ chức thư mục gốc sạch sẽ, viết file luật dự án ngắn gọn hiệu quả (AGENTS.md / CLAUDE.md / GEMINI.md), giới hạn kích thước file <= 150KB và chia ranh giới module độc lập để sửa Tab A không vỡ Tab B.'
        },
        {
          id: 'CH5_PROMPT_CTX',
          num: 5,
          slug: 'skill-05-prompt-context-agent',
          shortTitle: '5. Prompt, Context & Agent',
          title: 'Chương 5: Kỹ Thuật Prompting, Context Engineering Tiết Kiệm Quota & Điều Phối Agent / Skills / MCP',
          pillarHints: ['P5_PROMPT'],
          re: /prompt|context|quota|token|skill|agent|multi-?agent|\bmcp\b|subagent|harness|orchestrat|cursor|claude\s*code|antigravity|codex|windsurf|progress\.md|few-?shot|system\s*instruction|câu lệnh/i,
          focusGuide: 'Tập trung vào Context Engineering tiết kiệm token/quota (chỉ nạp 2-3 file liên quan, nén lịch sử sang PROGRESS.md, tách phiên sau mỗi Phase), viết System Prompt chặt chẽ và điều phối AI Agent, Skills, MCP thực chiến.'
        },
        {
          id: 'CH6_DEBUG_SEC',
          num: 6,
          slug: 'skill-06-debug-testing-security',
          shortTitle: '6. Debug, Test & Bảo Mật',
          title: 'Chương 6: Kiểm Thử Tự Động (Smoke Tests), Gỡ Lỗi Tận Gốc & Sổ Tay Bảo Mật / Anti-Patterns',
          pillarHints: ['P6_QA_SEC'],
          re: /debug|smoke\s*test|test|kiểm thử|\bbug\b|lỗi|security|bảo mật|xss|api\s*key|hardcode|prompt\s*injection|audit|review|cấm kỵ|anti-?pattern|trusted\s*types|3-?strike|console|root\s*cause/i,
          focusGuide: 'Tập trung vào quy trình gỡ lỗi tận gốc (tái hiện -> cô lập -> vá tối thiểu -> thêm test), viết bộ Smoke Tests tự kiểm định 6 chốt, bảo mật tuyệt đối API Key/XSS và danh sách đen các lỗi cấm kỵ.'
        },
        {
          id: 'CH7_LEGACY_REF',
          num: 7,
          slug: 'skill-07-legacy-refactor',
          shortTitle: '7. Cải Tạo App Cũ (Refactor)',
          title: 'Chương 7: Phẫu Thuật & Tái Cấu Trúc App Cũ Tự Phát (Legacy Refactoring 0 Break Code)',
          pillarHints: ['P4_MODULES', 'P1_IDEA'],
          re: /refactor|app cũ|legacy|đập đi xây lại|tách app|tái cấu trúc|strangler|nợ kỹ thuật|break\s*code|dính\s*bug\s*cũ|phá nát|spaghetti|nâng cấp|di cư|backward\s*compat/i,
          focusGuide: 'Tập trung vào quy trình 5 bước cải tạo app làm tự phát từ lúc mới tập vibe: Đóng băng backup -> Kiểm kê tách Spec 100% tính năng -> Khóa Hợp đồng Dữ liệu cũ -> Bóc tách từng mảnh theo Strangler Pattern -> Gắn khung kiểm thử không làm hỏng code cũ.'
        },
        {
          id: 'CH8_DEPLOY_RAM',
          num: 8,
          slug: 'skill-08-deploy-ram-rollback',
          shortTitle: '8. Deploy, RAM & Rollback',
          title: 'Chương 8: Deploy, Tối Ưu RAM Laptop Yếu, Backup Vô Hạn & Rollback An Toàn',
          pillarHints: ['P7_DEPLOY'],
          re: /deploy|vercel|github\s*pages|cloudflare|ram\b|lag|treo|nhẹ máy|lazy|pagination|phân trang|backup|rollback|snapshot|version|scale-?up|hiệu năng|performance|eco-?mode|localhost|production/i,
          focusGuide: 'Tập trung vào tối ưu hiệu năng và chống tràn RAM trên laptop phổ thông (phân trang 20 mục, lazy-load ảnh, không in code dài ra DOM), quy trình Khóa An Toàn 3 Lớp (Backup Sheet + GAS New Version + Git/Vercel Instant Rollback) và lộ trình scale-up.'
        }
      ];

      var SIDE_TECH_RE = /\b(pentest|penetration\s*test|exploit|red\s*team|payload|pwn\s*request|kali\s*linux|hack(?:ing)?|attack\s*toolkit|ctf|malware|phishing|game\s*studio|unreal\s*engine|unity\s*3d|godot|minecraft|blender|3d\s*model|rtx\s*[345]0\d\d|vram|gpu\s*mining|crypto|web3|blockchain|nft|trading\s*bot|forex|mailchimp|chuyển\s*tiền|lừa\s*đảo|điện\s*thoại\s*cũ|discord\s*client|serein)\b/i;
      var VIBE_CORE_RE = /(vibe\s*cod|claude\s*code|cursor|antigravity|windsurf|codex|cline|roo\s*code|gemini\s*api|apps\s*script|indexeddb|vercel|claude\.md|agents\.md|gemini\.md|cursorrules|\bspec\b|\bprd\b|refactor|kiến\s*trúc|architecture|thư\s*mục|folder|module|prompt|context\s*engineer|skill|\bmcp\b|agent|ui\/?ux|responsive|mobile|debug|smoke\s*test|bảo\s*mật|xss|api\s*key|deploy|rollback|backup|scale-?up|app\s*cũ|tách\s*app|quy\s*trình|chống\s*lag|tối\s*ưu\s*ram|notebooklm|yt-dlp|whisper)/i;

      var state = {
        chaptersData: {}, // { [chId]: { markdown, updatedAt, atomCount, mapBatches, citations } }
        activeChapterId: 'CH1_DEEP_SPEC',
        isDistillingAuto: false,
        stopDistillAuto: false,
        isSynthBusy: false,
        stopSynthReq: false,
        onlyVibeCore: true,
        minActionScore: 4,
        lastConflictReport: '',
        lastDistillStats: { done: 0, total: 0, addedAtoms: 0 }
      };

      function getBrainSnap() {
        if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.getBrainStateSnapshot) {
          return MOD_16_SUPER_BRAIN.getBrainStateSnapshot();
        }
        return { allAtoms: [], sourceCatalog: [], sourceMapByRef: {}, sourceMapByCode: {} };
      }

      /* 1. TOPIC GATEKEEPER (VIBE_CORE vs SIDE_TECH) */
      function classifyTopicGatekeeper(title, body, tags, sourceType) {
        if (sourceType === 'EXPERT_LESSON' || sourceType === 'WAR_STORY') return 'VIBE_CORE';
        var hay = String(title || '') + ' ' + String(body || '').substring(0, 1400) + ' ' + String(tags || '');
        var hasSide = SIDE_TECH_RE.test(hay);
        var hasCore = VIBE_CORE_RE.test(hay);
        if (hasSide && !hasCore) return 'SIDE_TECH';
        if (hasSide && /pentest|attack\s*toolkit|pwn\s*request|unreal\s*engine|game\s*studio|card\s*rtx|chuyển\s*tiền|mailchimp/i.test(String(title || ''))) {
          return 'SIDE_TECH';
        }
        return hasCore ? 'VIBE_CORE' : 'SIDE_TECH';
      }

      /* 2. ACTIONABILITY SCORE (1 - 10) */
      function computeActionabilityScore(atom) {
        if (!atom) return 1;
        var title = String(atom.AtomTitle || '');
        var body = String(atom.AtomTakeaway || '');
        var full = title + '\n' + body;
        var sc = 3;

        if (atom.DistilledBy === 'GEMINI_AI' || atom.DistilledBy === 'EXPERT_SURGERY' || atom.DistilledBy === 'VIDEO_3MIN_STUDIO' || atom.DistilledBy === 'PERSONAL_WAR_STORY') {
          sc += 2;
        }
        if (atom.BattleTested) sc += 2;
        if (Number(atom.ConsensusCount || 1) >= 3) sc += 1.5;
        else if (Number(atom.ConsensusCount || 1) >= 2) sc += 0.8;

        if (atom.AtomType === 'PROMPT' || atom.AtomType === 'ANTIPATTERN') sc += 1;
        if (/(bước\s*\d|step\s*\d|1\.|2\.|cách\s*làm|quy\s*tắc|luật|cấm|bắt\s*buộc|checklist|template|prompt|claude\.md|agents\.md|gemini\.md)/i.test(full)) sc += 1;
        if (/(github\.com|npm\s+|pip\s+|git\s+|yt-dlp|```|function\s+|SELECT\s+)/i.test(full)) sc += 0.8;
        if (body.length < 45) sc -= 1.5;
        if (classifyTopicGatekeeper(title, body, atom.Tags, atom.SourceType) === 'SIDE_TECH') sc -= 2;

        return Math.max(1, Math.min(10, Math.round(sc)));
      }

      /* 3. FRESHNESS DECAY (> 180 NGAY -> CANH BAO CONG NGHE CU) */
      function computeFreshnessInfo(publishedAt) {
        var s = String(publishedAt || '').trim();
        if (!s) return { isStale: false, daysOld: 0, label: '' };
        var ts = Date.parse(s);
        if (isNaN(ts)) return { isStale: false, daysOld: 0, label: '' };
        var days = Math.floor((Date.now() - ts) / 86400000);
        if (days > 180) {
          return { isStale: true, daysOld: days, label: 'Cũ ' + Math.floor(days / 30) + ' tháng (kiểm tra tính thời sự)' };
        }
        return { isStale: false, daysOld: Math.max(0, days), label: '' };
      }

      function mapAtomToChapters(atom) {
        var hay = String(atom.AtomTitle || '') + ' ' + String(atom.AtomTakeaway || '') + ' ' + String(atom.Tags || '');
        var matched = [];
        CHAPTERS.forEach(function (ch) {
          var byPillar = ch.pillarHints.indexOf(atom.PillarCode) !== -1;
          var byRegex = ch.re.test(hay);
          if (byRegex || (byPillar && ch.id !== 'CH7_LEGACY_REF')) matched.push(ch.id);
        });
        if (matched.length === 0) matched.push('CH1_DEEP_SPEC');
        return matched;
      }

      function getQualifiedAtomsForChapter(chapterId, allAtoms) {
        var list = (allAtoms || []).filter(function (a) {
          if (!a || a.IsDeleted) return false;
          var topic = a.TopicClass || classifyTopicGatekeeper(a.AtomTitle, a.AtomTakeaway, a.Tags, a.SourceType);
          if (state.onlyVibeCore && topic !== 'VIBE_CORE') return false;
          var score = computeActionabilityScore(a);
          if (score < state.minActionScore) return false;
          if (!chapterId || chapterId === 'ALL') return true;
          return mapAtomToChapters(a).indexOf(chapterId) !== -1;
        });

        // Sap xep uu tien: BattleTested (#1) -> WarStory/AI Distilled -> Consensus -> Actionability Score
        list.sort(function (a, b) {
          var rank = function (x) {
            var r = computeActionabilityScore(x) * 10;
            if (x.BattleTested) r += 120;
            if (x.SourceType === 'WAR_STORY') r += 100;
            if (x.DistilledBy === 'GEMINI_AI' || x.DistilledBy === 'EXPERT_SURGERY' || x.DistilledBy === 'VIDEO_3MIN_STUDIO') r += 55;
            r += Math.min(40, Number(x.ConsensusCount || 1) * 12);
            if (computeFreshnessInfo(x.PublishedAt).isStale) r -= 18;
            return r;
          };
          return rank(b) - rank(a);
        });
        return list;
      }

      function setProStatus(msg, isErr) {
        var el = document.getElementById('t9ProStatusBar');
        if (!el) return;
        el.textContent = String(msg || '');
        el.style.color = isErr ? 'var(--red)' : 'var(--text-main)';
      }

      function setProgressPct(pct, label) {
        var wrap = document.getElementById('t9ProProgressWrap');
        var bar = document.getElementById('t9ProProgressFill');
        var txt = document.getElementById('t9ProProgressLabel');
        if (!wrap || !bar) return;
        if (pct < 0) { wrap.style.display = 'none'; return; }
        wrap.style.display = 'block';
        bar.style.width = Math.max(2, Math.min(100, Math.round(pct))) + '%';
        if (txt) txt.textContent = String(label || (Math.round(pct) + '%'));
      }

      /* 4. AUTO-PILOT BATCH DEEP DISTILL (DOC CA BINH LUAN & LINK, CHAY LIEN TUC CO PAUSE!) */
      function runAutoPilotDeepDistill(batchLimitOverride) {
        if (state.isDistillingAuto) {
          state.stopDistillAuto = true;
          setProStatus('Đang tạm dừng Chưng Cất Hàng Loạt sau lô hiện tại (tiến độ đã lưu an toàn)...', true);
          return;
        }
        var snap = getBrainSnap();
        var aiDoneRef = {};
        (snap.allAtoms || []).forEach(function (a) {
          if ((a.DistilledBy === 'GEMINI_AI' || a.DistilledBy === 'VIDEO_3MIN_STUDIO' || a.DistilledBy === 'EXPERT_SURGERY') && a.SourceRefId) {
            aiDoneRef[a.SourceRefId] = true;
          }
        });

        var pending = (snap.sourceCatalog || []).filter(function (s) {
          if (!s || aiDoneRef[s.refId]) return false;
          if (String(s.rawText || '').trim().length < 70) return false;
          if (state.onlyVibeCore) {
            return classifyTopicGatekeeper(s.title, s.rawText, '', s.sourceKind) === 'VIBE_CORE';
          }
          return true;
        });

        if (pending.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Toàn bộ nguồn VIBE_CORE hiện tại đã được AI chưng cất sâu xong!', 'ok');
        }

        var maxToProcess = batchLimitOverride ? Math.min(pending.length, batchLimitOverride) : pending.length;
        var queue = pending.slice(0, maxToProcess);
        var CHUNK_SOURCES = 4; // 4 nguon/luot goi AI -> nhanh gap 4 lan, giu tron body + binh luan!

        state.isDistillingAuto = true;
        state.stopDistillAuto = false;
        state.lastDistillStats = { done: 0, total: queue.length, addedAtoms: 0 };
        render();

        var offset = 0;

        function nextChunk() {
          if (state.stopDistillAuto || offset >= queue.length) {
            state.isDistillingAuto = false;
            state.stopDistillAuto = false;
            setProgressPct(-1);
            var doneMsg = 'Hoàn tất Chưng Cất Hàng Loạt: Đã đọc sâu ' + state.lastDistillStats.done + '/' + queue.length + ' nguồn VIBE_CORE (sinh +' + state.lastDistillStats.addedAtoms + ' Hạt AI tinh khiết)!';
            setProStatus(doneMsg, false);
            MOD_01_CORE_UTILS.AppToast.show(doneMsg, 'ok');
            if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.reload) {
              MOD_16_SUPER_BRAIN.reload().then(render);
            } else {
              render();
            }
            return;
          }

          var slice = queue.slice(offset, offset + CHUNK_SOURCES);
          offset += slice.length;
          var pct = Math.round(((offset - slice.length) / queue.length) * 100);
          setProgressPct(pct, 'AI đang chưng cất lô ' + offset + '/' + queue.length + ' nguồn VIBE_CORE (đọc đủ thân bài + bình luận + link)...');
          setProStatus('Đang gọi Gemini xoay vòng dàn Key đọc sâu ' + slice.length + ' nguồn (' + slice.map(function (x) { return x.sourceCode; }).join(', ') + ')...', false);

          // GIU NGUYEN ca than bai lan phan BINH LUAN GIA TRI & ALL LINKS (khong cat mat nhu ban cu!)
          var sourcesBlob = slice.map(function (s, idx) {
            return '=== NGUỒN #' + (idx + 1) + ' | MÃ: ' + s.sourceCode + ' | LOẠI: ' + s.sourceKind + ' ===\n' +
              'TIÊU ĐỀ: ' + s.title + '\n' +
              'NỘI DUNG ĐẦY ĐỦ (GỒM BÌNH LUẬN & LINK):\n' + String(s.rawText || '').substring(0, 2800);
          }).join('\n\n----------------------------------------\n\n');

          var prompt = [
            'Bạn là Kiến trúc sư Phần mềm Cấp cao đang chưng cất sâu kho tài liệu Vibe Code thành các Hạt Tri Thức tinh khiết bằng tiếng Việt có dấu.',
            'Đọc kỹ CẢ THÂN BÀI LẪN BÌNH LUẬN VÀ LINK của ' + slice.length + ' nguồn dưới đây:',
            '- Với MỖI nguồn, phân loại topicClass là "VIBE_CORE" (quy trình làm app, kiến trúc, database, UI/UX, folder, CLAUDE.md/AGENTS.md, prompt, context, agent/MCP, debug, bảo mật, refactor app cũ, deploy/RAM) HOẶC "SIDE_TECH" (pentest/hack, làm game, phần cứng GPU, tin tức ngoài lề).',
            '- Nếu là VIBE_CORE: rút ra 2 đến 3 Hạt Tri Thức thực chiến NHẤT (bỏ lời giật tít Facebook; giữ nguyên tên công cụ/Repo, bước làm cụ thể, thông số, prompt mẫu, lỗi cấm kỵ). Chấm actionScore từ 1 đến 10.',
            '- Nếu là SIDE_TECH: chỉ rút đúng 1 hạt ngắn và ghi topicClass="SIDE_TECH", actionScore <= 4.',
            'CHỈ TRẢ VỀ MẢNG JSON HỢP LỆ (không bọc giải thích thừa):',
            '[{"sourceCode":"FB-1234","topicClass":"VIBE_CORE|SIDE_TECH","pillar":"P1_IDEA|P2_ARCH_DB|P3_UX_UI|P4_MODULES|P5_PROMPT|P6_QA_SEC|P7_DEPLOY","type":"RULE|TOOL|ANTIPATTERN|PROMPT","actionScore":9,"title":"Tiêu đề kỹ thuật gọn <=85 ký tự","takeaway":"2-4 câu kỹ thuật sắc nét làm được ngay (giữ tên tool/lệnh/con số)","tags":"tag1, tag2"}]',
            '',
            sourcesBlob
          ].join('\n');

          MOD_03_AI_ADAPTER.callAI({ tier: 'FAST', jsonMode: true, maxTokens: 4200, timeoutMs: 80000, prompt: prompt }).then(function (aiRes) {
            var parsed = MOD_03_AI_ADAPTER.parseAiJsonSafe(aiRes.text);
            var arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.atoms) ? parsed.atoms : []);
            var byCode = {};
            slice.forEach(function (s) { byCode[s.sourceCode.toUpperCase()] = s; });

            var now = MOD_01_CORE_UTILS.nowIso();
            var toPut = [];
            var autoIdsToReplace = [];
            var snapNow = getBrainSnap();

            slice.forEach(function (s) {
              (snapNow.allAtoms || []).forEach(function (ea) {
                if (ea && ea.SourceRefId === s.refId && ea.DistilledBy !== 'GEMINI_AI' && ea.DistilledBy !== 'PERSONAL_WAR_STORY') {
                  autoIdsToReplace.push(ea.AtomUUID);
                }
              });
            });

            arr.forEach(function (it, i) {
              var scKey = String((it && it.sourceCode) || '').replace(/[\[\]]/g, '').trim().toUpperCase();
              var srcObj = byCode[scKey] || slice[0];
              if (!srcObj || !it || !it.title) return;
              var tCls = String(it.topicClass || '').toUpperCase() === 'SIDE_TECH' ? 'SIDE_TECH' : 'VIBE_CORE';
              var aScore = Math.max(1, Math.min(10, Number(it.actionScore || (tCls === 'VIBE_CORE' ? 8 : 3))));
              var pCode = /^P[1-7]_/.test(String(it.pillar || '')) ? String(it.pillar) : 'P5_PROMPT';
              var aType = /^(RULE|TOOL|ANTIPATTERN|PROMPT)$/.test(String(it.type || '').toUpperCase()) ? String(it.type).toUpperCase() : 'RULE';

              toPut.push({
                AtomUUID: 'atom_ai_' + srcObj.sourceCode + '_' + i + '_' + String(Date.now()).slice(-4),
                WorkspaceId: MOD_00_CONFIG.DEFAULT_WORKSPACE_ID,
                SourceCode: srcObj.sourceCode,
                SourceStore: srcObj.store,
                SourceRefId: srcObj.refId,
                SourceType: srcObj.sourceKind,
                SourceTitle: srcObj.title,
                SourceUrl: srcObj.url || '',
                PillarCode: pCode,
                AtomType: aType,
                AtomTitle: String(it.title).substring(0, 115),
                AtomTakeaway: String(it.takeaway || '').substring(0, 720),
                Tags: String(it.tags || srcObj.sourceKind) + ', ' + tCls,
                TopicClass: tCls,
                ActionScore: aScore,
                BattleTested: false,
                ConsensusCount: 1,
                PublishedAt: String(srcObj.publishedAt || now).slice(0, 10),
                DistilledBy: 'GEMINI_AI',
                IsDeleted: false,
                UpdatedAt: now
              });
            });

            var delJob = (toPut.length > 0 && autoIdsToReplace.length > 0 && MOD_02_STORAGE_ADAPTER.hardDeleteMany)
              ? MOD_02_STORAGE_ADAPTER.hardDeleteMany('super_brain_atoms', autoIdsToReplace).catch(function () {})
              : Promise.resolve();

            return delJob.then(function () {
              return toPut.length > 0 ? MOD_02_STORAGE_ADAPTER.bulkPut('super_brain_atoms', toPut) : Promise.resolve();
            }).then(function () {
              state.lastDistillStats.done += slice.length;
              state.lastDistillStats.addedAtoms += toPut.length;
              setProgressPct(Math.round((offset / queue.length) * 100), 'Đã xong ' + state.lastDistillStats.done + '/' + queue.length + ' nguồn (+' + state.lastDistillStats.addedAtoms + ' Hạt AI tinh khiết)');
              if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.reload) {
                return MOD_16_SUPER_BRAIN.reload();
              }
            }).then(function () {
              setTimeout(nextChunk, 1200);
            });
          }).catch(function (err) {
            setProStatus('Lô ' + offset + '/' + queue.length + ' gặp lỗi mạng/quota (' + err.message + ') -> Tự nghỉ 4s rồi tiếp tục lô sau...', true);
            setTimeout(nextChunk, 4000);
          });
        }

        nextChunk();
      }

      /* 5. SEMANTIC DEDUPLICATOR (GOP TRUNG 717 HAT THANH HAT CHU + CONG DON CONSENSUS!) */
      function tokenizeForSim(txt) {
        var stop = { 'cua':1, 'cho':1, 'voi':1, 'nhung':1, 'cach':1, 'lam':1, 'dung':1, 'khi':1, 'nay':1, 'mot':1, 'cac':1, 'the':1, 'and':1, 'for':1, 'with':1, 'from':1, 'that':1, 'this':1 };
        var norm = String(txt || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ');
        var out = {};
        norm.split(/\s+/).forEach(function (w) {
          if (w.length >= 3 && !stop[w]) out[w] = true;
        });
        return out;
      }

      function jaccardSim(setA, setB) {
        var keysA = Object.keys(setA);
        var keysB = Object.keys(setB);
        if (keysA.length < 3 || keysB.length < 3) return 0;
        var inter = 0;
        for (var i = 0; i < keysA.length; i++) { if (setB[keysA[i]]) inter++; }
        var union = keysA.length + keysB.length - inter;
        return union > 0 ? (inter / union) : 0;
      }

      function extractRepoKeyFromAtom(a) {
        var txt = String(a.SourceUrl || '') + ' ' + String(a.AtomTitle || '') + ' ' + String(a.AtomTakeaway || '');
        var m = txt.match(/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/i);
        return m ? m[1].toLowerCase().replace(/\.git$/, '') : '';
      }

      function runSemanticDeduplicator() {
        var snap = getBrainSnap();
        var atoms = (snap.allAtoms || []).slice();
        if (atoms.length < 2) return MOD_01_CORE_UTILS.AppToast.show('Chưa đủ hạt để gộp trùng.', 'info');

        // Sap xep giu hat xin nhat lam Hat Chu: BattleTested -> GEMINI_AI -> ActionScore -> Dai hon
        atoms.sort(function (a, b) {
          var s = function (x) {
            return (x.BattleTested ? 1000 : 0) + (x.DistilledBy === 'GEMINI_AI' ? 300 : 0) + (computeActionabilityScore(x) * 20) + Math.min(100, String(x.AtomTakeaway || '').length / 10);
          };
          return s(b) - s(a);
        });

        var masters = [];
        var masterTokens = [];
        var masterRepoMap = {};
        var dupIdsToDelete = [];
        var updatedMasters = {};

        for (var i = 0; i < atoms.length; i++) {
          var cur = atoms[i];
          var curRepo = extractRepoKeyFromAtom(cur);
          var curTok = tokenizeForSim(cur.AtomTitle + ' ' + String(cur.AtomTakeaway || '').substring(0, 140));
          var matchedIdx = -1;

          if (curRepo && masterRepoMap[curRepo] !== undefined && cur.AtomType === masters[masterRepoMap[curRepo]].AtomType) {
            matchedIdx = masterRepoMap[curRepo];
          } else {
            for (var m = 0; m < masters.length; m++) {
              if (masters[m].PillarCode !== cur.PillarCode) continue;
              if (jaccardSim(curTok, masterTokens[m]) >= 0.62) {
                matchedIdx = m;
                break;
              }
            }
          }

          if (matchedIdx !== -1) {
            var mst = masters[matchedIdx];
            var curCodes = String(mst.MergedCodes || mst.SourceCode || '').split(/[\s,]+/).filter(Boolean);
            if (cur.SourceCode && curCodes.indexOf(cur.SourceCode) === -1) curCodes.push(cur.SourceCode);
            mst.MergedCodes = curCodes.join(', ');
            mst.ConsensusCount = Math.max(Number(mst.ConsensusCount || 1) + 1, curCodes.length);
            if (cur.BattleTested) mst.BattleTested = true;
            mst.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
            updatedMasters[mst.AtomUUID] = mst;
            dupIdsToDelete.push(cur.AtomUUID);
          } else {
            var newIdx = masters.length;
            masters.push(Object.assign({}, cur));
            masterTokens.push(curTok);
            if (curRepo && masterRepoMap[curRepo] === undefined) masterRepoMap[curRepo] = newIdx;
          }
        }

        if (dupIdsToDelete.length === 0) {
          setProStatus('Đã quét ' + atoms.length + ' hạt: Kho hiện tại đã gọn sạch, không có hạt trùng lặp nào.', false);
          return MOD_01_CORE_UTILS.AppToast.show('Không phát hiện hạt trùng lặp nào!', 'info');
        }

        var toPut = Object.keys(updatedMasters).map(function (k) { return updatedMasters[k]; });
        MOD_01_CORE_UTILS.AppModal.confirm(
          'Hợp Nhất ' + dupIdsToDelete.length + ' Hạt Trùng Lặp',
          'Phát hiện ' + dupIdsToDelete.length + ' hạt trùng nội dung/GitHub Repo trên tổng ' + atoms.length + ' hạt. Hợp nhất chúng vào ' + toPut.length + ' Hạt Chủ (giữ đủ mã trích dẫn và cộng dồn Điểm Đồng Thuận)?',
          function () {
            Promise.all([
              MOD_02_STORAGE_ADAPTER.bulkPut('super_brain_atoms', toPut),
              MOD_02_STORAGE_ADAPTER.hardDeleteMany('super_brain_atoms', dupIdsToDelete)
            ]).then(function () {
              setProStatus('Đã hợp nhất gọn ' + dupIdsToDelete.length + ' hạt trùng vào ' + toPut.length + ' Hạt Chủ! Kho nay tinh gọn còn ' + masters.length + ' hạt.', false);
              MOD_01_CORE_UTILS.AppToast.show('Đã gộp sạch ' + dupIdsToDelete.length + ' hạt trùng và cộng Điểm Đồng Thuận!', 'ok');
              if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.reload) {
                MOD_16_SUPER_BRAIN.reload().then(render);
              } else {
                render();
              }
            });
          }
        );
      }

      /* 6. CONSENSUS RANKING (LUAT VANG DONG THUAN >= 3 NGUON) */
      function buildConsensusGoldenRules(allAtoms) {
        var vibeAtoms = (allAtoms || []).filter(function (a) {
          return classifyTopicGatekeeper(a.AtomTitle, a.AtomTakeaway, a.Tags, a.SourceType) === 'VIBE_CORE';
        });

        var conceptPatterns = [
          { key: 'rules_md', label: 'Viết File Luật Dự Án Ngắn Gọn (CLAUDE.md / AGENTS.md / GEMINI.md)', re: /claude\.md|agents\.md|gemini\.md|cursorrules|hiến pháp|file luật/i },
          { key: 'spec_first', label: 'Chốt Spec / PRD & Kế Hoạch Phase Trước Khi Code', re: /\bspec\b|\bprd\b|spec-?driven|trước khi code|lập kế hoạch|chia phase/i },
          { key: 'modular_split', label: 'Tách Thư Mục & Module Độc Lập (Tránh 1 File Khổng Lồ)', re: /tách file|tách module|thư mục|folder|monorepo|tách app|chia nhỏ/i },
          { key: 'context_hygiene', label: 'Quản Lý Ngữ Cảnh (Context Engineering) & Tiết Kiệm Token', re: /context|ngữ cảnh|tiết kiệm token|quota|nén lịch sử|progress\.md|session/i },
          { key: 'mcp_skills', label: 'Chuẩn Hóa Bộ Kỹ Năng (.agent/skills) & Kết Nối Công Cụ MCP', re: /\bmcp\b|\bskills?\b|slash\s*command|workflow|sub-?agent/i },
          { key: 'ui_anti_slop', label: 'Thiết Kế UI/UX Chống AI Slop & Tối Ưu Giao Diện Sạch', re: /ai\s*slop|design\s*system|ui\/?ux|responsive|mobile|gradient|giao diện/i },
          { key: 'qa_security', label: 'Kiểm Thử Tự Động, Gỡ Lỗi Tận Gốc & Chống Lộ API Key', re: /smoke\s*test|kiểm thử|bảo mật|api\s*key|hardcode|prompt\s*injection|debug/i },
          { key: 'refactor_safe', label: 'Cải Tạo App Cũ Theo Từng Bước (Không Đập Đi Xây Lại)', re: /refactor|app cũ|legacy|đập đi xây lại|dính bug cũ|tái cấu trúc/i },
          { key: 'backup_rollback', label: 'Sao Lưu Trước Khi Sửa & Cơ Chế Rollback Nhanh', re: /backup|rollback|git\s*commit|khôi phục|sao lưu|version/i }
        ];

        var results = [];
        conceptPatterns.forEach(function (cp) {
          var codeSet = {};
          var sampleTakeaways = [];
          vibeAtoms.forEach(function (a) {
            var hay = String(a.AtomTitle || '') + ' ' + String(a.AtomTakeaway || '');
            if (cp.re.test(hay)) {
              if (a.SourceCode) codeSet[a.SourceCode] = true;
              if (sampleTakeaways.length < 2 && a.DistilledBy === 'GEMINI_AI') {
                sampleTakeaways.push(String(a.AtomTakeaway || '').substring(0, 140));
              }
            }
          });
          var codes = Object.keys(codeSet);
          if (codes.length >= 2) {
            results.push({
              label: cp.label,
              count: codes.length,
              isGolden: codes.length >= 3,
              codes: codes.slice(0, 14),
              hint: sampleTakeaways[0] || ''
            });
          }
        });

        // Bo sung them cac Hat Chu da duoc gop trung >= 3 nguon
        vibeAtoms.forEach(function (a) {
          if (Number(a.ConsensusCount || 1) >= 3) {
            var codes = String(a.MergedCodes || a.SourceCode || '').split(/[\s,]+/).filter(Boolean);
            results.push({
              label: a.AtomTitle,
              count: Number(a.ConsensusCount),
              isGolden: true,
              codes: codes.slice(0, 12),
              hint: String(a.AtomTakeaway || '').substring(0, 180)
            });
          }
        });

        results.sort(function (a, b) { return b.count - a.count; });
        return results;
      }

      /* 7. AI CONFLICT RESOLVER (PHAT HIEN & PHAN GIAI MAU THUAN CHUYEN GIA) */
      function runAiConflictResolver(chapterId) {
        var snap = getBrainSnap();
        var chObj = CHAPTERS.find(function (c) { return c.id === chapterId; }) || CHAPTERS[0];
        var pool = getQualifiedAtomsForChapter(chapterId, snap.allAtoms).slice(0, 45);
        if (pool.length < 4) {
          return MOD_01_CORE_UTILS.AppToast.show('Chương này cần ít nhất 4 hạt VIBE_CORE để đối chiếu mâu thuẫn.', 'warn');
        }

        var box = document.getElementById('t9ProConflictBox');
        if (box) { box.style.display = 'block'; box.textContent = 'AI đang soi ' + pool.length + ' hạt trong "' + chObj.shortTitle + '" để phát hiện các quan điểm trái ngược giữa các chuyên gia...'; }

        var digest = pool.map(function (a) {
          return '[' + a.SourceCode + '] (' + a.AtomType + (a.BattleTested ? ' | ĐÃ TEST' : '') + ') ' + a.AtomTitle + ': ' + String(a.AtomTakeaway || '').substring(0, 220);
        }).join('\n');

        var prompt = [
          'Bạn là Kiến trúc sư Cấp cao đang kiểm toán mâu thuẫn kỹ thuật trong kho tri thức "' + chObj.title + '" cho một Vibe Coder dùng laptop Windows nhẹ, hạ tầng 0 đồng (HTML/JS + GAS + Sheets + Gemini API).',
          'Hãy quét danh sách ' + pool.length + ' hạt bên dưới, tìm ra 3 đến 5 ĐIỂM MÂU THUẪN HOẶC ĐÁNH ĐỔI (Trade-offs) lớn nhất giữa các nguồn (ví dụ: nên gom 1 file hay tách nhiều file; dùng framework nặng hay Vanilla JS; để AI tự chạy hay duyệt từng bước...).',
          'Với MỖI mâu thuẫn trình bày gọn sạch bằng tiếng Việt có dấu (không dùng biểu tượng cảm xúc):',
          '- Mâu thuẫn: Quan điểm A [mã nguồn] vs Quan điểm B [mã nguồn]',
          '- Khi nào dùng A / Khi nào dùng B:',
          '- CHỐT KHUYÊN DÙNG CHO BỐI CẢNH MÁY NHẸ 0 ĐỒNG:',
          '',
          digest
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 2200, timeoutMs: 85000, prompt: prompt }).then(function (r) {
          state.lastConflictReport = String(r.text || '').trim();
          if (box) box.innerHTML = MOD_16_SUPER_BRAIN.renderCitedAnswerHtml(state.lastConflictReport);
          bindCitedChipsIn(box);
        }).catch(function (err) {
          if (box) box.textContent = 'Lỗi phân tích mâu thuẫn: ' + err.message;
        });
      }

      /* 8. MAP-REDUCE 2 VONG TONG HOP SAU TUNG CHUONG TRONG 8 CHUONG */
      function synthesizeChapterMapReduce(chapterId) {
        var ch = CHAPTERS.find(function (c) { return c.id === chapterId; });
        if (!ch) return Promise.resolve({ ok: false });

        var snap = getBrainSnap();
        var pool = getQualifiedAtomsForChapter(chapterId, snap.allAtoms);
        if (pool.length === 0) {
          setProStatus('Chương "' + ch.shortTitle + '" chưa có hạt VIBE_CORE nào đạt điểm >= ' + state.minActionScore + '. Hãy giảm mức lọc hoặc chạy Chưng Cất Hàng Loạt trước!', true);
          return Promise.resolve({ ok: false });
        }

        // Gioi han toi da 125 hat chat luong cao nhat cho 1 chuong (chia Map 25 hat/me -> toi da 5 me Map + 1 Reduce)
        var targetAtoms = pool.slice(0, 125);
        var validCodes = {};
        targetAtoms.forEach(function (a) { if (a.SourceCode) validCodes[String(a.SourceCode).toUpperCase()] = true; });

        var batches = [];
        var MAP_CHUNK = 25;
        for (var i = 0; i < targetAtoms.length; i += MAP_CHUNK) {
          batches.push(targetAtoms.slice(i, i + MAP_CHUNK));
        }

        var useMapReduce = batches.length > 1;
        setProStatus(
          'Đang tổng hợp sâu "' + ch.shortTitle + '" từ ' + targetAtoms.length + ' hạt VIBE_CORE' +
          (useMapReduce ? (' theo mô hình Map-Reduce 2 Vòng (' + batches.length + ' mẻ Map -> 1 vòng Reduce)...') : ' (1 vòng tổng hợp sâu)...'),
          false
        );

        var mapSummaries = [];
        var bIdx = 0;

        function formatAtomLine(a) {
          var stale = computeFreshnessInfo(a.PublishedAt).isStale ? ' [CU>6TH]' : '';
          var bt = a.BattleTested ? ' [DA_TEST_UU_TIEN_1]' : '';
          return '[' + a.SourceCode + '] (' + a.AtomType + ' | Diem:' + computeActionabilityScore(a) + '/10' + bt + stale + ') ' +
            a.AtomTitle + ' => ' + String(a.AtomTakeaway || '').replace(/\r?\n/g, ' ').substring(0, 320);
        }

        function runReduceStep(materialText) {
          setProgressPct(85, ch.shortTitle + ' — Vòng Reduce: Đang biên soạn chương sổ tay hoàn chỉnh...');
          var reducePrompt = [
            'Bạn là Principal Software Architect biên soạn CHƯƠNG CHUYÊN SÂU cho Bộ Sổ Tay Kỹ Năng Vibe Code Thực Chiến (dành cho Vibe Coder dùng laptop Windows phổ thông, ưu tiên hạ tầng 0 đồng bền vững và dễ mở rộng).',
            'CHƯƠNG ĐANG BIÊN SOẠN: ' + ch.title,
            'TRỌNG TÂM BẮT BUỘC: ' + ch.focusGuide,
            '',
            'LUẬT THÉP KHÔNG ĐƯỢC VI PHẠM:',
            '1. Trình bày bằng tiếng Việt có dấu chuẩn mực, văn bản sạch, sâu sắc, cụ thể từng bước làm được ngay; TUYỆT ĐỐI KHÔNG viết chung chung kiểu lý thuyết sách giáo khoa.',
            '2. Ưu tiên vị trí số 1 cho các mục có nhãn [DA_TEST_UU_TIEN_1] (kinh nghiệm đã kiểm chứng thực chiến) và các nguyên lý xuất hiện lặp lại từ nhiều nguồn.',
            '3. Gắn đúng mã trích dẫn gốc [FB-xxxx] / [VD-xxxx] / [GH-xxxx] / [EX-xxxx] / [ME-xxxx] ngay sau từng kỹ thuật quan trọng. Cấm bịa mã nguồn.',
            '4. Nếu kiến thức có nhãn [CU>6TH], nhắc nhẹ người dùng kiểm tra phiên bản mới nhất.',
            '',
            'CẤU TRÚC BẮT BUỘC CỦA CHƯƠNG (ĐỦ 5 PHẦN RÕ RÀNG):',
            '## 1. BẢN CHẤT & LUẬT VÀNG ĐỒNG THUẬN (3-6 nguyên lý thiết kế cốt lõi nhất của chương này)',
            '## 2. QUY TRÌNH THỰC CHIẾN TỪNG BƯỚC (Bước 1 -> Bước N, chi tiết làm theo được ngay)',
            '## 3. KỸ THUẬT, CÔNG CỤ & CHECKLIST BẮT BUỘC (tách rõ phần 0 đồng dùng ngay, thông số chuẩn)',
            '## 4. MẪU SUPER PROMPT / CẤU HÌNH ÁP DỤNG NGAY (viết đầy đủ dùng copy dán chạy được luôn)',
            '## 5. DANH SÁCH ĐEN ANTI-PATTERNS (những lỗi chết người tuyệt đối cấm AI lặp lại)',
            '',
            '=== DỮ LIỆU ĐẦU VÀO ĐÃ CHẮT LỌC (' + targetAtoms.length + ' HẠT VIBE_CORE) ===',
            materialText.substring(0, 26000)
          ].join('\n');

          return MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 5200, timeoutMs: 110000, prompt: reducePrompt }).then(function (r) {
            var md = String(r.text || '').trim();
            var foundCites = [];
            var seenC = {};
            var mC;
            var reC = /\[((?:FB|RD|VD|GH|AP|BK|VS|EX|ME)-[A-Z0-9]{3,8})\]/gi;
            while ((mC = reC.exec(md)) !== null) {
              var code = mC[1].toUpperCase();
              if (!seenC[code]) { seenC[code] = true; foundCites.push(code); }
            }

            state.chaptersData[chapterId] = {
              id: chapterId,
              title: ch.title,
              markdown: md,
              atomCount: targetAtoms.length,
              mapBatches: batches.length,
              citations: foundCites,
              model: r.model || 'Gemini',
              updatedAt: MOD_01_CORE_UTILS.nowIso()
            };
            return saveChaptersToDb().then(function () {
              setProgressPct(-1);
              setProStatus('HOÀN TẤT "' + ch.shortTitle + '" từ ' + targetAtoms.length + ' hạt (' + batches.length + ' mẻ Map-Reduce | ' + foundCites.length + ' mã nguồn trích dẫn)!', false);
              return { ok: true, chapter: state.chaptersData[chapterId] };
            });
          });
        }

        function runNextMapBatch() {
          if (!useMapReduce) {
            return runReduceStep(batches[0].map(formatAtomLine).join('\n'));
          }
          if (bIdx >= batches.length) {
            return runReduceStep(mapSummaries.join('\n\n================================\n\n'));
          }
          var curB = batches[bIdx++];
          var pct = Math.round(((bIdx - 1) / (batches.length + 1)) * 100);
          setProgressPct(pct, ch.shortTitle + ' — Vòng Map: Đang chắt lọc mẻ ' + bIdx + '/' + batches.length + ' (' + curB.length + ' hạt)...');

          var mapPrompt = [
            'VÒNG MAP (' + bIdx + '/' + batches.length + ') cho chương "' + ch.title + '".',
            'Hãy trích xuất ĐẦY ĐỦ mọi kỹ thuật thực chiến, bước làm, công cụ, câu lệnh Prompt, con số và lỗi cấm kỵ từ ' + curB.length + ' hạt dưới đây (giữ nguyên mọi mã trích dẫn [FB-xxxx]/[VD-xxxx]/[GH-xxxx]/[ME-xxxx], bỏ hoàn toàn nội dung trùng hoặc chung chung):',
            '',
            curB.map(formatAtomLine).join('\n')
          ].join('\n');

          return MOD_03_AI_ADAPTER.callAI({ tier: 'FAST', maxTokens: 2800, timeoutMs: 75000, prompt: mapPrompt }).then(function (mr) {
            mapSummaries.push('--- TỔNG HỢP MẺ MAP #' + bIdx + ' ---\n' + String(mr.text || '').trim());
            return runNextMapBatch();
          });
        }

        return runNextMapBatch().catch(function (err) {
          setProgressPct(-1);
          setProStatus('Lỗi tổng hợp "' + ch.shortTitle + '": ' + err.message, true);
          return { ok: false, error: err.message };
        });
      }

      function runSynthesizeAll8Chapters() {
        if (state.isSynthBusy) {
          state.stopSynthReq = true;
          setProStatus('Đang dừng sau chương hiện tại...', true);
          return;
        }
        state.isSynthBusy = true;
        state.stopSynthReq = false;
        render();

        var idx = 0, okCnt = 0;
        function nextCh() {
          if (state.stopSynthReq || idx >= CHAPTERS.length) {
            state.isSynthBusy = false;
            state.stopSynthReq = false;
            setProgressPct(-1);
            MOD_01_CORE_UTILS.AppToast.show('Đã tổng hợp sâu xong ' + okCnt + '/8 chương Sổ Tay Vibe Code!', 'ok');
            render();
            return;
          }
          var ch = CHAPTERS[idx++];
          state.activeChapterId = ch.id;
          render();
          synthesizeChapterMapReduce(ch.id).then(function (r) {
            if (r && r.ok) okCnt++;
            render();
            setTimeout(nextCh, 1200);
          });
        }
        nextCh();
      }

      /* 9. PERSONAL WAR-STORY [ME-xxxx] + TOP-20 ANTI-PATTERNS BLOCK */
      function addPersonalWarStoryAtom() {
        var ttlEl = document.getElementById('t9ProWarTitle');
        var bodyEl = document.getElementById('t9ProWarBody');
        var pilEl = document.getElementById('t9ProWarPillar');
        var typeEl = document.getElementById('t9ProWarType');
        var ttl = String((ttlEl && ttlEl.value) || '').trim();
        var body = String((bodyEl && bodyEl.value) || '').trim();
        if (!ttl || !body) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy nhập đủ Tiêu đề lỗi/kinh nghiệm và Cách xử lý thực tế!', 'warn');
        }
        var now = MOD_01_CORE_UTILS.nowIso();
        var code = 'ME-' + String(Date.now()).slice(-4);
        var atom = {
          AtomUUID: 'atom_' + code,
          WorkspaceId: MOD_00_CONFIG.DEFAULT_WORKSPACE_ID,
          SourceCode: code,
          SourceStore: 'personal_war_story',
          SourceRefId: code,
          SourceType: 'WAR_STORY',
          SourceTitle: 'Kinh nghiệm xương máu cá nhân: ' + ttl,
          SourceUrl: '',
          PillarCode: (pilEl && pilEl.value) || 'P6_QA_SEC',
          AtomType: (typeEl && typeEl.value) || 'ANTIPATTERN',
          AtomTitle: '[Kinh Nghiệm Cá Nhân] ' + ttl.substring(0, 95),
          AtomTakeaway: body.substring(0, 800),
          Tags: 'WAR_STORY, VIBE_CORE, PERSONAL',
          TopicClass: 'VIBE_CORE',
          ActionScore: 10,
          BattleTested: true,
          ConsensusCount: 3,
          PublishedAt: now.slice(0, 10),
          DistilledBy: 'PERSONAL_WAR_STORY',
          IsDeleted: false,
          UpdatedAt: now
        };
        MOD_02_STORAGE_ADAPTER.put('super_brain_atoms', atom).then(function () {
          if (ttlEl) ttlEl.value = '';
          if (bodyEl) bodyEl.value = '';
          MOD_01_CORE_UTILS.AppToast.show('Đã lưu kinh nghiệm xương máu [' + code + '] ở mức ưu tiên số 1 (Đã Test Thực Chiến)!', 'ok');
          if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.reload) {
            MOD_16_SUPER_BRAIN.reload().then(render);
          } else {
            render();
          }
        });
      }

      function buildTop20AntiPatternsBlock(allAtoms) {
        var antis = (allAtoms || []).filter(function (a) {
          if (!a || a.IsDeleted) return false;
          if (a.AtomType !== 'ANTIPATTERN') return false;
          return classifyTopicGatekeeper(a.AtomTitle, a.AtomTakeaway, a.Tags, a.SourceType) === 'VIBE_CORE';
        });
        antis.sort(function (a, b) {
          return (b.BattleTested ? 100 : 0) + computeActionabilityScore(b) - ((a.BattleTested ? 100 : 0) + computeActionabilityScore(a));
        });
        var top = antis.slice(0, 20);
        var lines = [
          '=== SỔ TAY ANTI-PATTERNS — DANH SÁCH ĐEN CẤM AI VI PHẠM (CHẮT LỌC TỪ SUPER BRAIN) ===',
          '(Dán khối này vào cuối mọi prompt giao việc cho AI IDE / Gemini Pro):',
          ''
        ];
        if (top.length === 0) {
          lines.push('1. CẤM hardcode API Key, Secret hoặc mật khẩu trong mã nguồn.');
          lines.push('2. CẤM xóa, đổi tên hoặc chèn giữa làm lệch cột Google Sheets / Database cũ.');
          lines.push('3. CẤM dùng alert(), confirm(), prompt() mặc định của trình duyệt.');
          lines.push('4. CẤM in toàn bộ mã nguồn dài ra khung chat làm treo trình duyệt RAM thấp.');
          lines.push('5. CẤM sửa code mù quá 3 lượt khi lỗi chưa hết — phải dừng quay về mốc backup.');
        } else {
          top.forEach(function (a, idx) {
            lines.push((idx + 1) + '. [' + a.SourceCode + '] ' + a.AtomTitle + ' — ' + String(a.AtomTakeaway || '').replace(/\r?\n/g, ' ').substring(0, 175));
          });
        }
        return lines.join('\n');
      }

      /* 10. XUAT TRON BO .agent/skills/ (1-CLICK .BAT DUNG 8 FILE SKILL + ANTI_PATTERNS + GEMINI.MD) */
      function buildAgentSkillsSetupBat() {
        var snap = getBrainSnap();
        var antiBlock = buildTop20AntiPatternsBlock(snap.allAtoms);
        var filesToCreate = [];

        CHAPTERS.forEach(function (ch) {
          var saved = state.chaptersData[ch.id];
          var bodyMd = (saved && saved.markdown)
            ? saved.markdown
            : ('# ' + ch.title + '\n\n' + ch.focusGuide + '\n\n## Top Hạt Tri Thức Liên Quan\n' +
                getQualifiedAtomsForChapter(ch.id, snap.allAtoms).slice(0, 15).map(function (a) {
                  return '- [' + a.SourceCode + '] **' + a.AtomTitle + '**: ' + String(a.AtomTakeaway || '').replace(/\r?\n/g, ' ').substring(0, 240);
                }).join('\n'));
          filesToCreate.push({
            relPath: '.agent\\skills\\' + ch.slug + '.md',
            content: '---\nname: ' + ch.slug + '\ndescription: ' + ch.title + '\n---\n\n' + bodyMd
          });
        });

        filesToCreate.push({
          relPath: '.agent\\rules\\ANTI_PATTERNS.md',
          content: antiBlock
        });

        var geminiRoot = [
          '# GEMINI.md — HIẾN PHÁP VIBE CODE CHUẨN HÓA (XUẤT TỪ VAM SUPER BRAIN V5.0)',
          '1. Đọc đủ 8 file kỹ năng trong `.agent/skills/` và luật cấm kỵ trong `.agent/rules/ANTI_PATTERNS.md` trước khi thi công.',
          '2. Bắt buộc chốt Spec & chia Phase nhỏ trước khi viết code; mỗi Phase chỉ sửa 2-4 file liên quan.',
          '3. Giữ nguyên 100% cột dữ liệu cũ (chỉ thêm cột mới ở cuối bảng), 0 hardcode API Key, 0 dùng alert/confirm.',
          '4. Chống lag RAM: phân trang 20 mục/trang, tách file modular <= 150KB, kiểm tra Responsive Mobile <768px.',
          '5. Trước khi bàn giao bắt buộc kiểm tra 0 lỗi cú pháp, 0 thiếu DOM ID, chạy Smoke Tests PASS 100%.'
        ].join('\n');
        filesToCreate.push({ relPath: 'GEMINI.md', content: geminiRoot });

        // Dung PowerShell Base64 ben trong .BAT de bao toan 100% tieng Viet UTF-8 khong bao gio vo font!
        var psLines = [
          '@echo off',
          'setlocal EnableExtensions',
          'chcp 65001 >nul',
          'title VAM SUPER BRAIN V5.0 - DUNG THU MUC .agent/skills/ (8 KY NANG VIBE CODE)',
          'echo Dang tao cay thu muc .agent\\skills\\ (8 file ky nang) + ANTI_PATTERNS.md + GEMINI.md...',
          'if not exist ".agent\\skills" mkdir ".agent\\skills"',
          'if not exist ".agent\\rules" mkdir ".agent\\rules"'
        ];

        function utf8ToBase64(str) {
          var bytes = new TextEncoder().encode(String(str || ''));
          var bin = '';
          for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
          return window.btoa(bin);
        }

        filesToCreate.forEach(function (fObj) {
          var b64 = utf8ToBase64(fObj.content);
          // Chia b64 thanh doan an toan tranh tran do dai dong cmd.exe
          var tmpB64 = '.agent\\tmp_b64.txt';
          psLines.push('del /q "' + tmpB64 + '" 2>nul');
          for (var c = 0; c < b64.length; c += 700) {
            psLines.push('>> "' + tmpB64 + '" echo ' + b64.substring(c, c + 700));
          }
          psLines.push('powershell -NoProfile -Command "$s=(Get-Content -Raw \'' + tmpB64 + '\') -replace \'\\s\',\'\'; [IO.File]::WriteAllBytes(\'' + fObj.relPath + '\',[Convert]::FromBase64String($s))"');
          psLines.push('echo   [OK] ' + fObj.relPath);
        });

        psLines.push('del /q ".agent\\tmp_b64.txt" 2>nul');
        psLines.push('echo.');
        psLines.push('echo HOAN TAT! Da dung xong bo 8 file ky nang trong .agent\\skills\\ + ANTI_PATTERNS.md + GEMINI.md!');
        psLines.push('pause');

        return {
          fileName: 'VAM_SETUP_8_AGENT_SKILLS_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.bat',
          content: psLines.join('\r\n')
        };
      }

      /* 11. XUAT CAM NANG 8 CHUONG DANG HTML OFFLINE (IN A4 + TIM KIEM) */
      function buildFull8ChaptersHtml() {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var snap = getBrainSnap();
        var sectionsHtml = CHAPTERS.map(function (ch) {
          var saved = state.chaptersData[ch.id];
          var bodyTxt = (saved && saved.markdown)
            ? saved.markdown
            : '(Chưa chạy Tổng Hợp Sâu cho chương này — đang trích dẫn Top 10 hạt VIBE_CORE)\n\n' +
              getQualifiedAtomsForChapter(ch.id, snap.allAtoms).slice(0, 10).map(function (a) {
                return '- [' + a.SourceCode + '] ' + a.AtomTitle + ': ' + a.AtomTakeaway;
              }).join('\n');
          return '<section class="ch-sec" data-search="' + esc((ch.title + ' ' + bodyTxt).toLowerCase()) + '">' +
            '<h2>' + esc(ch.title) + '</h2>' +
            '<div class="meta">' + (saved ? ('Đã tổng hợp AI từ ' + saved.atomCount + ' hạt VIBE_CORE (' + saved.mapBatches + ' mẻ Map-Reduce) | Cập nhật: ' + String(saved.updatedAt || '').slice(0, 10)) : 'Bản trích dẫn tự động') + '</div>' +
            '<pre class="body-pre">' + esc(bodyTxt) + '</pre>' +
          '</section>';
        }).join('\n');

        return '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Bộ Sổ Tay Vibe Code 8 Chương Chuyên Sâu (VAM Super Brain V5.0)</title>' +
          '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:1040px;margin:0 auto;padding:24px;background:#f8fafc;color:#0f172a;line-height:1.6;}' +
          'input{width:100%;max-width:520px;padding:9px 13px;border:2px solid #2563eb;border-radius:8px;margin-bottom:18px;font-size:14px;}' +
          '.ch-sec{background:#fff;border:1px solid #cbd5e1;border-top:4px solid #2563eb;border-radius:10px;padding:16px 18px;margin-bottom:18px;}' +
          'h2{margin:0 0 6px 0;color:#1e3a8a;font-size:18px;}.meta{font-size:12px;color:#64748b;margin-bottom:10px;}' +
          '.body-pre{white-space:pre-wrap;font-family:system-ui,-apple-system,sans-serif;font-size:13.5px;margin:0;}@media print{input{display:none;}body{background:#fff;}}</style></head><body>' +
          '<h1>BỘ SỔ TAY VIBE CODE 8 CHƯƠNG CHUYÊN SÂU — VAM SUPER BRAIN V5.0</h1>' +
          '<input placeholder="Tìm nhanh kỹ thuật, câu lệnh, lỗi cấm kỵ trong cả 8 chương..." oninput="var q=this.value.toLowerCase();document.querySelectorAll(\'.ch-sec\').forEach(function(s){s.style.display=s.dataset.search.indexOf(q)!==-1?\'block\':\'none\';});">' +
          sectionsHtml + '</body></html>';
      }

      function triggerDownload(fileName, content, mime) {
        var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = fileName;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      function bindCitedChipsIn(container) {
        if (!container) return;
        var chips = container.querySelectorAll('[data-t9-rag-cite], [data-t9pro-cite]');
        for (var i = 0; i < chips.length; i++) {
          chips[i].onclick = function () {
            var code = this.getAttribute('data-t9-rag-cite') || this.getAttribute('data-t9pro-cite');
            if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.openSourceCitationModal) {
              MOD_16_SUPER_BRAIN.openSourceCitationModal(code, null);
            }
          };
        }
      }

      function loadChaptersFromDb() {
        return MOD_02_STORAGE_ADAPTER.getByKey('app_meta', CHAPTERS_META_KEY).then(function (rec) {
          if (rec && rec.chapters && typeof rec.chapters === 'object') state.chaptersData = rec.chapters;
          return state.chaptersData;
        }).catch(function () { return state.chaptersData; });
      }

      function saveChaptersToDb() {
        return MOD_02_STORAGE_ADAPTER.put('app_meta', {
          MetaKey: CHAPTERS_META_KEY,
          chapters: state.chaptersData,
          UpdatedAt: MOD_01_CORE_UTILS.nowIso()
        });
      }

      function render() {
        var snap = getBrainSnap();
        var atoms = snap.allAtoms || [];
        var catalog = snap.sourceCatalog || [];

        var vibeCoreCount = 0, sideTechCount = 0, aiPureCount = 0, battleCount = 0, staleCount = 0;
        atoms.forEach(function (a) {
          var cls = a.TopicClass || classifyTopicGatekeeper(a.AtomTitle, a.AtomTakeaway, a.Tags, a.SourceType);
          if (cls === 'VIBE_CORE') vibeCoreCount++; else sideTechCount++;
          if (a.DistilledBy === 'GEMINI_AI' || a.DistilledBy === 'EXPERT_SURGERY' || a.DistilledBy === 'VIDEO_3MIN_STUDIO' || a.DistilledBy === 'PERSONAL_WAR_STORY') aiPureCount++;
          if (a.BattleTested) battleCount++;
          if (computeFreshnessInfo(a.PublishedAt).isStale) staleCount++;
        });

        var aiDoneRef = {};
        atoms.forEach(function (a) {
          if ((a.DistilledBy === 'GEMINI_AI' || a.DistilledBy === 'VIDEO_3MIN_STUDIO' || a.DistilledBy === 'EXPERT_SURGERY') && a.SourceRefId) aiDoneRef[a.SourceRefId] = true;
        });
        var pendingVibeSrc = catalog.filter(function (s) {
          return !aiDoneRef[s.refId] && String(s.rawText || '').trim().length >= 70 && classifyTopicGatekeeper(s.title, s.rawText, '', s.sourceKind) === 'VIBE_CORE';
        }).length;

        var setT = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = String(v); };
        setT('t9ProStatVibeCore', vibeCoreCount);
        setT('t9ProStatSideTech', sideTechCount);
        setT('t9ProStatAiPure', aiPureCount);
        setT('t9ProStatPendingDistill', pendingVibeSrc);
        setT('t9ProStatBattle', battleCount);
        setT('t9ProStatStale', staleCount);
        setT('tab9ProDoneChCnt', Object.keys(state.chaptersData).length + '/8');

        var bAutoDist = document.getElementById('btnT9ProAutoDistill');
        if (bAutoDist) {
          bAutoDist.textContent = state.isDistillingAuto ? 'Tạm Dừng Chưng Cất Hàng Loạt' : ('Chưng Cất Sâu Hàng Loạt (' + pendingVibeSrc + ' nguồn VIBE_CORE)');
          bAutoDist.className = state.isDistillingAuto ? 'btn btn-red' : 'btn btn-green';
        }
        var bAll8 = document.getElementById('btnT9ProSynthAll8');
        if (bAll8) {
          bAll8.textContent = state.isSynthBusy ? 'Dừng Tổng Hợp 8 Chương' : 'Tổng Hợp Sâu Cả 8 Chương (Auto Map-Reduce)';
        }

        // Render Consensus Golden Rules Strip
        var conBox = document.getElementById('t9ProConsensusBox');
        if (conBox) {
          var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
          var golden = buildConsensusGoldenRules(atoms).slice(0, 8);
          if (golden.length === 0) {
            conBox.innerHTML = '<span class="muted">Chưa đủ dữ liệu đa nguồn để lập Bản Đồ Đồng Thuận (cần >= 2 nguồn cùng nhắc 1 kỹ thuật).</span>';
          } else {
            conBox.innerHTML = '<div class="t9pro-consensus-grid">' + golden.map(function (g) {
              return '<div class="t9pro-cons-card ' + (g.isGolden ? 'is-gold' : '') + '">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">' +
                  '<strong style="font-size:12.5px;color:var(--text-main);">' + esc(g.label) + '</strong>' +
                  '<span class="badge ' + (g.isGolden ? 'badge-amber' : 'badge-blue') + '" style="white-space:nowrap;">' + g.count + ' nguồn</span>' +
                '</div>' +
                '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
                  g.codes.slice(0, 6).map(function (c) {
                    return '<button type="button" class="t9-cite-chip" data-t9pro-cite="' + esc(c) + '">[' + esc(c) + ']</button>';
                  }).join('') +
                  (g.codes.length > 6 ? ('<span class="muted" style="font-size:10.5px;">+' + (g.codes.length - 6) + ' nguồn</span>') : '') +
                '</div>' +
              '</div>';
            }).join('') + '</div>';
            bindCitedChipsIn(conBox);
          }
        }

        // Render 8 Chapter Sidebar List
        var chListEl = document.getElementById('t9ProChapterList');
        var chDetailEl = document.getElementById('t9ProChapterDetail');
        if (!chListEl || !chDetailEl) return;

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        chListEl.innerHTML = CHAPTERS.map(function (ch) {
          var qualifiedCnt = getQualifiedAtomsForChapter(ch.id, atoms).length;
          var isDone = Boolean(state.chaptersData[ch.id] && state.chaptersData[ch.id].markdown);
          var isSel = state.activeChapterId === ch.id;
          return '<div class="list-item ' + (isSel ? 'selected' : '') + '" data-t9pro-ch="' + esc(ch.id) + '" style="margin-bottom:6px;cursor:pointer;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:5px;margin-bottom:2px;">' +
              '<strong style="font-size:12.5px;">' + esc(ch.shortTitle) + '</strong>' +
              '<span class="badge ' + (isDone ? 'badge-green' : 'badge-blue') + '">' + (isDone ? 'Đã viết sâu' : (qualifiedCnt + ' hạt')) + '</span>' +
            '</div>' +
            '<div class="muted" style="font-size:11px;">' + qualifiedCnt + ' hạt VIBE_CORE đủ chuẩn' + (qualifiedCnt > 25 ? ' (Map-Reduce 2 vòng)' : '') + '</div>' +
          '</div>';
        }).join('');

        var chRows = chListEl.querySelectorAll('[data-t9pro-ch]');
        for (var i = 0; i < chRows.length; i++) {
          chRows[i].onclick = function () {
            state.activeChapterId = this.getAttribute('data-t9pro-ch');
            render();
          };
        }

        // Render Active Chapter Workspace
        var activeCh = CHAPTERS.find(function (c) { return c.id === state.activeChapterId; }) || CHAPTERS[0];
        var chAtoms = getQualifiedAtomsForChapter(activeCh.id, atoms);
        var savedCh = state.chaptersData[activeCh.id] || null;

        chDetailEl.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--border);">' +
            '<div style="flex:1;min-width:240px;">' +
              '<h3 style="margin:0 0 4px 0;font-size:15.5px;color:var(--primary);">' + esc(activeCh.title) + '</h3>' +
              '<div class="muted" style="font-size:12px;">' + esc(activeCh.focusGuide) + '</div>' +
              '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;">' +
                '<span class="badge badge-blue">Đầu vào: ' + chAtoms.length + ' hạt VIBE_CORE (Điểm >= ' + state.minActionScore + ')</span>' +
                (chAtoms.length > 25 ? '<span class="badge badge-amber">Tự động chạy Map-Reduce 2 Vòng (' + Math.ceil(Math.min(125, chAtoms.length) / 25) + ' mẻ Map)</span>' : '') +
                (savedCh ? ('<span class="badge badge-green">Đã tổng hợp (' + savedCh.citations.length + ' mã trích dẫn | ' + String(savedCh.updatedAt || '').slice(0, 10) + ')</span>') : '<span class="badge">Chưa tổng hợp AI</span>') +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">' +
            '<button type="button" class="btn btn-primary" id="btnT9ProSynthOneCh" style="background:#7c3aed;border-color:#7c3aed;font-weight:800;padding:8px 13px;">Tổng Hợp Sâu Chương Này (Map-Reduce)</button>' +
            '<button type="button" class="btn" id="btnT9ProConflictOneCh" style="border-color:#f59e0b;color:#b45309;font-weight:700;">Soi Mâu Thuẫn Chuyên Gia</button>' +
            (savedCh ? '<button type="button" class="btn btn-green" id="btnT9ProDlOneChMd">Xuất .MD Nạp NotebookLM</button>' : '') +
            (savedCh ? '<button type="button" class="btn" id="btnT9ProCopyOneChMd">Copy Chương Này</button>' : '') +
          '</div>' +

          '<div id="t9ProConflictBox" class="t9-rag-answer" style="display:' + (state.lastConflictReport ? 'block' : 'none') + ';margin-bottom:10px;border-left:4px solid #f59e0b;background:#fffbeb;max-height:260px;">' +
            (state.lastConflictReport ? MOD_16_SUPER_BRAIN.renderCitedAnswerHtml(state.lastConflictReport) : '') +
          '</div>' +

          (savedCh && savedCh.markdown
            ? ('<div id="t9ProChapterMdOut" class="t9-rag-answer" style="max-height:520px;font-size:13px;line-height:1.65;">' +
                MOD_16_SUPER_BRAIN.renderCitedAnswerHtml(savedCh.markdown) +
              '</div>')
            : ('<div class="state-box">' +
                '<h4>Chương này đang chờ bạn bấm Tổng Hợp Sâu</h4>' +
                '<p>Đang có sẵn <strong>' + chAtoms.length + ' hạt tri thức VIBE_CORE</strong> thuộc chuyên đề này. Bấm nút <strong>Tổng Hợp Sâu Chương Này (Map-Reduce)</strong> ở trên để AI đọc toàn bộ hạt theo từng mẻ 25 hạt rồi viết ra bản hướng dẫn thực chiến đầy đủ 5 phần kèm mã trích dẫn gốc!</p>' +
                (chAtoms.length > 0
                  ? ('<div style="text-align:left;margin-top:10px;padding:8px 10px;background:#f8fafc;border-radius:7px;font-size:12px;"><strong>Xem trước Top 5 hạt đầu vào sẽ được AI đọc:</strong><br>' +
                      chAtoms.slice(0, 5).map(function (a) {
                        return '• [' + esc(a.SourceCode) + '] (Điểm ' + computeActionabilityScore(a) + '/10' + (a.BattleTested ? ' | Đã Test' : '') + ') ' + esc(a.AtomTitle);
                      }).join('<br>') +
                    '</div>')
                  : '') +
              '</div>'));

        bindCitedChipsIn(chDetailEl);

        var bSynth1 = document.getElementById('btnT9ProSynthOneCh');
        if (bSynth1) {
          bSynth1.onclick = function () {
            var btn = this;
            btn.disabled = true; btn.textContent = 'Đang chạy Map-Reduce tổng hợp sâu...';
            synthesizeChapterMapReduce(activeCh.id).then(function () {
              btn.disabled = false; btn.textContent = 'Tổng Hợp Sâu Chương Này (Map-Reduce)';
              render();
            });
          };
        }
        var bConf = document.getElementById('btnT9ProConflictOneCh');
        if (bConf) bConf.onclick = function () { runAiConflictResolver(activeCh.id); };

        var bDl1 = document.getElementById('btnT9ProDlOneChMd');
        if (bDl1 && savedCh) {
          bDl1.onclick = function () {
            var header = '# ' + activeCh.title + '\n- Xuất từ VAM Super Brain V5.0 (' + savedCh.atomCount + ' hạt VIBE_CORE) — Sẵn sàng nạp NotebookLM tạo Audio Podcast!\n\n';
            triggerDownload(activeCh.slug + '_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.md', header + savedCh.markdown, 'text/markdown;charset=utf-8');
            MOD_01_CORE_UTILS.AppToast.show('Đã tải file .MD của ' + activeCh.shortTitle + ' để nạp vào NotebookLM!', 'ok');
          };
        }
        var bCp1 = document.getElementById('btnT9ProCopyOneChMd');
        if (bCp1 && savedCh) {
          bCp1.onclick = function () {
            MOD_01_CORE_UTILS.copyPlainText(savedCh.markdown, 'Đã Copy toàn bộ ' + activeCh.shortTitle + '!');
          };
        }
      }

      function bindControls() {
        var bAutoD = document.getElementById('btnT9ProAutoDistill');
        if (bAutoD) bAutoD.onclick = function () { runAutoPilotDeepDistill(0); };

        var bAuto20 = document.getElementById('btnT9ProDistill20');
        if (bAuto20) bAuto20.onclick = function () { runAutoPilotDeepDistill(20); };

        var bDedup = document.getElementById('btnT9ProDedup');
        if (bDedup) bDedup.onclick = runSemanticDeduplicator;

        var bAll8 = document.getElementById('btnT9ProSynthAll8');
        if (bAll8) bAll8.onclick = runSynthesizeAll8Chapters;

        var bSkillsBat = document.getElementById('btnT9ProExportSkillsBat');
        if (bSkillsBat) {
          bSkillsBat.onclick = function () {
            var bat = buildAgentSkillsSetupBat();
            triggerDownload(bat.fileName, bat.content, 'text/plain;charset=utf-8');
            MOD_01_CORE_UTILS.AppToast.show('Đã tải ' + bat.fileName + '! Nhấp đúp trong thư mục dự án mới để tự dựng 8 file .agent/skills/ + ANTI_PATTERNS.md + GEMINI.md!', 'ok');
          };
        }

        var bHtml8 = document.getElementById('btnT9ProExport8ChHtml');
        if (bHtml8) {
          bHtml8.onclick = function () {
            triggerDownload('VAM_SO_TAY_VIBE_CODE_8_CHUONG_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.html', buildFull8ChaptersHtml(), 'text/html;charset=utf-8');
            MOD_01_CORE_UTILS.AppToast.show('Đã xuất Bộ Sổ Tay 8 Chương dạng .HTML (có tìm kiếm offline & in A4)!', 'ok');
          };
        }

        var bAntiCp = document.getElementById('btnT9ProCopyAntiPatterns');
        if (bAntiCp) {
          bAntiCp.onclick = function () {
            var txt = buildTop20AntiPatternsBlock(getBrainSnap().allAtoms);
            MOD_01_CORE_UTILS.copyPlainText(txt, 'Đã Copy khối Top 20 Luật Cấm Kỵ (Anti-Patterns) để dán vào cuối mọi prompt giao việc!');
          };
        }

        var bAddWar = document.getElementById('btnT9ProAddWarStory');
        if (bAddWar) bAddWar.onclick = addPersonalWarStoryAtom;

        var chkCore = document.getElementById('chkT9ProOnlyVibeCore');
        if (chkCore) {
          chkCore.onchange = function () { state.onlyVibeCore = Boolean(this.checked); render(); };
        }
        var selMin = document.getElementById('selT9ProMinScore');
        if (selMin) {
          selMin.onchange = function () { state.minActionScore = Number(this.value || 4); render(); };
        }
      }

      return {
        init: function () { bindControls(); return loadChaptersFromDb().then(render); },
        render: render,
        CHAPTERS: CHAPTERS,
        classifyTopicGatekeeper: classifyTopicGatekeeper,
        computeActionabilityScore: computeActionabilityScore,
        computeFreshnessInfo: computeFreshnessInfo,
        mapAtomToChapters: mapAtomToChapters,
        buildConsensusGoldenRules: buildConsensusGoldenRules,
        buildTop20AntiPatternsBlock: buildTop20AntiPatternsBlock,
        buildAgentSkillsSetupBat: buildAgentSkillsSetupBat
      };
    })();
    /* === MODULE MOD_20_BRAIN_PRO END === */
