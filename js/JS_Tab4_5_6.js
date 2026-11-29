/* =========================================================================
     * === MODULE MOD_08_TAB5_MMO_STUDIO START ===
     * TASK 2.4: Xuong MMO & Kiem Tien Thuc Chien (Uu tien #1: EdTech EMI/CLIL)
     * - Keo nguyen lieu Tab 1 + Tab 3 -> Brainstorm 4 chi so kha thi
     * - Cay 6 Nut Cam Tay Chi Viec + 3-4 Nut Goi Y Di Sau Dong o cuoi moi buoc
     * - Checklist 30 ngay co o tick tu tinh % hoan thanh
     * ========================================================================= */
    var MOD_08_TAB5_MMO_STUDIO = (function () {
      var STAGES = [
        {
          id: 1, key: 'Stage1_MarketAndPricing', short: '1. Thị trường & Giá',
          title: 'Chặng 1: Thị Trường Ngách, Chân Dung Khách Hàng & Bảng Giá Bán',
          deepDives: [
            'Soạn kịch bản phỏng vấn 5 giáo viên Toán/Lý/Hóa tìm điểm đau thật',
            'Thiết kế bảng giá 3 gói (Miễn phí / Giáo viên Pro / Tổ bộ môn)',
            'Phân tích đối thủ hiện tại & 1 lợi thế khác biệt không ai có'
          ]
        },
        {
          id: 2, key: 'Stage2_Mvp7Days', short: '2. Chốt MVP 7 ngày',
          title: 'Chặng 2: Chốt Phiên Bản MVP 7 Ngày (Tối Giản — Ra Tiền Nhanh)',
          deepDives: [
            'Cắt bỏ 80% tính năng thừa, chỉ giữ đúng 3 nút ăn tiền cho bản MVP',
            'Vẽ luồng màn hình người dùng (User Flow) từ lúc mở App đến lúc trả tiền',
            'Lập kế hoạch 7 ngày làm từng ngày (mỗi ngày 1-2 giờ)'
          ]
        },
        {
          id: 3, key: 'Stage3_PrdAndPrompts', short: '3. PRD & Prompt Vibe Code',
          title: 'Chặng 3: Đẻ Tài Liệu PRD & Chuỗi Prompt Giao AI Vibe Code',
          deepDives: [
            'Viết Prompt số 1: Dựng khung Single-file HTML + IndexedDB siêu nhẹ',
            'Viết Prompt số 2: Thiết kế 4 Tabs Google Sheets + Code.gs lưu tiến độ giáo viên',
            'Viết Prompt số 3: Tạo kho thuật ngữ & mẫu câu giảng bài EMI (Toán/Lý/Hóa)'
          ]
        },
        {
          id: 4, key: 'Stage4_RepoAndDeploy0Dong', short: '4. Repo & Deploy 0 đồng',
          title: 'Chặng 4: Chọn GitHub Repo Phù Hợp & Triển Khai Hạ Tầng 0 Đồng',
          deepDives: [
            'So sánh 3 phương án Deploy 0 đồng: Google Apps Script vs Cloudflare Pages vs GitHub Pages',
            'Thiết kế cơ chế chống chia sẻ tài khoản & mở khóa bằng mã kích hoạt đơn giản',
            'Lộ trình nâng cấp từ 0 đồng (50 GV) lên 1.000 GV bằng Supabase Free'
          ]
        },
        {
          id: 5, key: 'Stage5_TrafficAndAffiliate', short: '5. Traffic & Affiliate',
          title: 'Chặng 5: Kế Hoạch Kéo Traffic Tự Nhiên & Hệ Thống Affiliate / Cộng Tác Viên',
          deepDives: [
            'Viết 5 bài mồi giá trị thật (tặng bộ mẫu câu giảng bài EMI) đăng Group Giáo Viên',
            'Thiết kế chương trình Affiliate 30% hoa hồng cho giáo viên giới thiệu đồng nghiệp',
            'Tạo phễu Lead Magnet: Bản dùng thử 3 ngày miễn phí tự thu Email/Zalo'
          ]
        },
        {
          id: 6, key: 'Stage6_Checklist30DaysJson', short: '6. Checklist 30 ngày',
          title: 'Chặng 6: Checklist Thực Chiến 30 Ngày (Có Ô Tick Tự Tính % Tiến Độ)',
          deepDives: [
            'Tạo thêm 5 đầu việc kiểm thử với 3 giáo viên dùng thử đầu tiên (Beta Test)',
            'Tạo 5 đầu việc tối ưu chuyển đổi để có 10 đơn hàng trả phí đầu tiên',
            'Tạo kịch bản chăm sóc giữ chân khách hàng gia hạn tháng thứ 2'
          ]
        }
      ];

      var OFFLINE_EMI_TEMPLATES = [
        {
          title: 'EMI Classroom Coach — App Luyện Giảng Bài Toán / Lý / Hóa Bằng Tiếng Anh Cho Giáo Viên',
          niche: '8A_EDTECH_EMI_CLIL',
          pitch: 'Giúp giáo viên phổ thông Việt Nam tự tin giảng bài môn chuyên ngành bằng Tiếng Anh chỉ sau 15 phút luyện mỗi ngày: kho thuật ngữ chuyên môn có phiên âm IPA, mẫu câu điều hành lớp học (Classroom English), và AI đóng vai học sinh phản biện.',
          metrics: { speed: 9, demand: 9, zeroCost: 10, scale: 9 }
        },
        {
          title: 'CLIL Lesson Builder — Trợ Lý Chuyển Giáo Án Tiếng Việt Sang Song Ngữ Anh-Việt (Toán-Khoa Học)',
          niche: '8A_EDTECH_EMI_CLIL',
          pitch: 'Giáo viên dán bài giảng hoặc đề kiểm tra Tiếng Việt -> App tự động chuyển thành phiếu bài tập song ngữ CLIL, bảng từ vựng chuyên ngành cuối trang và lời thoại giảng bài đọc mẫu từng bước cho giáo viên.',
          metrics: { speed: 9, demand: 8, zeroCost: 9, scale: 9 }
        },
        {
          title: 'STEM Pronunciation & Drill PWA — App Học Sinh & Giáo Viên Luyện Đọc Công Thức Toán-Lý-Hóa-Sinh',
          niche: '8A_EDTECH_EMI_CLIL',
          pitch: 'Giải quyết nỗi sợ lớn nhất của giáo viên EMI: đọc sai công thức toán học (phân số, căn bậc hai, phương trình hóa học, tên nguyên tố). Tích hợp bài luyện nghe-nhắc lại 5 phút + bảng xếp hạng nhẹ chạy mượt trên điện thoại.',
          metrics: { speed: 10, demand: 8, zeroCost: 10, scale: 8 }
        }
      ];

      var state = {
        allRecords: [],
        selectedId: null,
        activeStage: 1,
        searchQuery: '',
        brainstormIdeas: [],
        viewMode: 'list'
      };

      function buildDefaultChecklist30Days(projectTitle) {
        return [
          { day: 'Ngày 1-3', text: 'Phỏng vấn nhanh 5 giáo viên môn chuyên ngành (Toán/Lý/Hóa/Sinh/Tin) hỏi nỗi đau khi dạy EMI.', done: false },
          { day: 'Ngày 4-5', text: 'Chốt đúng 3 tính năng MVP lõi cho "' + projectTitle + '" và vẽ luồng màn hình đơn giản.', done: false },
          { day: 'Ngày 6-9', text: 'Dùng Prompt Vibe Code dựng bản Single-file HTML + IndexedDB chạy mượt trên laptop & điện thoại.', done: false },
          { day: 'Ngày 10-12', text: 'Nạp bộ dữ liệu mẫu đầu tiên (100 thuật ngữ + 30 mẫu câu giảng bài EMI chuẩn).', done: false },
          { day: 'Ngày 13-15', text: 'Deploy 0 đồng lên Cloudflare Pages hoặc Google Apps Script, kiểm thử trên điện thoại thật.', done: false },
          { day: 'Ngày 16-18', text: 'Mời 5 giáo viên dùng thử miễn phí (Beta Test) và ghi nhận 3 lỗi/góp ý lớn nhất.', done: false },
          { day: 'Ngày 19-21', text: 'Sửa lỗi theo góp ý Beta, gắn trang giới thiệu + bảng giá + mã kích hoạt đơn giản.', done: false },
          { day: 'Ngày 22-25', text: 'Đăng 3 bài chia sẻ giá trị thật kèm link dùng thử miễn phí vào cộng đồng giáo viên STEM/EMI.', done: false },
          { day: 'Ngày 26-28', text: 'Chốt 5-10 khách hàng trả phí đầu tiên và kích hoạt chính sách Affiliate giới thiệu đồng nghiệp.', done: false },
          { day: 'Ngày 29-30', text: 'Tổng kết doanh thu tháng 1, đo tỷ lệ quay lại và chốt tính năng nâng cấp V1.1.', done: false }
        ];
      }

      function computeCompletionPercent(project) {
        if (!project) return 0;
        var stageFilled = 0;
        for (var s = 1; s <= 5; s++) {
          var key = STAGES[s - 1].key;
          if (String(project[key] || '').trim().length > 20) stageFilled++;
        }
        var chkList = parseChecklist(project.Stage6_Checklist30DaysJson);
        var chkRatio = 0;
        if (chkList.length > 0) {
          var doneCnt = chkList.filter(function (x) { return x.done; }).length;
          chkRatio = doneCnt / chkList.length;
        }
        // 50% tu 5 chang noi dung + 50% tu Checklist 30 ngay
        return Math.round((stageFilled / 5) * 50 + chkRatio * 50);
      }

      function parseChecklist(rawJson) {
        if (Array.isArray(rawJson)) return rawJson;
        try {
          var p = JSON.parse(String(rawJson || '[]'));
          return Array.isArray(p) ? p : [];
        } catch (e) {
          return [];
        }
      }

      function getSelectedIngredientIds() {
        var cardIds = [];
        var repoIds = [];
        var cChks = document.querySelectorAll('.mmo-pick-card:checked');
        for (var i = 0; i < cChks.length; i++) cardIds.push(cChks[i].value);
        var rChks = document.querySelectorAll('.mmo-pick-repo:checked');
        for (var j = 0; j < rChks.length; j++) repoIds.push(rChks[j].value);
        return { cardIds: cardIds, repoIds: repoIds };
      }

      function refreshIngredientPickers() {
        Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false),
          MOD_02_STORAGE_ADAPTER.getAll('repo_profiles', false)
        ]).then(function (res) {
          var cards = res[0] || [];
          var repos = res[1] || [];
          var cBox = document.getElementById('mmoPickCardsBox');
          var rBox = document.getElementById('mmoPickReposBox');
          if (cBox) {
            cBox.innerHTML = cards.length === 0
              ? '<span class="muted">Chưa có thẻ nào ở Tab 1.</span>'
              : cards.slice(0, 25).map(function (c) {
                  return '<label class="chip-pick-item"><input type="checkbox" class="mmo-pick-card" value="' +
                    MOD_01_CORE_UTILS.escapeHtmlSafe(c.CardUUID) + '"> [' +
                    MOD_01_CORE_UTILS.escapeHtmlSafe(c.CategoryCode || 'CAT') + '] ' +
                    MOD_01_CORE_UTILS.escapeHtmlSafe(c.ConceptTitle || '') + '</label>';
                }).join('');
          }
          if (rBox) {
            rBox.innerHTML = repos.length === 0
              ? '<span class="muted">Chưa có Repo nào ở Tab 3.</span>'
              : repos.slice(0, 25).map(function (r) {
                  return '<label class="chip-pick-item"><input type="checkbox" class="mmo-pick-repo" value="' +
                    MOD_01_CORE_UTILS.escapeHtmlSafe(r.RepoUUID) + '"> [' +
                    Number(r.FitScore || 0) + 'đ] ' +
                    MOD_01_CORE_UTILS.escapeHtmlSafe(r.RepoFullName || '') + '</label>';
                }).join('');
          }
        });
      }

      function renderBrainstormCards() {
        var box = document.getElementById('mmoBrainstormResults');
        if (!box) return;
        if (state.brainstormIdeas.length === 0) {
          box.style.display = 'none';
          return;
        }
        box.style.display = 'block';
        var html = '<div class="drawer-grid">';
        for (var i = 0; i < state.brainstormIdeas.length; i++) {
          var idea = state.brainstormIdeas[i];
          var m = idea.metrics || { speed: 8, demand: 8, zeroCost: 9, scale: 8 };
          html +=
            '<div class="drawer-box" style="background:#ffffff;">' +
              '<span class="badge badge-green">' + MOD_01_CORE_UTILS.escapeHtmlSafe(idea.niche || '8A_EDTECH_EMI_CLIL') + '</span>' +
              '<h4 style="margin:6px 0;font-size:14px;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(idea.title) + '</h4>' +
              '<p class="muted" style="margin:0 0 8px 0;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(idea.pitch) + '</p>' +
              '<div class="metric-4-grid">' +
                '<div class="metric-mini"><strong>' + m.speed + '/10</strong>MVP 7 ngày</div>' +
                '<div class="metric-mini"><strong>' + m.demand + '/10</strong>Nhu cầu trả</div>' +
                '<div class="metric-mini"><strong>' + m.zeroCost + '/10</strong>0 đồng</div>' +
                '<div class="metric-mini"><strong>' + m.scale + '/10</strong>Scale-up</div>' +
              '</div>' +
              '<button type="button" class="btn btn-primary" data-adopt-idea="' + i + '" style="width:100%;justify-content:center;">Chốt Ý Tưởng Này -&gt; Mở Cây 6 Bước</button>' +
            '</div>';
        }
        html += '</div>';
        box.innerHTML = html;

        var btns = box.querySelectorAll('[data-adopt-idea]');
        for (var j = 0; j < btns.length; j++) {
          btns[j].onclick = function () {
            var ideaObj = state.brainstormIdeas[Number(this.getAttribute('data-adopt-idea'))];
            if (ideaObj) createMmoProjectFromIdea(ideaObj);
          };
        }
      }

      function createMmoProjectFromIdea(ideaObj) {
        var picks = getSelectedIngredientIds();
        var defaultChk = buildDefaultChecklist30Days(ideaObj.title);
        var proj = {
          RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
          RecordType: 'MMO_PROJECT',
          NicheTag: ideaObj.niche || document.getElementById('mmoNicheSelect').value || '8A_EDTECH_EMI_CLIL',
          Title: ideaObj.title,
          LinkedCardIds: JSON.stringify(picks.cardIds),
          LinkedRepoIds: JSON.stringify(picks.repoIds),
          Stage1_MarketAndPricing: 'Mô tả dự án: ' + (ideaObj.pitch || '') + '\n\n(Bấm nút "Generate Stage (AI Viết Chặng Này)" bên dưới để AI triển khai chi tiết Thị trường, Chân dung khách hàng & Bảng giá 3 gói.)',
          Stage2_Mvp7Days: '',
          Stage3_PrdAndPrompts: '',
          Stage4_RepoAndDeploy0Dong: '',
          Stage5_TrafficAndAffiliate: '',
          Stage6_Checklist30DaysJson: JSON.stringify(defaultChk),
          CompletionPercent: 10,
          RawAssetContent: '',
          IsPinned: true
        };
        MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', proj).then(function (saved) {
          state.selectedId = saved.RecordUUID;
          state.activeStage = 1;
          MOD_01_CORE_UTILS.FlightRecorder.record('ACTION', 'MMO_CREATE_PROJECT', saved.Title);
          MOD_01_CORE_UTILS.AppToast.show('Đã chốt dự án MMO & mở Cây 6 Nút Cầm Tay Chỉ Việc!', 'ok');
          reload();
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
        });
      }

      function runAiBrainstorm() {
        var btn = document.getElementById('btnMmoBrainstormAi');
        var stEl = document.getElementById('mmoBrainstormStatus');
        var niche = document.getElementById('mmoNicheSelect').value;
        var customTopic = (document.getElementById('mmoCustomTopic').value || '').trim();
        var picks = getSelectedIngredientIds();

        btn.disabled = true;
        stEl.textContent = 'Đang nhờ AI (tầng SMART) phát 3 ý tưởng MMO kèm 4 chỉ số khả thi...';

        Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false),
          MOD_02_STORAGE_ADAPTER.getAll('repo_profiles', false)
        ]).then(function (res) {
          var cardsCtx = (res[0] || []).filter(function (c) { return picks.cardIds.indexOf(c.CardUUID) !== -1; })
            .map(function (c) { return c.ConceptTitle + ': ' + String(c.CoreSummary3Bullets || '').substring(0, 150); }).join('\n');
          var reposCtx = (res[1] || []).filter(function (r) { return picks.repoIds.indexOf(r.RepoUUID) !== -1; })
            .map(function (r) { return r.RepoFullName + ' (' + r.LicenseType + '): ' + String(r.CanDoSummary || '').substring(0, 150); }).join('\n');

          var prompt = [
            'Hãy đóng vai Cố vấn MMO & EdTech thực chiến cho Vibe Coder (ưu tiên hạ tầng 0 đồng HTML/JS + GAS/Cloudflare, làm ra tiền thật).',
            '- Ngách mục tiêu: ' + niche + ' (Lưu ý: nếu là 8A_EDTECH_EMI_CLIL thì tập trung tuyệt đối vào App dạy Tiếng Anh cho giáo viên học để dạy Toán, Lý, Hóa, Sinh, Tin, Khoa học bằng Tiếng Anh).',
            '- Yêu cầu riêng: ' + (customTopic || 'Đề xuất 3 sản phẩm thực tế dễ bán nhất trong 30 ngày.'),
            cardsCtx ? ('- Kiến thức kết hợp từ Tab 1:\n' + cardsCtx) : '',
            reposCtx ? ('- Repo nguồn mở kết hợp từ Tab 3:\n' + reposCtx) : '',
            '',
            'Trả về ĐÚNG 1 mảng JSON gồm 3 đối tượng:',
            '[{"title":"Tên sản phẩm hấp dẫn","niche":"' + niche + '","pitch":"Mô tả 2-3 câu rõ khách hàng trả tiền vì cái gì","metrics":{"speed":9,"demand":9,"zeroCost":10,"scale":8}}]'
          ].join('\n');

          return MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', jsonMode: true, maxTokens: 1600, prompt: prompt });
        }).then(function (aiRes) {
          btn.disabled = false;
          var raw = String(aiRes.text || '').trim();
          var m = raw.match(/\[[\s\S]*\]/);
          if (!m) throw new Error('AI không trả về đúng mảng JSON 3 ý tưởng.');
          var arr = JSON.parse(m[0]);
          if (!Array.isArray(arr) || arr.length === 0) throw new Error('Danh sách ý tưởng rỗng.');
          state.brainstormIdeas = arr.slice(0, 4);
          stEl.textContent = 'AI đã đề xuất xong ' + state.brainstormIdeas.length + ' ý tưởng (' + aiRes.elapsedMs + 'ms)!';
          renderBrainstormCards();
        }).catch(function (err) {
          btn.disabled = false;
          stEl.textContent = 'Chưa gọi được AI (' + err.message + ') -> Đã nạp sẵn 3 ý tưởng mẫu EMI/CLIL 0 đồng để bạn dùng ngay!';
          state.brainstormIdeas = OFFLINE_EMI_TEMPLATES.slice();
          renderBrainstormCards();
          MOD_01_CORE_UTILS.AppToast.show('Chuyển sang 3 mẫu EMI/CLIL 0 đồng (kiểm tra API Key trong Phòng Máy nếu muốn dùng AI).', 'warn');
        });
      }

      /* Sinh noi dung cho tung chang (1..6) hoac mo rong sau theo nut goi y */
      function generateStageWithAI(project, stageObj, deepDivePrompt) {
        var stEl = document.getElementById('mmoStageAiStatus');
        if (stEl) stEl.textContent = 'Đang gọi AI (tầng SMART) viết chi tiết cho ' + stageObj.short + '...';

        var prompt = [
          'Bạn là Giám đốc Sản phẩm & Vibe Code Coach cầm tay chỉ việc cho dự án MMO sau:',
          '- Dự án: ' + project.Title,
          '- Ngách: ' + project.NicheTag + ' (Ưu tiên #1: EdTech EMI/CLIL cho giáo viên dạy môn chuyên ngành bằng Tiếng Anh)',
          '- Giai đoạn đang làm: ' + stageObj.title,
          '- Ngữ cảnh Chặng 1: ' + String(project.Stage1_MarketAndPricing || '').substring(0, 800),
          deepDivePrompt
            ? ('- YÊU CẦU MỞ RỘNG SÂU CỤ THỂ: ' + deepDivePrompt)
            : ('- Yêu cầu: Viết hướng dẫn cầm tay chỉ việc cụ thể, hành động được ngay hôm nay cho ' + stageObj.title + '. Trình bày văn bản thuần sạch tiếng Việt có dấu, không dùng ký tự Markdown thừa.'),
          stageObj.id === 6
            ? '\nLƯU Ý ĐẶC BIỆT CHO CHẶNG 6: Trả về ĐÚNG mảng JSON các đầu việc mới dạng [{"day":"Bổ sung","text":"Nội dung việc cần làm cụ thể","done":false}] để cộng thêm vào Checklist.'
            : ''
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({
          tier: 'SMART',
          jsonMode: stageObj.id === 6,
          maxTokens: 2200,
          prompt: prompt
        }).then(function (res) {
          if (stageObj.id === 6) {
            var m = String(res.text || '').match(/\[[\s\S]*\]/);
            var added = m ? JSON.parse(m[0]) : [];
            var curr = parseChecklist(project.Stage6_Checklist30DaysJson);
            if (Array.isArray(added) && added.length > 0) {
              added.forEach(function (it) {
                if (it && it.text) curr.push({ day: it.day || 'Mở rộng', text: String(it.text), done: false });
              });
              project.Stage6_Checklist30DaysJson = JSON.stringify(curr);
            }
          } else {
            var key = stageObj.key;
            var header = deepDivePrompt ? ('\n\n=== MỞ RỘNG SÂU: ' + deepDivePrompt + ' ===\n') : '';
            project[key] = (deepDivePrompt && project[key] ? project[key] : '') + header + String(res.text || '').trim();
          }
          project.CompletionPercent = computeCompletionPercent(project);
          return MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', project).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('AI đã viết xong ' + stageObj.short + ' (' + res.elapsedMs + 'ms)!', 'ok');
            reload();
          });
        }).catch(function (err) {
          if (stEl) stEl.textContent = 'Lỗi AI: ' + err.message + ' (Hãy kiểm tra Gemini API Key trong Engine Room hoặc tự gõ tay vào khung bên trên).';
          MOD_01_CORE_UTILS.AppToast.show('Lỗi gọi AI: ' + err.message, 'err');
        });
      }

      function reload() {
        refreshIngredientPickers();
        return MOD_02_STORAGE_ADAPTER.getAll('mmo_and_assets', false).then(function (rows) {
          rows = rows.filter(function (r) {
            return r.RecordType === 'MMO_PROJECT' || r.RecordType === 'MMO_IDEA_SEED';
          });
          rows.sort(function (a, b) {
            if (Boolean(b.IsPinned) !== Boolean(a.IsPinned)) return b.IsPinned ? 1 : -1;
            return String(b.UpdatedAt || '').localeCompare(String(a.UpdatedAt || ''));
          });
          state.allRecords = rows;
          render();
        });
      }

      function setSearch(q) {
        state.searchQuery = String(q || '').trim().toLowerCase();
        render();
      }

      function computeProjectStageIndex(proj) {
        if (!proj) return 0;
        var pct = Number(proj.CompletionPercent || 0);
        if (pct >= 90) return 5;
        if (String(proj.Stage5_TrafficAndAffiliate || '').trim()) return 4;
        if (String(proj.Stage4_RepoAndDeploy0Dong || '').trim()) return 3;
        if (String(proj.Stage3_PrdAndPrompts || '').trim()) return 2;
        if (String(proj.Stage2_Mvp7Days || '').trim()) return 1;
        return 0;
      }

      function renderKanbanBoard() {
        var kbEl = document.getElementById('tab5KanbanBoard');
        var ldWrap = document.getElementById('tab5ListDetailWrap');
        var bList = document.getElementById('btnTab5ViewList');
        var bKb = document.getElementById('btnTab5ViewKanban');
        if (bList) bList.classList.toggle('active', state.viewMode !== 'kanban');
        if (bKb) bKb.classList.toggle('active', state.viewMode === 'kanban');
        if (!kbEl || !ldWrap) return;

        if (state.viewMode !== 'kanban') {
          kbEl.style.display = 'none';
          ldWrap.style.display = '';
          return;
        }
        kbEl.style.display = 'block';
        ldWrap.style.display = 'none';

        var stageCols = [
          '1. Ý Tưởng & Giá',
          '2. Chốt MVP 7 Ngày',
          '3. PRD & Vibe Code',
          '4. Repo & Deploy 0đ',
          '5. Traffic & Affiliate',
          '6. Ra Mắt (Checklist)'
        ];
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var buckets = [[], [], [], [], [], []];
        state.allRecords.forEach(function (p) {
          var idx = computeProjectStageIndex(p);
          buckets[idx].push(p);
        });

        kbEl.innerHTML = '<div class="t5-kanban-grid">' + stageCols.map(function (colTitle, ci) {
          var cardsHtml = buckets[ci].length === 0
            ? '<div class="muted" style="font-size:11px;padding:6px 2px;">Trống</div>'
            : buckets[ci].map(function (p) {
                var chks = parseChecklist(p);
                var nextTask = chks.find(function (c) { return !c.done; });
                return '<div class="t5-kb-card" data-kb-open="' + esc(p.RecordUUID) + '">' +
                  '<div style="font-weight:800;margin-bottom:3px;">' + esc(p.Title || 'Dự án MMO') + '</div>' +
                  '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;margin-bottom:4px;">' +
                    '<span class="badge badge-blue">' + esc(p.NicheTag || 'MMO') + '</span>' +
                    '<strong style="color:var(--green);">' + Number(p.CompletionPercent || 0) + '%</strong>' +
                  '</div>' +
                  (nextTask ? ('<div class="muted" style="font-size:11px;">Việc kế tiếp: ' + esc(String(nextTask.text || '').substring(0, 58)) + '</div>') : '<div style="font-size:11px;color:var(--green);font-weight:700;">✓ Hoàn thành 100%!</div>') +
                '</div>';
              }).join('');
          return '<div class="t5-kb-col">' +
            '<div class="t5-kb-head"><span>' + esc(colTitle) + '</span><span class="badge">' + buckets[ci].length + '</span></div>' +
            cardsHtml +
          '</div>';
        }).join('') + '</div>';

        var kCards = kbEl.querySelectorAll('[data-kb-open]');
        for (var i = 0; i < kCards.length; i++) {
          kCards[i].onclick = function () {
            state.selectedId = this.getAttribute('data-kb-open');
            state.viewMode = 'list';
            render();
          };
        }
      }

      function openImportTab78ToMmoModal() {
        Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('ai_app_vault', false),
          MOD_02_STORAGE_ADAPTER.getAll('video_vault', false)
        ]).then(function (res) {
          var apps = (res[0] || []).slice(0, 12);
          var vids = (res[1] || []).slice(0, 12);
          var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
          var rowsHtml = '';
          if (apps.length > 0) {
            rowsHtml += '<div class="section-label">Từ Tab 7 — AI App &amp; Clone Lab (' + apps.length + '):</div>' +
              apps.map(function (a) {
                return '<label style="display:flex;gap:6px;align-items:center;padding:4px 0;font-size:12px;cursor:pointer;">' +
                  '<input type="checkbox" class="t5-imp-src" data-src-txt="' + esc('[AI App Tab 7] ' + a.AppName + ' (' + a.AppUrl + ') — ' + String(a.PainPoint1Line || '').substring(0, 120)) + '">' +
                  '<span><strong>' + esc(a.AppName) + '</strong> <span class="muted">(' + esc(a.CategoryGroup || '') + ')</span></span>' +
                '</label>';
              }).join('');
          }
          if (vids.length > 0) {
            rowsHtml += '<div class="section-label" style="margin-top:10px;">Từ Tab 8 — Video Radar (' + vids.length + '):</div>' +
              vids.map(function (v) {
                return '<label style="display:flex;gap:6px;align-items:center;padding:4px 0;font-size:12px;cursor:pointer;">' +
                  '<input type="checkbox" class="t5-imp-src" data-src-txt="' + esc('[Video Tab 8] ' + v.Title + ' (' + v.VideoUrl + ') | ' + (v.DurationLabel || '')) + '">' +
                  '<span><strong>' + esc(String(v.Title || '').substring(0, 68)) + '</strong> <span class="muted">(' + esc(v.Platform) + ')</span></span>' +
                '</label>';
              }).join('');
          }
          if (!rowsHtml) rowsHtml = '<p class="muted">Chưa có dữ liệu ở Tab 7 hoặc Tab 8 để kéo vào dự án MMO.</p>';

          MOD_01_CORE_UTILS.AppModal.open({
            title: 'Kéo Nguyên Liệu Từ Tab 7 (AI App) & Tab 8 (Video) Vào Dự Án MMO',
            bodyHtml: '<div style="max-height:330px;overflow-y:auto;">' + rowsHtml + '</div>',
            buttons: [
              { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
              {
                label: 'Gắn Vào Dự Án Đang Chọn',
                cls: 'btn btn-green',
                onClick: function () {
                  var chks = document.querySelectorAll('.t5-imp-src:checked');
                  if (chks.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Tick ít nhất 1 mục để gắn!', 'warn');
                  var lines = [];
                  for (var i = 0; i < chks.length; i++) lines.push('- ' + chks[i].getAttribute('data-src-txt'));
                  var activeProj = state.allRecords.find(function (p) { return p.RecordUUID === state.selectedId; }) || state.allRecords[0];
                  if (!activeProj) {
                    var inp = document.getElementById('mmoCustomTopic');
                    if (inp) inp.value = (inp.value ? (inp.value + ' | ') : '') + lines.join(' ; ').substring(0, 220);
                    MOD_01_CORE_UTILS.AppModal.close();
                    return MOD_01_CORE_UTILS.AppToast.show('Đã chèn nguyên liệu vào ô Yêu cầu phát ý tưởng!', 'ok');
                  }
                  activeProj.Stage4_RepoAndDeploy0Dong = (String(activeProj.Stage4_RepoAndDeploy0Dong || '').trim() ? (activeProj.Stage4_RepoAndDeploy0Dong + '\n\n') : '') +
                    '=== NGUYÊN LIỆU GẮN TỪ TAB 7 & TAB 8 ===\n' + lines.join('\n');
                  activeProj.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
                  MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', activeProj).then(function () {
                    MOD_01_CORE_UTILS.AppModal.close();
                    MOD_01_CORE_UTILS.AppToast.show('Đã gắn +' + lines.length + ' nguyên liệu vào dự án "' + activeProj.Title + '"!', 'ok');
                    reload();
                  });
                }
              }
            ]
          });
        });
      }

      function render() {
        var listEl = document.getElementById('tab5ProjectList');
        renderKanbanBoard();
        var detailEl = document.getElementById('tab5ProjectDetail');
        var cntBadge = document.getElementById('tab5ProjectCount');
        var listBadge = document.getElementById('mmoListBadge');
        if (!listEl || !detailEl) return;

        var filtered = state.allRecords.filter(function (p) {
          if (!state.searchQuery) return true;
          var hay = (String(p.Title || '') + ' ' + String(p.NicheTag || '') + ' ' + String(p.Stage1_MarketAndPricing || '')).toLowerCase();
          return hay.indexOf(state.searchQuery) !== -1;
        });

        cntBadge.textContent = filtered.length + ' Dự án';
        listBadge.textContent = String(filtered.length);

        if (filtered.length === 0) {
          listEl.innerHTML = '<div class="state-box"><p>Chưa có dự án MMO nào.</p></div>';
          detailEl.innerHTML =
            '<div class="state-box">' +
            '<h4>Xưởng MMO (Ưu tiên #1: EdTech EMI / CLIL) sẵn sàng</h4>' +
            '<p>Bấm <strong>EMI/CLIL Templates (Ý Tưởng Mẫu 0 Đồng)</strong> hoặc <strong>AI Brainstorm</strong> ở phía trên rồi bấm <strong>Chốt Ý Tưởng</strong> để mở Cây 6 Nút Cầm Tay Chỉ Việc!</p>' +
            '</div>';
          return;
        }

        if (!state.selectedId || !filtered.some(function (x) { return x.RecordUUID === state.selectedId; })) {
          state.selectedId = filtered[0].RecordUUID;
        }

        var listHtml = '';
        for (var i = 0; i < filtered.length; i++) {
          var p = filtered[i];
          var cls = p.RecordUUID === state.selectedId ? 'list-item selected' : 'list-item';
          var pct = Number(p.CompletionPercent || computeCompletionPercent(p));
          var isSeed = p.RecordType === 'MMO_IDEA_SEED';
          listHtml +=
            '<div class="' + cls + '" data-mmo-id="' + MOD_01_CORE_UTILS.escapeHtmlSafe(p.RecordUUID) + '">' +
              '<div style="font-weight:700;font-size:13px;">' + (p.IsPinned ? '[Ghim] ' : '') + MOD_01_CORE_UTILS.escapeHtmlSafe(p.Title) + '</div>' +
              '<div class="muted" style="margin-top:3px;">' +
                '<span class="badge ' + (isSeed ? 'badge-amber' : 'badge-green') + '">' + (isSeed ? 'Hạt giống từ Tab 1/3' : ('Tiến độ: ' + pct + '%')) + '</span> ' +
                MOD_01_CORE_UTILS.escapeHtmlSafe(p.NicheTag || '') +
              '</div>' +
            '</div>';
        }
        listEl.innerHTML = listHtml;

        var itemsDom = listEl.querySelectorAll('.list-item');
        for (var j = 0; j < itemsDom.length; j++) {
          itemsDom[j].onclick = function () {
            state.selectedId = this.getAttribute('data-mmo-id');
            render();
          };
        }

        var active = filtered.find(function (x) { return x.RecordUUID === state.selectedId; });
        if (!active) return;

        var stageObj = STAGES[state.activeStage - 1] || STAGES[0];
        var pctNow = computeCompletionPercent(active);

        var treeHtml = '<div class="stage-tree">';
        for (var s = 0; s < STAGES.length; s++) {
          var st = STAGES[s];
          var isDone = st.id === 6
            ? parseChecklist(active.Stage6_Checklist30DaysJson).some(function (x) { return x.done; })
            : String(active[st.key] || '').trim().length > 20;
          var sCls = 'stage-btn' + (state.activeStage === st.id ? ' active' : '') + (isDone ? ' done' : '');
          treeHtml += '<button type="button" class="' + sCls + '" data-stage-num="' + st.id + '">' +
            MOD_01_CORE_UTILS.escapeHtmlSafe(st.short) + (isDone ? ' [OK]' : '') + '</button>';
        }
        treeHtml += '</div>';

        var stageContentHtml = '';
        if (stageObj.id === 6) {
          var chkItems = parseChecklist(active.Stage6_Checklist30DaysJson);
          if (chkItems.length === 0) {
            chkItems = buildDefaultChecklist30Days(active.Title);
            active.Stage6_Checklist30DaysJson = JSON.stringify(chkItems);
          }
          var rowsHtml = chkItems.map(function (c, idx) {
            return '<label class="check-row ' + (c.done ? 'checked' : '') + '">' +
              '<input type="checkbox" class="mmo-chk30" data-chk-idx="' + idx + '"' + (c.done ? ' checked' : '') + '>' +
              '<span><strong>[' + MOD_01_CORE_UTILS.escapeHtmlSafe(c.day || ('Bước ' + (idx + 1))) + ']</strong> ' +
              MOD_01_CORE_UTILS.escapeHtmlSafe(c.text) + '</span></label>';
          }).join('');
          stageContentHtml =
            '<div style="border:1px solid var(--border);border-radius:6px;background:#fff;margin-bottom:8px;">' + rowsHtml + '</div>' +
            '<div style="display:flex;gap:6px;">' +
              '<input id="mmoNewTaskInput" type="text" class="text-input" placeholder="Thêm đầu việc tự nhập vào Checklist 30 ngày...">' +
              '<button type="button" class="btn btn-primary" id="btnMmoAddTask">+ Thêm Việc</button>' +
            '</div>';
        } else {
          stageContentHtml =
            '<textarea id="mmoStageEditor" class="text-area" style="min-height:220px;">' +
              MOD_01_CORE_UTILS.escapeHtmlSafe(active[stageObj.key] || '') +
            '</textarea>' +
            '<div style="display:flex;gap:8px;justify-content:space-between;align-items:center;margin-top:6px;flex-wrap:wrap;">' +
              '<span id="mmoStageAiStatus" class="muted">Chỉnh sửa trực tiếp hoặc bấm AI Viết Chặng Này.</span>' +
              '<div style="display:flex;gap:6px;">' +
                '<button type="button" class="btn" id="btnCopyMmoStage">Copy Chặng Này</button>' +
                '<button type="button" class="btn btn-primary" id="btnSaveMmoStage">Save Stage (Lưu Chặng)</button>' +
              '</div>' +
            '</div>';
        }

        var deepButtonsHtml = stageObj.deepDives.map(function (d, idx) {
          return '<button type="button" class="btn" data-deep-idx="' + idx + '" ' +
            'data-tip-title="Deep Dive (Gợi Ý Mở Rộng Sâu)" ' +
            'data-tip-what="Nút gợi ý đi sâu tự động ở cuối mỗi chặng." ' +
            'data-tip-task="Gọi AI triển khai riêng ý này và nối trực tiếp vào nội dung chặng đang mở." ' +
            'data-tip-outcome="Cầm tay chỉ việc chi tiết hơn mà không phải tự nghĩ câu hỏi.">+ ' +
            MOD_01_CORE_UTILS.escapeHtmlSafe(d) + '</button>';
        }).join('');

        detailEl.innerHTML =
          '<div class="card-header">' +
            '<div>' +
              '<span class="badge badge-green">' + MOD_01_CORE_UTILS.escapeHtmlSafe(active.NicheTag || '8A_EDTECH_EMI_CLIL') + '</span> ' +
              '<span class="badge badge-blue">Hoàn thành: ' + pctNow + '%</span>' +
              '<h2 class="card-title" style="margin-top:6px;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(active.Title) + '</h2>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              (active.RecordType === 'MMO_IDEA_SEED'
                ? '<button type="button" class="btn btn-green" id="btnPromoteSeed">Chốt Thành Dự Án 6 Bước</button>'
                : '') +
              '<button type="button" class="btn" id="btnPinMmo">' + (active.IsPinned ? 'Bỏ Ghim' : 'Ghim Dự Án') + '</button>' +
              '<button type="button" class="btn btn-green" id="btnAiGenStage" ' +
                'data-tip-title="AI Generate Stage (AI Viết Chặng Đang Chọn)" ' +
                'data-tip-what="Nhờ AI tầng SMART soạn trọn nội dung thực chiến cho chặng hiện tại." ' +
                'data-tip-task="Bám sát ngách EMI/CLIL và hạ tầng 0 đồng, tự lưu thẳng vào IndexedDB." ' +
                'data-tip-outcome="Nhận ngay kế hoạch chi tiết để làm theo từng bước.">AI Viết Chặng ' + stageObj.id + '</button>' +
              '<button type="button" class="btn" id="btnCopyFullMmo">Copy Trọn Bộ 6 Chặng</button>' +
              '<button type="button" class="btn" id="btnDelMmo">Xóa Mềm</button>' +
            '</div>' +
          '</div>' +

          '<div class="section-label">Cây 6 Nút Cầm Tay Chỉ Việc (Bấm Từng Chặng Để Đi Sâu):</div>' +
          treeHtml +

          '<div class="section-block" style="margin-top:8px;">' +
            '<div class="section-label">' + MOD_01_CORE_UTILS.escapeHtmlSafe(stageObj.title) + '</div>' +
            stageContentHtml +
            (stageObj.id === 6 ? '<div id="mmoStageAiStatus" class="muted" style="margin-top:6px;">Tick vào từng ô để tự cập nhật % hoàn thành.</div>' : '') +
            '<div class="deep-dive-bar">' +
              '<span class="muted" style="width:100%;font-weight:700;">Gợi ý mở rộng sâu tiếp theo cho Chặng ' + stageObj.id + ' (Bấm để AI triển khai ngay):</span>' +
              deepButtonsHtml +
            '</div>' +
          '</div>';

        // Bind stage buttons
        var stBtns = detailEl.querySelectorAll('[data-stage-num]');
        for (var sb = 0; sb < stBtns.length; sb++) {
          stBtns[sb].onclick = function () {
            state.activeStage = Number(this.getAttribute('data-stage-num'));
            render();
          };
        }

        // Bind deep-dive buttons
        var dBtns = detailEl.querySelectorAll('[data-deep-idx]');
        for (var db = 0; db < dBtns.length; db++) {
          dBtns[db].onclick = function () {
            var dText = stageObj.deepDives[Number(this.getAttribute('data-deep-idx'))];
            generateStageWithAI(active, stageObj, dText);
          };
        }

        document.getElementById('btnAiGenStage').onclick = function () { generateStageWithAI(active, stageObj, ''); };

        var btnPromote = document.getElementById('btnPromoteSeed');
        if (btnPromote) {
          btnPromote.onclick = function () {
            active.RecordType = 'MMO_PROJECT';
            if (!active.Stage6_Checklist30DaysJson || active.Stage6_Checklist30DaysJson === '[]') {
              active.Stage6_Checklist30DaysJson = JSON.stringify(buildDefaultChecklist30Days(active.Title));
            }
            active.CompletionPercent = computeCompletionPercent(active);
            MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', active).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã nâng cấp hạt giống thành Dự án MMO 6 Bước!', 'ok');
              reload();
            });
          };
        }

        document.getElementById('btnPinMmo').onclick = function () {
          active.IsPinned = !active.IsPinned;
          MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', active).then(reload);
        };

        document.getElementById('btnCopyFullMmo').onclick = function () {
          var fullTxt = ['=== DỰ ÁN MMO: ' + active.Title + ' (' + active.NicheTag + ') ==='];
          for (var si = 0; si < 5; si++) {
            fullTxt.push('\n--- ' + STAGES[si].title + ' ---\n' + (active[STAGES[si].key] || '(Chưa viết)'));
          }
          var chks = parseChecklist(active.Stage6_Checklist30DaysJson);
          fullTxt.push('\n--- Chặng 6: Checklist 30 Ngày ---\n' + chks.map(function (c) {
            return (c.done ? '[x] ' : '[ ] ') + '[' + c.day + '] ' + c.text;
          }).join('\n'));
          MOD_01_CORE_UTILS.copyPlainText(fullTxt.join('\n'), 'Đã sao chép trọn bộ kế hoạch 6 chặng MMO!');
        };

        document.getElementById('btnDelMmo').onclick = function () {
          MOD_01_CORE_UTILS.AppModal.confirm('Xác nhận xóa mềm Dự án MMO', 'Ẩn dự án "' + active.Title + '" khỏi danh sách?', function () {
            MOD_02_STORAGE_ADAPTER.softDelete('mmo_and_assets', active.RecordUUID).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã xóa mềm dự án MMO.', 'ok');
              reload();
              MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
            });
          });
        };

        if (stageObj.id === 6) {
          var chkNodes = detailEl.querySelectorAll('.mmo-chk30');
          for (var ci = 0; ci < chkNodes.length; ci++) {
            chkNodes[ci].onchange = function () {
              var arr = parseChecklist(active.Stage6_Checklist30DaysJson);
              var idx = Number(this.getAttribute('data-chk-idx'));
              if (arr[idx]) arr[idx].done = this.checked;
              active.Stage6_Checklist30DaysJson = JSON.stringify(arr);
              active.CompletionPercent = computeCompletionPercent(active);
              MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', active).then(reload);
            };
          }
          document.getElementById('btnMmoAddTask').onclick = function () {
            var inp = document.getElementById('mmoNewTaskInput');
            var txt = (inp.value || '').trim();
            if (!txt) return;
            var arr = parseChecklist(active.Stage6_Checklist30DaysJson);
            arr.push({ day: 'Tự thêm', text: txt, done: false });
            active.Stage6_Checklist30DaysJson = JSON.stringify(arr);
            active.CompletionPercent = computeCompletionPercent(active);
            MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', active).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã thêm đầu việc vào Checklist 30 ngày!', 'ok');
              reload();
            });
          };
        } else {
          document.getElementById('btnSaveMmoStage').onclick = function () {
            active[stageObj.key] = document.getElementById('mmoStageEditor').value;
            active.CompletionPercent = computeCompletionPercent(active);
            MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', active).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã lưu nội dung ' + stageObj.short + '!', 'ok');
              reload();
            });
          };
          document.getElementById('btnCopyMmoStage').onclick = function () {
            MOD_01_CORE_UTILS.copyPlainText(document.getElementById('mmoStageEditor').value || '', 'Đã sao chép ' + stageObj.short + '!');
          };
        }
      }

      function bindControls() {
        document.getElementById('btnMmoBrainstormAi').onclick = runAiBrainstorm;
        document.getElementById('btnMmoBrainstormOffline').onclick = function () {
          state.brainstormIdeas = OFFLINE_EMI_TEMPLATES.slice();
          document.getElementById('mmoBrainstormStatus').textContent = 'Đã nạp 3 ý tưởng mẫu EMI/CLIL 0 đồng — bấm "Chốt Ý Tưởng" để mở Cây 6 Bước!';
          renderBrainstormCards();
        };
        var bVList = document.getElementById('btnTab5ViewList');
        var bVKb = document.getElementById('btnTab5ViewKanban');
        if (bVList) bVList.onclick = function () { state.viewMode = 'list'; renderKanbanBoard(); };
        if (bVKb) bVKb.onclick = function () { state.viewMode = 'kanban'; renderKanbanBoard(); };
        var bImp78 = document.getElementById('btnTab5ImportMoreSources');
        if (bImp78) bImp78.onclick = openImportTab78ToMmoModal;

        document.getElementById('btnMmoQuickCreate').onclick = function () {
          var topic = (document.getElementById('mmoCustomTopic').value || '').trim();
          var niche = document.getElementById('mmoNicheSelect').value;
          createMmoProjectFromIdea({
            title: topic || 'App Tiếng Anh Chuyên Ngành EMI/CLIL (Toán-Lý-Hóa)',
            niche: niche,
            pitch: 'Dự án tạo nhanh trực tiếp tại Xưởng MMO.'
          });
        };
        MOD_01_CORE_UTILS.EventBus.on('DB_CHANGED', reload);
      }

      return {
        init: function () { bindControls(); return reload(); },
        reload: reload,
        setSearch: setSearch,
        buildDefaultChecklist30Days: buildDefaultChecklist30Days,
        computeCompletionPercent: computeCompletionPercent
      ,
        computeProjectStageIndex: computeProjectStageIndex
      };
    })();
    /* === MODULE MOD_08_TAB5_MMO_STUDIO END === */

    /* =========================================================================
     * === MODULE MOD_07_TAB4_VIRTUAL_OFFICE START ===
     * TASK 3.3: Xuong Thiet Ke Van Phong Ao AI (Agent Roles, Handoff, Guardrail,
     * ASCII Flow, Xuat CLAUDE.md / RULES.md, AI Review) + 2 Phong Chat Chuyen Sau
     * (Phong 1: Giai Ngo & Co Van Kien Truc | Phong 2: Giam Khao Feynman Ky Thuat)
     * ========================================================================= */
    var MOD_07_TAB4_VIRTUAL_OFFICE = (function () {
      var PRESETS = {
        vibecode_3: {
          name: 'Văn Phòng Ảo Vibe Code 0 Đồng (3 Agent)',
          agents: [
            {
              role: '1. Architect & PM Agent (Kiến Trúc Sư)',
              scope: 'Chỉ viết & duyệt 01_PRD, 03_DATA_SCHEMA, 06_TASKS — Cấm sửa trực tiếp code UI.',
              handoff: 'Bàn giao bản đặc tả Task <= 300 dòng + danh sách Expected Outcome cho Coder Agent.',
              guardrail: 'Bắt buộc giữ nguyên cột cũ Google Sheets, cấm thêm thư viện nặng.'
            },
            {
              role: '2. Module Coder Agent (Lập Trình Viên Module)',
              scope: 'Chỉ viết code đúng trong 1 ranh giới === MODULE START === / END được giao.',
              handoff: 'Xuất trọn bộ khối code sạch + cập nhật APP_LIVING_MANIFEST sang QA Agent.',
              guardrail: 'Cấm hardcode API Key, bảo toàn 100% [ASSET_START]...[ASSET_END], cấm dùng alert/confirm.'
            },
            {
              role: '3. QA & Security Agent (Kiểm Thử & Bảo Mật)',
              scope: 'Kiểm định cú pháp JS Lexer, quét rò rỉ Key, chạy Smoke Tests & soi Hộp Đen LOG.',
              handoff: 'Cấp dấu PASS để người dùng bấm Save Version trên Version Vault hoặc trả lại Coder sửa.',
              guardrail: 'Luật 3 Lượt: Sửa 1 lỗi 3 lần chưa xong -> bắt buộc dừng và khôi phục mốc sạch trước đó.'
            }
          ]
        },
        emi_edtech_4: {
          name: 'Xưởng Sản Xuất App EdTech EMI/CLIL (4 Agent)',
          agents: [
            {
              role: '1. EMI Curriculum Specialist (Chuyên Gia Học Liệu)',
              scope: 'Biên soạn thuật ngữ Toán/Lý/Hóa/Sinh/Tin có IPA & mẫu câu giảng bài Classroom English.',
              handoff: 'Xuất dữ liệu chuẩn JSON/===CONCEPT=== sang UX Designer Agent.',
              guardrail: 'Đảm bảo thuật ngữ chính xác học thuật, câu ngắn dễ đọc cho giáo viên phổ thông.'
            },
            {
              role: '2. Micro-PWA Builder Agent (Kỹ Sư App 0 Đồng)',
              scope: 'Đóng gói học liệu thành App Single-file HTML + IndexedDB chạy mượt trên điện thoại & laptop cũ.',
              handoff: 'Bàn giao bản MVP 7 ngày + hướng dẫn Deploy Cloudflare/GAS sang QA.',
              guardrail: 'Tải trang < 1 giây, không lag, lưu tiến độ offline không mất bài.'
            },
            {
              role: '3. Teacher Beta Reviewer (Giám Khảo Trải Nghiệm)',
              scope: 'Đóng vai giáo viên thật thử bấm từng nút, bắt lỗi khó hiểu hoặc thao tác rườm rà.',
              handoff: 'Trả danh sách 3 điểm cần đơn giản hóa nhất về cho Builder Agent.',
              guardrail: 'Mọi nút kỹ thuật phải có nhãn Anh-Việt và chú thích dễ hiểu.'
            },
            {
              role: '4. Growth & Affiliate Agent (Kéo Traffic Tự Nhiên)',
              scope: 'Soạn bài chia sẻ giá trị thật (Lead Magnet) và bộ hướng dẫn CTV hoa hồng 30%.',
              handoff: 'Xuất 5 bài đăng Group Giáo Viên + Checklist 30 ngày vào Tab 5 MMO.',
              guardrail: 'Không viết nội dung spam/giật tít ảo; tập trung giải quyết nỗi đau thật của giáo viên.'
            }
          ]
        },
        mmo_content_3: {
          name: 'Văn Phòng Nghiên Cứu Repo & MMO (3 Agent)',
          agents: [
            {
              role: '1. Radar & Filter Agent (Trinh Sát Dữ Liệu)',
              scope: 'Thu thập bài viết FB/Threads & GitHub Repo mới, lọc sạch rác vào Khu Cách Ly 2 ngăn.',
              handoff: 'Đẩy bài sạch vào Tab 1 & link GitHub Repo sang Analyst Agent (Tab 3).',
              guardrail: 'Chống trùng 2 lớp tuyệt đối, không bao giờ cào quá 15 bài/nguồn.'
            },
            {
              role: '2. Repo Analyst Agent (Chuyên Gia Mổ Repo)',
              scope: 'Đọc README, kiểm tra License thương mại MMO, sức máy chạy nổi không & Fit Score.',
              handoff: 'Xuất Lệnh mồi cài đặt + đề xuất ứng dụng sang MMO Strategist.',
              guardrail: 'Cảnh báo đỏ ngay nếu Repo không có License hoặc yêu cầu GPU nặng.'
            },
            {
              role: '3. MMO Strategist Agent (Chiến Lược Kiếm Tiền)',
              scope: 'Ghép kiến thức + Repo thành sản phẩm bán được trong 30 ngày (ưu tiên #1 EMI/CLIL).',
              handoff: 'Xuất lộ trình 6 chặng + Checklist 30 ngày vào Tab 5.',
              guardrail: 'Ưu tiên hạ tầng 0 đồng, có khách hàng trả tiền sớm trước khi Scale-up.'
            }
          ]
        }
      };

      var state = {
        mode: 'office', // 'office' | 'advisor' | 'feynman'
        officeName: PRESETS.vibecode_3.name,
        agents: JSON.parse(JSON.stringify(PRESETS.vibecode_3.agents)),
        chatSessions: {
          advisor: [],
          feynman: []
        },
        isSending: false,
        activePersonaKey: 'ARCHITECT_0D',
        attachedContextLabel: '',
        attachedContextText: ''
      };

      function buildAsciiFlow(officeName, agents) {
        var lines = ['[NGƯỜI DÙNG (VIBE CODER — CHỈ HUY TRƯỞNG)]', '                 |', '                 v'];
        for (var i = 0; i < agents.length; i++) {
          var a = agents[i];
          var boxTitle = ' ' + String(a.role || ('Agent ' + (i + 1))) + ' ';
          var border = '+' + new Array(Math.min(62, Math.max(26, boxTitle.length + 2))).join('-') + '+';
          lines.push(border);
          lines.push('|' + boxTitle + '|');
          lines.push('| Guardrail: ' + String(a.guardrail || '').substring(0, 52));
          lines.push(border);
          if (i < agents.length - 1) {
            lines.push('                 |  (Handoff: ' + String(a.handoff || '').substring(0, 46) + ')');
            lines.push('                 v');
          }
        }
        lines.push('                 |');
        lines.push('                 v');
        lines.push('[OUTPUT SẠCH -> SMOKE TEST -> LƯU MỐC VERSION VAULT]');
        return lines.join('\n');
      }

      function generateClaudeRulesMarkdown(officeName, agents) {
        var lines = [
          '# CLAUDE.md / RULES.md — VĂN PHÒNG ẢO AI: ' + String(officeName || 'VAM_STUDIO').toUpperCase(),
          'Sinh tự động từ VAM_STUDIO_V1 (' + MOD_00_CONFIG.BUILD_ID + ') lúc ' + MOD_01_CORE_UTILS.nowIso(),
          '',
          '## 1. HIẾN PHÁP CHUNG (GLOBAL GUARDRAILS)',
          '- Luôn trả lời bằng tiếng Việt có dấu đầy đủ, văn bản thuần rõ ràng, gắn song ngữ Anh - Việt cho thuật ngữ kỹ thuật.',
          '- Tuyệt đối KHÔNG hardcode API Key, Token hay đường dẫn riêng tư trong mã nguồn.',
          '- Bảo toàn nguyên vẹn 100% định dạng code và prompt bên trong thẻ [ASSET_START]...[ASSET_END].',
          '- Không xóa hay đổi vị trí cột cũ trên Google Sheets; chỉ thêm cột mới ở cuối bảng.',
          '- Luật 3 Lượt (3-Strike Rule): Nếu sửa 1 lỗi tới lần thứ 3 chưa xong -> DỪNG NGAY để người dùng khôi phục mốc sạch trong Version Vault.',
          '',
          '## 2. SƠ ĐỒ PHỐI HỢP MULTI-AGENT',
          '```text',
          buildAsciiFlow(officeName, agents),
          '```',
          '',
          '## 3. PHÂN CÔNG VAI TRÒ & QUY TẮC BÀN GIAO (AGENT ROLES & HANDOFF)'
        ];

        for (var i = 0; i < agents.length; i++) {
          var a = agents[i];
          lines.push('');
          lines.push('### ' + (a.role || ('Agent #' + (i + 1))));
          lines.push('- Phạm vi được phép (Scope): ' + (a.scope || ''));
          lines.push('- Chuẩn bàn giao đầu ra (Handoff Schema): ' + (a.handoff || ''));
          lines.push('- Rào chắn cấm vi phạm (Guardrail): ' + (a.guardrail || ''));
        }
        return lines.join('\n');
      }

      function renderOfficeDesigner() {
        var listBox = document.getElementById('voAgentsList');
        var asciiBox = document.getElementById('voAsciiFlow');
        var rulesBox = document.getElementById('voRulesPreview');
        var nameInput = document.getElementById('voOfficeName');
        if (!listBox || !asciiBox || !rulesBox) return;

        if (nameInput && nameInput.value !== state.officeName) {
          nameInput.value = state.officeName;
        }

        listBox.innerHTML = state.agents.map(function (ag, idx) {
          return '<div class="agent-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
              '<input type="text" class="text-input vo-inp-role" data-idx="' + idx + '" value="' + MOD_01_CORE_UTILS.escapeHtmlSafe(ag.role) + '" style="font-weight:700;">' +
              '<button type="button" class="btn btn-red vo-del-ag" data-idx="' + idx + '" style="padding:4px 7px;">Xóa</button>' +
            '</div>' +
            '<div class="field-row"><label class="field-label">Phạm vi (Scope):</label>' +
              '<input type="text" class="text-input vo-inp-scope" data-idx="' + idx + '" value="' + MOD_01_CORE_UTILS.escapeHtmlSafe(ag.scope) + '"></div>' +
            '<div class="field-row"><label class="field-label">Bàn giao (Handoff):</label>' +
              '<input type="text" class="text-input vo-inp-handoff" data-idx="' + idx + '" value="' + MOD_01_CORE_UTILS.escapeHtmlSafe(ag.handoff) + '"></div>' +
            '<div class="field-row" style="margin-bottom:0;"><label class="field-label">Rào chắn (Guardrail):</label>' +
              '<input type="text" class="text-input vo-inp-guard" data-idx="' + idx + '" value="' + MOD_01_CORE_UTILS.escapeHtmlSafe(ag.guardrail) + '"></div>' +
          '</div>';
        }).join('');

        function syncPreviewOnly() {
          asciiBox.textContent = buildAsciiFlow(state.officeName, state.agents);
          rulesBox.textContent = generateClaudeRulesMarkdown(state.officeName, state.agents);
        }

        syncPreviewOnly();

        var bindField = function (selector, prop) {
          var els = listBox.querySelectorAll(selector);
          for (var i = 0; i < els.length; i++) {
            els[i].oninput = function () {
              var idx = Number(this.getAttribute('data-idx'));
              if (state.agents[idx]) {
                state.agents[idx][prop] = this.value;
                syncPreviewOnly();
              }
            };
          }
        };
        bindField('.vo-inp-role', 'role');
        bindField('.vo-inp-scope', 'scope');
        bindField('.vo-inp-handoff', 'handoff');
        bindField('.vo-inp-guard', 'guardrail');

        var delBtns = listBox.querySelectorAll('.vo-del-ag');
        for (var d = 0; d < delBtns.length; d++) {
          delBtns[d].onclick = function () {
            if (state.agents.length <= 1) return MOD_01_CORE_UTILS.AppToast.show('Văn phòng cần ít nhất 1 Agent.', 'warn');
            state.agents.splice(Number(this.getAttribute('data-idx')), 1);
            renderOfficeDesigner();
          };
        }
      }

      /* 2 Phong Chat Chuyen Sau luu tai IndexedDB store chat_sessions */
      function loadChatSessionsFromDb() {
        return MOD_02_STORAGE_ADAPTER.getAll('chat_sessions', false).then(function (rows) {
          for (var i = 0; i < rows.length; i++) {
            var r = rows[i];
            if (r.SessionUUID === 'room_advisor' && Array.isArray(r.messages)) state.chatSessions.advisor = r.messages;
            if (r.SessionUUID === 'room_feynman' && Array.isArray(r.messages)) state.chatSessions.feynman = r.messages;
          }
          renderChatRoom();
        });
      }

      function persistChatRoom(roomKey) {
        return MOD_02_STORAGE_ADAPTER.put('chat_sessions', {
          SessionUUID: 'room_' + roomKey,
          RoomType: roomKey,
          messages: state.chatSessions[roomKey].slice(-40)
        });
      }

      function renderChatRoom() {
        if (state.mode === 'office') return;
        var roomKey = state.mode; // 'advisor' | 'feynman'
        var titleEl = document.getElementById('tab4ChatTitle');
        var subEl = document.getElementById('tab4ChatSubtitle');
        var feynBtn = document.getElementById('btnTab4FeynmanPrompt');
        var qpEl = document.getElementById('tab4QuickPrompts');
        var msgBox = document.getElementById('tab4ChatMessages');
        if (!msgBox) return;

        if (roomKey === 'advisor') {
          titleEl.textContent = 'Phòng 1: Giải Ngố & Cố Vấn Kiến Trúc Vibe Code';
          subEl.textContent = 'Hỏi bất kỳ khái niệm IT, API, IndexedDB, MCP hay AI Agent nào — giải thích bằng ví dụ đời thường siêu dễ hiểu.';
          feynBtn.style.display = 'none';
          var advPrompts = [
            'Giải thích MCP (Model Context Protocol) giống cái gì ngoài đời thật?',
            'Khi nào nên dùng Google Sheets, khi nào cần nâng cấp lên Supabase?',
            'Làm sao chia 1 Web App lớn thành nhiều Module để AI sửa không bị lỗi chéo?'
          ];
          qpEl.innerHTML = advPrompts.map(function (p, i) {
            return '<button type="button" class="btn" data-qp="' + i + '" style="font-size:11px;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(p) + '</button>';
          }).join('');
          var qBtns = qpEl.querySelectorAll('[data-qp]');
          for (var i = 0; i < qBtns.length; i++) {
            qBtns[i].onclick = function () {
              document.getElementById('tab4ChatInput').value = advPrompts[Number(this.getAttribute('data-qp'))];
              sendChatMessage();
            };
          }
        } else {
          titleEl.textContent = 'Phòng 2: Giám Khảo Feynman Kỹ Thuật (Luyện Xử Lý Sự Cố)';
          subEl.textContent = 'Bấm "+ Ra Đề Tình Huống Sự Cố" để AI đặt 1 bài toán lỗi thật -> bạn tự trả lời -> Giám khảo chấm điểm 0-100 và chỉ lỗ hổng tư duy.';
          feynBtn.style.display = 'inline-flex';
          qpEl.innerHTML = '<span class="muted">Mẹo phương pháp Feynman: Giải thích lại vấn đề như đang giảng cho một người bạn không biết code — chỗ nào bạn ấp úng chính là chỗ cần học sâu thêm!</span>';
        }

        var msgs = state.chatSessions[roomKey] || [];
        if (msgs.length === 0) {
          msgBox.innerHTML = '<div class="state-box" style="margin:auto;"><p>' +
            (roomKey === 'advisor'
              ? 'Hãy chọn 1 câu hỏi gợi ý phía trên hoặc gõ câu hỏi của bạn vào khung bên dưới.'
              : 'Bấm nút <strong>+ Ra Đề Tình Huống Sự Cố</strong> ở góc trên để Giám khảo Feynman bắt đầu kiểm tra phản xạ của bạn!') +
            '</p></div>';
        } else {
          msgBox.innerHTML = msgs.map(function (m) {
            return '<div class="chat-msg ' + (m.role === 'user' ? 'user' : 'ai') + '">' +
              MOD_01_CORE_UTILS.escapeHtmlSafe(m.text) + '</div>';
          }).join('');
          msgBox.scrollTop = msgBox.scrollHeight;
        }
      }

      var EXPERT_PERSONAS = [
        { key: 'ARCHITECT_0D', label: 'Kiến trúc sư 0đ', sys: 'Bạn là Kiến trúc sư Phần mềm 0 đồng (Single-file HTML, IndexedDB, Google Apps Script, Google Sheets, Cloudflare/Neon Free Tier). Giải thích đời thường cho người không biết code, tuyệt đối không bày kiến trúc phức tạp tốn tiền.' },
        { key: 'UX_NONTECH', label: 'Chuyên gia UX Non-Tech', sys: 'Bạn là Chuyên gia Thiết kế UX/UI tối giản cho người không biết công nghệ (chuẩn Notion/Linear/Apple, chạy đẹp cả PC & Mobile). Luôn chỉ ra cách cắt bớt nút thừa và tối ưu luồng 1-Click.' },
        { key: 'EDTECH_EMI', label: 'Cố vấn EdTech EMI/CLIL', sys: 'Bạn là Cố vấn Sư phạm & Sản phẩm EdTech chuyên sâu mảng EMI/CLIL (dạy Toán/Lý/Hóa/Sinh/Tin bằng Tiếng Anh) và học liệu Việt Nam. Luôn đưa ví dụ thực tế lớp học, flashcard, bài tập và báo cáo phụ huynh.' },
        { key: 'PRODUCT_AUDIT', label: 'Thẩm định Sản phẩm', sys: 'Bạn là Giám đốc Sản phẩm khó tính chuyên soi lỗ hổng, phản biện ý tưởng AI App / SaaS và định giá thực tế. Luôn nói thẳng điểm yếu, rủi ro và cách làm vượt bản gốc.' },
        { key: 'WIN_DEBUG', label: 'Gỡ lỗi Windows / .BAT', sys: 'Bạn là Kỹ sư hỗ trợ Windows 10 cho người không biết code (Node.js, Python, yt-dlp, FFmpeg, file .BAT, Apps Script). Luôn đưa từng bước sửa lỗi ngắn gọn, copy-paste chạy ngay.' },
        { key: 'SUPER_PROMPT', label: 'Viết Super Prompt', sys: 'Bạn là Chuyên gia Prompt Engineering. Mọi câu trả lời đều xuất ra câu lệnh mẫu sắc bén, rõ ràng ràng buộc đầu vào/đầu ra, chống ảo giác và chống cụt code cho Gemini Pro.' }
      ];

      function renderPersonaBar() {
        var bar = document.getElementById('tab4PersonaBar');
        if (!bar) return;
        bar.innerHTML = '<span class="muted" style="font-size:11px;font-weight:800;align-self:center;margin-right:3px;">Vai AI:</span>' +
          EXPERT_PERSONAS.map(function (p) {
            return '<button type="button" class="t4-persona-pill ' + (state.activePersonaKey === p.key ? 'active' : '') + '" data-t4-per="' + p.key + '">' + p.label + '</button>';
          }).join('');
        var btns = bar.querySelectorAll('[data-t4-per]');
        for (var i = 0; i < btns.length; i++) {
          btns[i].onclick = function () {
            state.activePersonaKey = this.getAttribute('data-t4-per');
            renderPersonaBar();
            MOD_01_CORE_UTILS.AppToast.show('Đã chuyển chuyên gia AI sang: ' + this.textContent, 'info');
          };
        }
      }

      function renderAttachedContextBadge() {
        var box = document.getElementById('tab4AttachedCtxBadge');
        if (!box) return;
        if (!state.attachedContextText) { box.style.display = 'none'; box.innerHTML = ''; return; }
        box.style.display = 'flex';
        box.style.justifyContent = 'space-between';
        box.style.alignItems = 'center';
        box.innerHTML = '<span><strong>@Ngữ cảnh đang gắn:</strong> ' + MOD_01_CORE_UTILS.escapeHtmlSafe(state.attachedContextLabel) + '</span>' +
          '<button type="button" class="btn" id="btnTab4ClearCtx" style="padding:2px 7px;font-size:11px;">Gỡ</button>';
        var bClr = document.getElementById('btnTab4ClearCtx');
        if (bClr) bClr.onclick = function () { state.attachedContextLabel = ''; state.attachedContextText = ''; renderAttachedContextBadge(); };
      }

      function openAttachCrossTabContextModal() {
        Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false),
          MOD_02_STORAGE_ADAPTER.getAll('repo_profiles', false),
          MOD_02_STORAGE_ADAPTER.getAll('ai_app_vault', false),
          MOD_02_STORAGE_ADAPTER.getAll('video_vault', false)
        ]).then(function (res) {
          var cards = (res[0] || []).slice(0, 8);
          var repos = (res[1] || []).slice(0, 8);
          var apps = (res[2] || []).slice(0, 8);
          var vids = (res[3] || []).slice(0, 8);
          var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
          var allChoices = [];
          cards.forEach(function (c) { allChoices.push({ tag: 'Tab 1', label: c.ConceptTitle, text: '[Thẻ Tab 1] ' + c.ConceptTitle + '\n' + String(c.CoreSummary3Bullets || '').substring(0, 900) }); });
          repos.forEach(function (r) { allChoices.push({ tag: 'Tab 3', label: r.RepoFullName, text: '[GitHub Repo Tab 3] ' + r.RepoFullName + ' (' + r.RepoUrl + ')\n' + String(r.CanDoSummary || '').substring(0, 700) }); });
          apps.forEach(function (a) { allChoices.push({ tag: 'Tab 7', label: a.AppName, text: '[AI App Tab 7] ' + a.AppName + ' (' + a.AppUrl + ')\n' + String(a.PainPoint1Line || '') + '\n' + String(a.FeatureInventory || '').substring(0, 700) }); });
          vids.forEach(function (v) { allChoices.push({ tag: 'Tab 8', label: v.Title, text: '[Video Tab 8] ' + v.Title + ' (' + v.VideoUrl + ')\n' + String(v.DescriptionPreview || '').substring(0, 700) }); });

          var listHtml = allChoices.length === 0
            ? '<p class="muted">Kho dữ liệu đang trống — hãy nạp ít nhất 1 bài, Repo, App hoặc Video trước!</p>'
            : allChoices.map(function (ch, idx) {
                return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #e2e8f0;font-size:12px;">' +
                  '<span><span class="badge badge-blue">' + esc(ch.tag) + '</span> <strong>' + esc(String(ch.label || '').substring(0, 72)) + '</strong></span>' +
                  '<button type="button" class="btn btn-primary" data-pick-ctx="' + idx + '" style="padding:3px 9px;font-size:11px;">Gắn</button>' +
                '</div>';
              }).join('');

          MOD_01_CORE_UTILS.AppModal.open({
            title: '@Gắn Ngữ Cảnh Thật Từ Tab 1 / Tab 3 / Tab 7 / Tab 8 Vào Phòng Chat AI',
            bodyHtml: '<div style="max-height:340px;overflow-y:auto;">' + listHtml + '</div>',
            buttons: [{ label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
          });

          setTimeout(function () {
            var pBtns = document.querySelectorAll('[data-pick-ctx]');
            for (var i = 0; i < pBtns.length; i++) {
              pBtns[i].onclick = function () {
                var ch = allChoices[Number(this.getAttribute('data-pick-ctx'))];
                if (!ch) return;
                state.attachedContextLabel = '[' + ch.tag + '] ' + ch.label;
                state.attachedContextText = ch.text;
                renderAttachedContextBadge();
                MOD_01_CORE_UTILS.AppModal.close();
                MOD_01_CORE_UTILS.AppToast.show('Đã gắn ngữ cảnh "' + ch.label + '" vào Phòng Chat AI!', 'ok');
              };
            }
          }, 40);
        });
      }

      function sendChatMessage(overridePrompt) {
        if (state.isSending || state.mode === 'office') return;
        var roomKey = state.mode;
        var inp = document.getElementById('tab4ChatInput');
        var userText = overridePrompt !== undefined ? String(overridePrompt) : String(inp.value || '').trim();
        if (!userText) return;

        if (overridePrompt === undefined) inp.value = '';
        state.isSending = true;
        var btnSend = document.getElementById('btnTab4SendChat');
        if (btnSend) { btnSend.disabled = true; btnSend.textContent = 'Đang nghĩ...'; }

        state.chatSessions[roomKey].push({ role: 'user', text: userText, ts: MOD_01_CORE_UTILS.nowIso() });
        renderChatRoom();

        var recentHistory = state.chatSessions[roomKey].slice(-6).map(function (m) {
          return (m.role === 'user' ? 'NGƯỜI DÙNG: ' : 'AI: ') + m.text;
        }).join('\n\n');

        var pickedPer = EXPERT_PERSONAS.find(function (p) { return p.key === state.activePersonaKey; }) || EXPERT_PERSONAS[0];
        var ctxTail = state.attachedContextText ? ('\n\nNGỮ CẢNH THẬT NGƯỜI DÙNG ĐANG GẮN:\n' + state.attachedContextText) : '';
        var sysInstr = roomKey === 'advisor'
          ? (pickedPer.sys + ' Trả lời tiếng Việt có dấu thuần sạch, ngắn gọn, thực chiến.' + ctxTail)
          : 'Bạn là Giám khảo Feynman kỹ thuật nghiêm khắc nhưng tận tâm. Nếu người dùng xin đề bài -> hãy đặt 1 tình huống sự cố thực tế ngắn (3-4 dòng) về Vibe Code, AI Agent, API Rate Limit, bảo mật Key hoặc Google Sheets và yêu cầu họ giải thích cách xử lý. Nếu người dùng gửi câu trả lời -> hãy chấm điểm (0-100), khen 1 điểm đúng, chỉ ra 1-2 lỗ hổng tư duy và gợi ý câu hỏi đào sâu tiếp theo. Trả lời tiếng Việt thuần sạch.';

        MOD_03_AI_ADAPTER.callAI({
          tier: 'SMART',
          maxTokens: 1600,
          systemInstruction: sysInstr,
          prompt: recentHistory
        }).then(function (res) {
          state.isSending = false;
          if (btnSend) { btnSend.disabled = false; btnSend.textContent = 'Send (Gửi AI)'; }
          state.chatSessions[roomKey].push({ role: 'ai', text: String(res.text || '').trim(), ts: MOD_01_CORE_UTILS.nowIso() });
          renderChatRoom();
          persistChatRoom(roomKey);
          MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
        }).catch(function (err) {
          state.isSending = false;
          if (btnSend) { btnSend.disabled = false; btnSend.textContent = 'Send (Gửi AI)'; }
          state.chatSessions[roomKey].push({ role: 'ai', text: '[Lỗi gọi AI] ' + err.message + '\n(Kiểm tra Gemini API Key trong Engine Room -> Khung số 4.)', ts: MOD_01_CORE_UTILS.nowIso() });
          renderChatRoom();
          MOD_01_CORE_UTILS.AppToast.show('Lỗi gọi AI: ' + err.message, 'err');
        });
      }

      function switchMode(newMode) {
        state.mode = newMode;
        document.getElementById('btnTab4ModeOffice').classList.toggle('active', newMode === 'office');
        document.getElementById('btnTab4ModeAdvisor').classList.toggle('active', newMode === 'advisor');
        document.getElementById('btnTab4ModeFeynman').classList.toggle('active', newMode === 'feynman');
        document.getElementById('tab4PaneOffice').style.display = newMode === 'office' ? 'block' : 'none';
        document.getElementById('tab4PaneChat').style.display = newMode === 'office' ? 'none' : 'block';
        if (newMode === 'office') renderOfficeDesigner();
        else renderChatRoom();
      }

      function downloadTextFile(fileName, content) {
        var blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      function bindControls() {
        document.getElementById('btnTab4ModeOffice').onclick = function () { switchMode('office'); };
        document.getElementById('btnTab4ModeAdvisor').onclick = function () { switchMode('advisor'); };
        document.getElementById('btnTab4ModeFeynman').onclick = function () { switchMode('feynman'); };

        document.getElementById('voOfficeName').oninput = function () {
          state.officeName = this.value;
          document.getElementById('voAsciiFlow').textContent = buildAsciiFlow(state.officeName, state.agents);
          document.getElementById('voRulesPreview').textContent = generateClaudeRulesMarkdown(state.officeName, state.agents);
        };

        document.getElementById('btnVoLoadPreset').onclick = function () {
          var key = document.getElementById('voPresetSelect').value;
          var p = PRESETS[key] || PRESETS.vibecode_3;
          state.officeName = p.name;
          state.agents = JSON.parse(JSON.stringify(p.agents));
          renderOfficeDesigner();
          MOD_01_CORE_UTILS.AppToast.show('Đã nạp mẫu: ' + p.name, 'ok');
        };
        document.getElementById('voPresetSelect').onchange = function () {
          document.getElementById('btnVoLoadPreset').click();
        };

        document.getElementById('btnVoAddAgent').onclick = function () {
          var n = state.agents.length + 1;
          state.agents.push({
            role: n + '. Specialist Agent (Chuyên Viên Mới)',
            scope: 'Mô tả nhiệm vụ duy nhất của Agent này.',
            handoff: 'Định dạng kết quả đầu ra bàn giao cho bước kế tiếp.',
            guardrail: 'Điều cấm tuyệt đối không được vi phạm.'
          });
          renderOfficeDesigner();
        };

        document.getElementById('btnVoCopyRules').onclick = function () {
          MOD_01_CORE_UTILS.copyPlainText(generateClaudeRulesMarkdown(state.officeName, state.agents), 'Đã sao chép trọn bộ CLAUDE.md / RULES.md!');
        };
        document.getElementById('btnVoDownloadClaude').onclick = function () {
          downloadTextFile('CLAUDE.md', generateClaudeRulesMarkdown(state.officeName, state.agents));
          MOD_01_CORE_UTILS.AppToast.show('Đã tải file CLAUDE.md về máy!', 'ok');
        };
        document.getElementById('btnVoDownloadRules').onclick = function () {
          downloadTextFile('RULES.md', generateClaudeRulesMarkdown(state.officeName, state.agents));
          MOD_01_CORE_UTILS.AppToast.show('Đã tải file RULES.md về máy!', 'ok');
        };

        document.getElementById('btnVoSaveToVault').onclick = function () {
          var md = generateClaudeRulesMarkdown(state.officeName, state.agents);
          MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', {
            RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
            RecordType: 'ASSET_ITEM',
            NicheTag: 'VIRTUAL_OFFICE_RULES',
            Title: 'CLAUDE.md / RULES.md — ' + state.officeName,
            RawAssetContent: md,
            IsPinned: true
          }).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã lưu bộ luật Văn Phòng Ảo vào Kho Vũ Khí (Tab 6)!', 'ok');
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        };

        document.getElementById('btnVoAiReview').onclick = function () {
          var btn = this;
          var box = document.getElementById('voAiReviewBox');
          var contentEl = document.getElementById('voAiReviewContent');
          btn.disabled = true;
          box.style.display = 'block';
          contentEl.textContent = 'AI đang phản biện thiết kế Văn Phòng Ảo của bạn...';
          var md = generateClaudeRulesMarkdown(state.officeName, state.agents);
          MOD_03_AI_ADAPTER.callAI({
            tier: 'SMART',
            maxTokens: 1400,
            prompt: 'Hãy đóng vai chuyên gia Multi-Agent Orchestration phản biện thiết kế Văn Phòng Ảo sau (trả lời tiếng Việt thuần sạch gồm 3 mục: Điểm mạnh, 2 lỗ hổng dễ gây vòng lặp/đốt token, và 2 luật Guardrail nên bổ sung ngay):\n\n' + md
          }).then(function (res) {
            btn.disabled = false;
            contentEl.textContent = String(res.text || '').trim();
          }).catch(function (err) {
            btn.disabled = false;
            contentEl.textContent = 'Lỗi AI: ' + err.message;
          });
        };

        document.getElementById('btnTab4SendChat').onclick = function () { sendChatMessage(); };
        document.getElementById('tab4ChatInput').addEventListener('keydown', function (ev) {
          if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
            ev.preventDefault();
            sendChatMessage();
          }
        });
        document.getElementById('btnTab4FeynmanPrompt').onclick = function () {
          sendChatMessage('Hãy ra cho tôi 1 tình huống sự cố kỹ thuật thực tế (về Vibe Code, AI Agent, chống tràn Google Sheets hoặc bảo mật API Key) để tôi tập giải thích cách xử lý theo phương pháp Feynman!');
        };
        document.getElementById('btnTab4ClearChat').onclick = function () {
          var rk = state.mode;
          if (rk === 'office') return;
          MOD_01_CORE_UTILS.AppModal.confirm('Xóa lịch sử phòng chat', 'Xóa toàn bộ tin nhắn trong phòng chat này?', function () {
            state.chatSessions[rk] = [];
            persistChatRoom(rk).then(renderChatRoom);
          });
        };
        renderPersonaBar();
        renderAttachedContextBadge();
        var bAttCtx = document.getElementById('btnTab4AttachContext');
        if (bAttCtx) bAttCtx.onclick = openAttachCrossTabContextModal;
        var bSvT5 = document.getElementById('btnTab4SaveToTab5');
        if (bSvT5) {
          bSvT5.onclick = function () {
            var msgs = state.chatSessions[state.mode] || [];
            var lastAi = null;
            for (var i = msgs.length - 1; i >= 0; i--) { if (msgs[i].role === 'ai') { lastAi = msgs[i]; break; } }
            if (!lastAi) return MOD_01_CORE_UTILS.AppToast.show('Chưa có câu trả lời AI nào để chốt sang Tab 5!', 'warn');
            MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', {
              RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
              RecordType: 'MMO_PROJECT',
              NicheTag: '8A_EDTECH_EMI_CLIL',
              Title: 'Ý Tưởng Từ Phòng AI: ' + String(state.attachedContextLabel || lastAi.text.split('\n')[0]).substring(0, 60),
              Stage1_MarketAndPricing: lastAi.text.substring(0, 2400),
              CompletionPercent: 15
            }).then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Đã chốt biên bản thành Dự Án mới ở Tab 5 (Xưởng MMO)!', 'ok');
              MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
              if (typeof MOD_08_TAB5_MMO_STUDIO !== 'undefined' && MOD_08_TAB5_MMO_STUDIO.reload) MOD_08_TAB5_MMO_STUDIO.reload();
            });
          };
        }

        document.getElementById('btnTab4SaveLastToTab1').onclick = function () {
          var rk = state.mode;
          if (rk === 'office') return;
          var msgs = state.chatSessions[rk] || [];
          var lastAi = null;
          for (var i = msgs.length - 1; i >= 0; i--) {
            if (msgs[i].role === 'ai') { lastAi = msgs[i]; break; }
          }
          if (!lastAi) return MOD_01_CORE_UTILS.AppToast.show('Chưa có câu trả lời AI nào để lưu.', 'warn');
          MOD_02_STORAGE_ADAPTER.put('knowledge_cards', {
            CardUUID: MOD_01_CORE_UTILS.generateUUID(),
            CategoryCode: rk === 'feynman' ? 'CAT_06' : 'CAT_04',
            SourceType: 'LAB_CHAT_' + rk.toUpperCase(),
            SourceTitle: 'Tab 4 Lab AI (' + rk + ')',
            ConceptTitle: (rk === 'feynman' ? '[Feynman Lab] ' : '[Giải Ngố] ') + lastAi.text.split(/\r?\n/)[0].substring(0, 75),
            CoreSummary3Bullets: lastAi.text.substring(0, 420),
            PracticeStatus: 'PRACTICED',
            RawSourcePreview: lastAi.text
          }).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã lưu câu trả lời hay thành thẻ Tab 1 (PRACTICED)!', 'ok');
            MOD_04_TAB1_KNOWLEDGE.reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        };
      }

      return {
        init: function () {
          bindControls();
          renderOfficeDesigner();
          return loadChatSessionsFromDb();
        },
        buildAsciiFlow: buildAsciiFlow,
        generateClaudeRulesMarkdown: generateClaudeRulesMarkdown
      ,
        EXPERT_PERSONAS: EXPERT_PERSONAS
      };
    })();
    /* === MODULE MOD_07_TAB4_VIRTUAL_OFFICE END === */

    /* =========================================================================
     * === MODULE MOD_09_TAB6_ASSETS_SKILLS START ===
     * TASK 3.4: Kho Vu Khi Gom Tu Dong 1-Click (tu Tab 1, 3, 4, 5 + Tu tao),
     * Ban Do 9 Dai Chu De, So Sanh Da Nguon (Cross-Source Debate) va
     * Chi So Hanh Dong vs Tieu Thu (Execution Ratio)
     * ========================================================================= */
    var MOD_09_TAB6_ASSETS_SKILLS = (function () {
      var state = {
        cards: [],
        repos: [],
        mmoAndAssets: [],
        aggregatedAssets: [],
        sourceFilter: 'ALL',
        typeFilter: 'ALL',
        searchQuery: '',
        lastDebateText: ''
      };

      function classifyAssetType4Drawers(title, content) {
        var hay = (String(title || '') + ' ' + String(content || '')).toLowerCase();
        if (/claude\.md|rules\.md|\.cursorrules|guardrail|văn phòng ảo|skill\.md|luật bàn giao/i.test(hay)) return 'RULES';
        if (/@echo off|yt-dlp|npm |pip |git clone|curl |python |docker |\.bat\b|terminal|codespaces/i.test(hay)) return 'CLI';
        if (/<html|<script|function |const |CREATE TABLE|SELECT |def |import /i.test(hay) && !/hãy đóng vai|bạn là chuyên gia/i.test(hay)) return 'CODE';
        return 'PROMPT';
      }

      function harvestAllAssetsCrossTabs() {
        Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false),
          MOD_02_STORAGE_ADAPTER.getAll('repo_profiles', false),
          MOD_02_STORAGE_ADAPTER.getAll('video_vault', false),
          MOD_02_STORAGE_ADAPTER.getAll('mmo_and_assets', false)
        ]).then(function (res) {
          var vids = res[2] || [];
          var existing = res[3] || [];
          var seenTitle = {};
          existing.forEach(function (x) { if (x && x.Title) seenTitle[String(x.Title).toLowerCase()] = true; });
          var toAdd = [];
          vids.forEach(function (v) {
            var d = String(v.DescriptionPreview || '');
            if (/\.cursorrules|claude\.md|system prompt|github\.com/i.test(d)) {
              var t = 'Vũ Khí Video: ' + String(v.Title || '').substring(0, 62);
              if (!seenTitle[t.toLowerCase()]) {
                seenTitle[t.toLowerCase()] = true;
                toAdd.push({
                  RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
                  RecordType: 'ASSET_ITEM',
                  NicheTag: 'VIDEO_HARVEST',
                  Title: t,
                  RawAssetContent: d.substring(0, 1800) + '\nNguồn Video: ' + v.VideoUrl,
                  CompletionPercent: 100
                });
              }
            }
          });
          var job = toAdd.length > 0 ? MOD_02_STORAGE_ADAPTER.bulkPut('mmo_and_assets', toAdd.slice(0, 20)) : Promise.resolve();
          return job.then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã rà soát toàn hệ thống (Tab 1+2+3+8) -> Bổ sung +' + Math.min(20, toAdd.length) + ' vũ khí mới vào Kho!', 'ok');
            reload();
          });
        });
      }

      function aggregateAllAssets(cards, repos, mmoAndAssets) {
        var list = [];

        // 1. Tu Tab 1 (ExtractedAssetsJson hoac [ASSET_START]..[ASSET_END])
        (cards || []).forEach(function (c) {
          var arr = [];
          try {
            var p = JSON.parse(c.ExtractedAssetsJson || '[]');
            if (Array.isArray(p)) arr = p;
          } catch (e) { arr = []; }
          if (arr.length === 0) arr = MOD_04_TAB1_KNOWLEDGE.extractAssetsPreserved(c.RawSourcePreview || '');
          arr.forEach(function (codeText, idx) {
            if (!String(codeText || '').trim()) return;
            list.push({
              id: 't1_' + c.CardUUID + '_' + idx,
              source: 'TAB1',
              sourceLabel: 'Tab 1: ' + (c.CategoryCode || 'CAT'),
              title: (c.ConceptTitle || 'Thẻ tri thức') + (arr.length > 1 ? (' #' + (idx + 1)) : ''),
              content: String(codeText)
            });
          });
        });

        // 2. Tu Tab 3 (Lenh moi cai dat Repo GitHub)
        (repos || []).forEach(function (r) {
          if (!String(r.AiInstallPrompt || '').trim()) return;
          list.push({
            id: 't3_' + r.RepoUUID,
            source: 'TAB3',
            sourceLabel: 'Tab 3: Repo Lab',
            title: 'Lệnh mồi cài/tùy biến Repo: ' + r.RepoFullName,
            content: String(r.AiInstallPrompt)
          });
        });

        // 3. Tu Tab 5 (PRD & Chuoi Prompt Vibe Code) + Tu tao / Van Phong Ao (ASSET_ITEM)
        (mmoAndAssets || []).forEach(function (m) {
          if (m.RecordType === 'ASSET_ITEM' && String(m.RawAssetContent || '').trim()) {
            list.push({
              id: 'cu_' + m.RecordUUID,
              recordUuid: m.RecordUUID,
              source: 'CUSTOM',
              sourceLabel: m.NicheTag || 'Custom Asset',
              title: m.Title || 'Vũ Khí Tự Tạo',
              content: String(m.RawAssetContent),
              canDelete: true
            });
          } else if (m.RecordType === 'MMO_PROJECT' && String(m.Stage3_PrdAndPrompts || '').trim()) {
            list.push({
              id: 't5_' + m.RecordUUID,
              source: 'TAB5',
              sourceLabel: 'Tab 5: MMO PRD',
              title: 'PRD & Prompt Vibe Code: ' + m.Title,
              content: String(m.Stage3_PrdAndPrompts)
            });
          }
        });

        return list;
      }

      function computeExecutionRatio(cards, mmoAndAssets) {
        var totalCards = (cards || []).length;
        var practiced = 0;
        var appliedMmo = 0;
        (cards || []).forEach(function (c) {
          if (c.PracticeStatus === 'PRACTICED') practiced++;
          else if (c.PracticeStatus === 'APPLIED_MMO') appliedMmo++;
        });
        var actionCards = practiced + appliedMmo;
        var cardRatio = totalCards > 0 ? Math.round((actionCards / totalCards) * 100) : 0;

        var mmoProjects = (mmoAndAssets || []).filter(function (x) { return x.RecordType === 'MMO_PROJECT'; });
        var totalTicks = 0;
        var doneTicks = 0;
        mmoProjects.forEach(function (p) {
          try {
            var arr = JSON.parse(p.Stage6_Checklist30DaysJson || '[]');
            if (Array.isArray(arr)) {
              totalTicks += arr.length;
              doneTicks += arr.filter(function (t) { return t.done; }).length;
            }
          } catch (e) { /* bo qua */ }
        });

        return {
          totalCards: totalCards,
          practiced: practiced,
          appliedMmo: appliedMmo,
          actionCards: actionCards,
          ratioPercent: cardRatio,
          mmoProjectsCount: mmoProjects.length,
          doneTicks: doneTicks,
          totalTicks: totalTicks
        };
      }

      function openAddCustomAssetModal() {
        var bodyHtml =
          '<div class="field-row"><label class="field-label">Tên Vũ Khí (System Prompt / Rule / CLI):</label>' +
            '<input id="caTitle" class="text-input" placeholder="VD: Super Prompt Review Bảo Mật Code Trước Khi Deploy"></div>' +
          '<div class="field-row"><label class="field-label">Nhãn phân loại:</label>' +
            '<input id="caTag" class="text-input" value="SYSTEM_PROMPT"></div>' +
          '<div class="field-row"><label class="field-label">Nội dung gốc (bảo toàn 100% ký tự đặc biệt):</label>' +
            '<textarea id="caContent" class="text-area" style="min-height:150px;font-family:var(--font-mono);font-size:12px;" placeholder="Dán Prompt, Rule hoặc lệnh CLI vào đây..."></textarea></div>';

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Thêm Vũ Khí Mới Vào Kho (Custom Asset)',
          bodyHtml: bodyHtml,
          buttons: [
            { label: 'Hủy', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } },
            {
              label: 'Save Asset (Lưu Vũ Khí)',
              cls: 'btn btn-primary',
              onClick: function () {
                var title = (document.getElementById('caTitle').value || '').trim();
                var content = (document.getElementById('caContent').value || '').trim();
                if (!title || !content) return MOD_01_CORE_UTILS.AppToast.show('Vui lòng nhập đủ tên và nội dung Vũ Khí.', 'warn');
                MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', {
                  RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
                  RecordType: 'ASSET_ITEM',
                  NicheTag: (document.getElementById('caTag').value || 'CUSTOM_ASSET').trim(),
                  Title: title,
                  RawAssetContent: content,
                  IsPinned: true
                }).then(function () {
                  MOD_01_CORE_UTILS.AppModal.close();
                  MOD_01_CORE_UTILS.AppToast.show('Đã lưu Vũ Khí mới vào Kho Tab 6!', 'ok');
                  reload();
                  MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                });
              }
            }
          ]
        });
      }

      function runCrossSourceDebate() {
        var chks = document.querySelectorAll('.tab6-debate-chk:checked');
        var ids = [];
        for (var i = 0; i < chks.length; i++) ids.push(chks[i].value);
        if (ids.length < 2 || ids.length > 4) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy tick chọn từ 2 đến 4 thẻ kiến thức để so sánh đa nguồn!', 'warn');
        }
        var picked = state.cards.filter(function (c) { return ids.indexOf(c.CardUUID) !== -1; });
        var outBox = document.getElementById('tab6DebateOutput');
        var actBox = document.getElementById('tab6DebateActions');
        var btn = document.getElementById('btnTab6RunDebate');
        btn.disabled = true;
        outBox.style.display = 'block';
        actBox.style.display = 'none';
        outBox.textContent = 'Đang gọi AI (tầng SMART) đối chiếu ' + picked.length + ' nguồn kiến thức...';

        var payloadText = picked.map(function (c, idx) {
          return 'NGUỒN ' + (idx + 1) + ' [' + c.SourceTitle + ' — ' + c.ConceptTitle + ']:\n' +
            (c.CoreSummary3Bullets || '') + '\n' + String(c.SopSteps || '').substring(0, 600);
        }).join('\n\n===\n\n');

        MOD_03_AI_ADAPTER.callAI({
          tier: 'SMART',
          maxTokens: 1800,
          prompt: 'Hãy so sánh đối chiếu đa nguồn (Cross-Source Debate) các bài kiến thức IT sau cho Vibe Coder dùng laptop cũ & hạ tầng 0 đồng. Trả lời tiếng Việt thuần sạch gồm đúng 4 mục:\n1. Điểm đồng thuận (Chân lý chung).\n2. Điểm mâu thuẫn hoặc khác biệt ngữ cảnh.\n3. Phương án tối ưu nhất nên áp dụng cho VAM_STUDIO_V1 / EdTech EMI-CLIL.\n4. Một hành động kiểm chứng làm được ngay trong 15 phút.\n\nCÁC NGUỒN:\n' + payloadText.substring(0, 10000)
        }).then(function (res) {
          btn.disabled = false;
          state.lastDebateText = String(res.text || '').trim();
          outBox.textContent = state.lastDebateText;
          actBox.style.display = 'flex';
          MOD_01_CORE_UTILS.AppToast.show('Đã hoàn tất So Sánh Đa Nguồn (' + res.elapsedMs + 'ms)!', 'ok');
        }).catch(function (err) {
          btn.disabled = false;
          outBox.textContent = 'Lỗi AI: ' + err.message + ' (Hãy kiểm tra Gemini API Key trong Engine Room).';
        });
      }

      function reload() {
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false),
          MOD_02_STORAGE_ADAPTER.getAll('repo_profiles', false),
          MOD_02_STORAGE_ADAPTER.getAll('mmo_and_assets', false)
        ]).then(function (res) {
          state.cards = res[0] || [];
          state.repos = res[1] || [];
          state.mmoAndAssets = res[2] || [];
          state.aggregatedAssets = aggregateAllAssets(state.cards, state.repos, state.mmoAndAssets);
          render();
        });
      }

      function setSearch(q) {
        state.searchQuery = String(q || '').trim().toLowerCase();
        render();
      }

      function render() {
        // 1. Execution Ratio
        var er = computeExecutionRatio(state.cards, state.mmoAndAssets);
        var pill = document.getElementById('tab6ExecRatioPill');
        var fill = document.getElementById('tab6ExecMeterFill');
        var statsGrid = document.getElementById('tab6ExecStatsGrid');
        if (pill) {
          pill.textContent = er.ratioPercent + '% Hành Động';
          pill.className = 'score-pill ' + (er.ratioPercent >= 50 ? 'high' : (er.ratioPercent >= 20 ? 'mid' : 'low'));
        }
        if (fill) fill.style.width = er.ratioPercent + '%';
        if (statsGrid) {
          statsGrid.innerHTML =
            '<div class="stat-tile"><div class="stat-num">' + er.totalCards + '</div><div class="stat-lbl">Tổng Thẻ Đã Thu (Tiêu Thụ)</div></div>' +
            '<div class="stat-tile"><div class="stat-num" style="color:var(--primary);">' + er.practiced + '</div><div class="stat-lbl">Đã Làm Lab (PRACTICED)</div></div>' +
            '<div class="stat-tile"><div class="stat-num" style="color:var(--green);">' + er.appliedMmo + '</div><div class="stat-lbl">Đã Áp Dụng MMO (APPLIED)</div></div>' +
            '<div class="stat-tile"><div class="stat-num">' + state.aggregatedAssets.length + '</div><div class="stat-lbl">Vũ Khí Copy 1-Click</div></div>' +
            '<div class="stat-tile"><div class="stat-num">' + er.doneTicks + '/' + er.totalTicks + '</div><div class="stat-lbl">Checklist 30 Ngày Đã Tick</div></div>';
        }

        // 2. Ban do 9 Dai Chu De
        var mapBox = document.getElementById('tab6CategoryMap');
        if (mapBox) {
          mapBox.innerHTML = MOD_00_CONFIG.CATEGORIES.map(function (cat) {
            var catCards = state.cards.filter(function (c) { return c.CategoryCode === cat.code; });
            var catDone = catCards.filter(function (c) { return c.PracticeStatus === 'PRACTICED' || c.PracticeStatus === 'APPLIED_MMO'; }).length;
            return '<div class="cat-map-tile" data-jump-cat="' + MOD_01_CORE_UTILS.escapeHtmlSafe(cat.code) + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                '<strong style="font-size:12px;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(cat.code) + '</strong>' +
                '<span class="badge ' + (catCards.length > 0 ? 'badge-blue' : '') + '">' + catCards.length + ' thẻ (' + catDone + ' đã làm)</span>' +
              '</div>' +
              '<div class="muted" style="margin-top:2px;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(cat.name.replace(cat.code + ': ', '')) + '</div>' +
            '</div>';
          }).join('');

          var tiles = mapBox.querySelectorAll('[data-jump-cat]');
          for (var t = 0; t < tiles.length; t++) {
            tiles[t].onclick = function () {
              var code = this.getAttribute('data-jump-cat');
              var sel = document.getElementById('tab1CatFilter');
              if (sel) {
                sel.value = code;
                if (typeof sel.onchange === 'function') sel.onchange();
              }
              VAM_APP.switchTab('tab1');
            };
          }
        }

        // 3. Kho Vu Khi 1-Click
        var aBox = document.getElementById('tab6AssetsList');
        if (aBox) {
          var filtered = state.aggregatedAssets.filter(function (a) {
            if (state.sourceFilter !== 'ALL' && a.source !== state.sourceFilter) return false;
          if (state.typeFilter !== 'ALL' && classifyAssetType4Drawers(a.title, a.content) !== state.typeFilter) return false;
            if (state.searchQuery) {
              var hay = (a.title + ' ' + a.sourceLabel + ' ' + a.content).toLowerCase();
              if (hay.indexOf(state.searchQuery) === -1) return false;
            }
            return true;
          });

          if (filtered.length === 0) {
            aBox.innerHTML = '<div class="state-box"><p>Chưa có Vũ Khí nào phù hợp bộ lọc. Bấm <strong>+ Thêm Vũ Khí</strong> hoặc nạp thẻ có [ASSET_START] ở Tab 1.</p></div>';
          } else {
            aBox.innerHTML = filtered.slice(0, 30).map(function (a, idx) {
              return '<div class="list-item" style="cursor:default;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                  '<div><span class="badge badge-blue">' + MOD_01_CORE_UTILS.escapeHtmlSafe(a.sourceLabel) + '</span> <strong>' + MOD_01_CORE_UTILS.escapeHtmlSafe(a.title) + '</strong></div>' +
                  '<div style="display:flex;gap:5px;">' +
                    '<button type="button" class="btn btn-primary" data-copy-asset="' + idx + '" style="padding:3px 8px;">Copy 1-Click</button>' +
                    (a.canDelete ? '<button type="button" class="btn btn-red" data-del-asset="' + idx + '" style="padding:3px 7px;">Xóa</button>' : '') +
                  '</div>' +
                '</div>' +
                '<div class="code-box" style="max-height:130px;">' + MOD_01_CORE_UTILS.escapeHtmlSafe(a.content) + '</div>' +
              '</div>';
            }).join('');

            var cpBtns = aBox.querySelectorAll('[data-copy-asset]');
            for (var c = 0; c < cpBtns.length; c++) {
              cpBtns[c].onclick = function () {
                var item = filtered[Number(this.getAttribute('data-copy-asset'))];
                if (item) MOD_01_CORE_UTILS.copyPlainText(item.content, 'Đã sao chép nguyên vẹn Vũ Khí: ' + item.title);
              };
            }
            var dlBtns = aBox.querySelectorAll('[data-del-asset]');
            for (var d = 0; d < dlBtns.length; d++) {
              dlBtns[d].onclick = function () {
                var item = filtered[Number(this.getAttribute('data-del-asset'))];
                if (!item || !item.recordUuid) return;
                MOD_02_STORAGE_ADAPTER.softDelete('mmo_and_assets', item.recordUuid).then(function () {
                  MOD_01_CORE_UTILS.AppToast.show('Đã xóa mềm Vũ Khí.', 'ok');
                  reload();
                });
              };
            }
          }
        }

        // 4. Debate Card Picker
        var pickBox = document.getElementById('tab6DebatePicker');
        if (pickBox) {
          if (state.cards.length < 2) {
            pickBox.innerHTML = '<span class="muted">Cần ít nhất 2 thẻ kiến thức trong Tab 1 để chạy So Sánh Đa Nguồn (Cross-Source Debate).</span>';
          } else {
            pickBox.innerHTML = state.cards.slice(0, 30).map(function (c) {
              return '<label class="chip-pick-item"><input type="checkbox" class="tab6-debate-chk" value="' +
                MOD_01_CORE_UTILS.escapeHtmlSafe(c.CardUUID) + '"> [' +
                MOD_01_CORE_UTILS.escapeHtmlSafe(c.CategoryCode || 'CAT') + '] ' +
                MOD_01_CORE_UTILS.escapeHtmlSafe(c.ConceptTitle || '') + ' (' +
                MOD_01_CORE_UTILS.escapeHtmlSafe(c.SourceTitle || '') + ')</label>';
            }).join('');
          }
        }
      }

      function bindControls() {
        document.getElementById('tab6AssetSourceFilter').onchange = function () {
          state.sourceFilter = this.value;
          render();
        };
        document.getElementById('btnTab6AddAsset').onclick = openAddCustomAssetModal;
        var bHarv = document.getElementById('btnTab6HarvestAll');
        if (bHarv) bHarv.onclick = harvestAllAssetsCrossTabs;
        var t6Tabs = document.getElementById('tab6TypeTabs');
        if (t6Tabs) {
          var pills = t6Tabs.querySelectorAll('[data-t6-type]');
          for (var i = 0; i < pills.length; i++) {
            pills[i].onclick = function () {
              state.typeFilter = this.getAttribute('data-t6-type');
              for (var j = 0; j < pills.length; j++) pills[j].classList.toggle('active', pills[j] === this);
              render();
            };
          }
        }
        document.getElementById('btnTab6RunDebate').onclick = runCrossSourceDebate;
        document.getElementById('btnTab6CopyDebate').onclick = function () {
          MOD_01_CORE_UTILS.copyPlainText(state.lastDebateText, 'Đã sao chép kết quả So Sánh Đa Nguồn!');
        };
        document.getElementById('btnTab6SaveDebateCard').onclick = function () {
          if (!state.lastDebateText) return;
          MOD_02_STORAGE_ADAPTER.put('knowledge_cards', {
            CardUUID: MOD_01_CORE_UTILS.generateUUID(),
            CategoryCode: 'CAT_01',
            SourceType: 'CROSS_DEBATE',
            SourceTitle: 'So Sánh Đa Nguồn (Tab 6)',
            ConceptTitle: '[Cross-Debate] ' + state.lastDebateText.split(/\r?\n/)[0].substring(0, 75),
            CoreSummary3Bullets: state.lastDebateText.substring(0, 450),
            PracticeStatus: 'PRACTICED',
            RawSourcePreview: state.lastDebateText
          }).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã lưu kết quả So Sánh Đa Nguồn sang Tab 1!', 'ok');
            MOD_04_TAB1_KNOWLEDGE.reload();
            reload();
          });
        };
        MOD_01_CORE_UTILS.EventBus.on('DB_CHANGED', reload);
      }

      return {
        init: function () { bindControls(); return reload(); },
        reload: reload,
        setSearch: setSearch,
        aggregateAllAssets: aggregateAllAssets,
        computeExecutionRatio: computeExecutionRatio
      ,
        classifyAssetType4Drawers: classifyAssetType4Drawers
      };
    })();
    /* === MODULE MOD_09_TAB6_ASSETS_SKILLS END === */
