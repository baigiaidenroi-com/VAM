/* =========================================================================
     * === MODULE MOD_18_SURGERY_LAB START ===
     * V4.5.0 PHASE 3: BAN MO XE 2 NHIP + 10 ISSUES + SO KE 5 TRUC + LONG KINH A/B + GOI THAY MAU
     * - Nhip 1: GitHub API lay Meta + README + Cay file de quy (git/trees?recursive=1) + 10 Issues moi nhat
     * - Nhip 2: AI chon dung 3-5 file loi (prompts/pipeline/rules) -> Tai Raw Code (truc tiep + fallback GAS)
     * - Bang So Ke 5 Truc (VAM vs Chuyen Gia) + 4 The Canh Bao Min (Red Flags) + The Bai Hoc (Lesson)
     * - Long Kinh Test A/B Prompt (chay song song Prompt VAM cu vs Prompt Chuyen Gia + Prompt Diff + AI Cham)
     * - Goi Thay Mau (Steal Package 4 khoi) + Khoa An Toan 3 Lop (Backup Sheet -> GAS Ver -> Git Tag)
     * - Kho Ho So Da Mo (steal_blueprints) luu IndexedDB + Google Sheets 10_Steal_Blueprints
     * ========================================================================= */
    var MOD_18_SURGERY_LAB = (function () {
      var VAM_CURRENT_PROMPT_PRESETS = [
        {
          id: 'VAM_YT_SUMMARY',
          label: 'Prompt VAM: Tóm tắt Video YouTube dài (Tab 8)',
          prompt: [
            'Hãy tóm tắt nội dung video YouTube dưới đây thành các ý chính dễ hiểu bằng tiếng Việt cho người học Vibe Code / Y khoa.',
            'Yêu cầu: Nêu 3-5 gạch đầu dòng quan trọng nhất, các bước thực hiện và các công cụ được nhắc tới.'
          ].join('\n')
        },
        {
          id: 'VAM_SOCIAL_FILTER',
          label: 'Prompt VAM: Lọc & Tóm tắt bài Facebook/Reddit (Tab 2)',
          prompt: [
            'Hãy phân loại bài mạng xã hội sau thành KNOWLEDGE_CARD (kiến thức hay), LEAD_MAGNET (có công cụ/repo) hoặc PURE_SPAM.',
            'Tóm tắt 2-3 ý ngắn và trích xuất tên công cụ/GitHub nếu có.'
          ].join('\n')
        },
        {
          id: 'VAM_DIAGRAM_GEN',
          label: 'Prompt VAM: Vẽ sơ đồ trực quan kiến thức (Tab 1)',
          prompt: [
            'Hãy chuyển hóa kiến thức dưới đây thành một sơ đồ trực quan dễ nhớ (ASCII hoặc Mermaid), nêu rõ luồng bước 1 đến bước cuối và ví dụ thực tế.'
          ].join('\n')
        },
        {
          id: 'VAM_SUPERBRAIN_DISTILL',
          label: 'Prompt VAM: Chưng cất Hạt Tri Thức (Tab 9 SuperBrain)',
          prompt: [
            'Từ tài liệu gốc sau, hãy rút ra 2-4 Hạt Tri Thức nguyên tử ngắn gọn (Quy tắc / Công cụ / Luật cấm kỵ / Prompt) bám sát nguồn gốc, không tự bịa bên ngoài.'
          ].join('\n')
        }
      ];

      var QUEUE_STATUS_META = {
        NEW:         { label: 'Mới mổ', cls: 'badge-blue' },
        READY_CODE:  { label: 'Chờ đi code', cls: 'badge-amber' },
        APPLIED_VAM: { label: '✓ Đã thay máu VAM', cls: 'badge-green' },
        REFERENCE:   { label: 'Chỉ tham khảo', cls: '' }
      };

      var state = {
        allBlueprints: [],
        activeBlueprintId: null,
        activeSubTab: 'benchmark', // 'benchmark' | 'sandbox' | 'steal' | 'vault'
        isDissecting: false,
        lastPullMs: 0,
        sandboxBusy: false,
        lastSandboxOutA: '',
        lastSandboxOutB: '',
        safetyChecks: { sheetSnap: false, gasVer: false, gitTag: false }
      };

      function normalizeRepoKey(raw) {
        if (typeof MOD_17_REPO_RADAR !== 'undefined' && MOD_17_REPO_RADAR.normalizeRepoKey) {
          return MOD_17_REPO_RADAR.normalizeRepoKey(raw);
        }
        var s = String(raw || '').trim().replace(/\.git$/i, '').replace(/\/+$/, '');
        var m = s.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)/i);
        if (m) return (m[1] + '/' + m[2]).toLowerCase();
        var m2 = s.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
        return m2 ? (m2[1] + '/' + m2[2]).toLowerCase() : '';
      }

      function getGithubAuthHeaders() {
        var cfg = (MOD_03_AI_ADAPTER.loadConfigFromStorage && MOD_03_AI_ADAPTER.loadConfigFromStorage()) || {};
        var tok = String(cfg.githubToken || '').trim();
        var h = { 'Accept': 'application/vnd.github+json' };
        if (tok) h['Authorization'] = 'Bearer ' + tok;
        return { headers: h, token: tok };
      }

      function setSurgeryStepProgress(stepNum, detailText, isErr) {
        var bar = document.getElementById('t3sProgressStrip');
        var msg = document.getElementById('t3sProgressText');
        if (bar) bar.style.display = 'block';
        if (msg) {
          msg.textContent = String(detailText || '');
          msg.style.color = isErr ? 'var(--red)' : 'var(--text-main)';
        }
        for (var i = 1; i <= 4; i++) {
          var pill = document.getElementById('t3sStep' + i);
          if (!pill) continue;
          pill.classList.remove('active', 'done');
          if (stepNum > 4 || i < stepNum) pill.classList.add('done');
          else if (i === stepNum) pill.classList.add('active');
        }
      }

      function filterMeaningfulTreePaths(treeArr) {
        var skipRe = /(^|\/)(node_modules|\.git|dist|build|out|vendor|__pycache__|\.venv|venv|coverage|\.next|assets\/images|public\/images|static\/img)\/|\.(png|jpe?g|gif|webp|ico|svg|mp4|mp3|wav|woff2?|ttf|eot|pdf|zip|tar|gz|lock|map|min\.js|min\.css|pyc|exe|dll|so|dylib)$/i;
        var out = [];
        (treeArr || []).forEach(function (it) {
          if (!it || it.type !== 'blob' || !it.path) return;
          if (skipRe.test(it.path)) return;
          if (Number(it.size || 0) > 220000) return;
          out.push(String(it.path));
        });
        return out.slice(0, 380);
      }

      /* NHIP 1: QUET GITHUB (META + README + CAY FILE DE QUY + 10 ISSUES MOI NHAT) */
      function fetchGithubXRayBeat1(repoKey) {
        var auth = getGithubAuthHeaders();
        var base = 'https://api.github.com/repos/' + repoKey;

        return fetch(base, { headers: auth.headers }).then(function (resp) {
          if (!resp.ok) throw new Error('GH_BROWSER_HTTP_' + resp.status);
          return resp.json().then(function (meta) {
            var branch = meta.default_branch || 'main';
            var pushedAt = meta.pushed_at || meta.updated_at || '';
            var daysSince = pushedAt ? Math.floor((Date.now() - new Date(pushedAt).getTime()) / 86400000) : 9999;

            var pReadme = fetch(base + '/readme', { headers: auth.headers })
              .then(function (r) { return r.ok ? r.json() : null; })
              .then(function (j) {
                if (!j || !j.content) return '';
                try {
                  var bin = window.atob(String(j.content).replace(/\s+/g, ''));
                  var bytes = new Uint8Array(bin.length);
                  for (var b = 0; b < bin.length; b++) bytes[b] = bin.charCodeAt(b);
                  return new TextDecoder('utf-8').decode(bytes).substring(0, 14000);
                } catch (e) { return ''; }
              }).catch(function () { return ''; });

            var pTree = fetch(base + '/git/trees/' + encodeURIComponent(branch) + '?recursive=1', { headers: auth.headers })
              .then(function (r) { return r.ok ? r.json() : null; })
              .then(function (j) {
                return (j && Array.isArray(j.tree)) ? filterMeaningfulTreePaths(j.tree) : [];
              }).catch(function () { return []; });

            var pIssues = fetch(base + '/issues?state=all&per_page=15&sort=updated', { headers: auth.headers })
              .then(function (r) { return r.ok ? r.json() : []; })
              .then(function (arr) {
                if (!Array.isArray(arr)) return [];
                return arr.filter(function (x) { return x && !x.pull_request; }).slice(0, 10).map(function (it) {
                  return {
                    number: Number(it.number || 0),
                    title: String(it.title || '').substring(0, 150),
                    state: String(it.state || 'open'),
                    comments: Number(it.comments || 0),
                    updatedAt: String(it.updated_at || '').slice(0, 10),
                    url: String(it.html_url || ''),
                    labels: Array.isArray(it.labels) ? it.labels.map(function (l) { return l.name || ''; }).filter(Boolean).slice(0, 4) : [],
                    snippet: String(it.body || '').replace(/\s+/g, ' ').trim().substring(0, 220)
                  };
                });
              }).catch(function () { return []; });

            return Promise.all([pReadme, pTree, pIssues]).then(function (ext) {
              return {
                ok: true,
                repoKey: repoKey,
                repoUrl: 'https://github.com/' + repoKey,
                description: String(meta.description || ''),
                language: String(meta.language || 'Unknown'),
                stars: Number(meta.stargazers_count || 0),
                forks: Number(meta.forks_count || 0),
                openIssuesCount: Number(meta.open_issues_count || 0),
                license: (meta.license && meta.license.spdx_id) ? String(meta.license.spdx_id) : 'NO_LICENSE',
                archived: Boolean(meta.archived),
                defaultBranch: branch,
                pushedAt: pushedAt,
                daysSinceCommit: daysSince,
                readme: ext[0] || '',
                treePaths: ext[1] || [],
                issues: ext[2] || []
              };
            });
          });
        }).catch(function () {
          // Fallback tu dong qua GAS Backend khi trinh duyet cham rate limit
          return MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'fetchGithubXRayDeep',
            repoKey: repoKey,
            githubToken: auth.token
          }).then(function (r) {
            if (r && r.ok) return r;
            throw new Error((r && r.error) || 'Không đọc được GitHub API (kiểm tra link repo hoặc nạp thêm GitHub Token miễn phí trong Phòng Máy ⚙️).');
          });
        });
      }

      /* Heuristic du phong chon 3-5 file loi neu AI khong chon duoc */
      function heuristicPickCorePaths(treePaths) {
        var scored = (treePaths || []).map(function (p) {
          var low = p.toLowerCase();
          var sc = 0;
          if (/prompt|system_prompt|instruction|claude\.md|skill\.md|rules/i.test(low)) sc += 60;
          if (/pipeline|workflow|extract|transcrib|subtitl|summar|synthes|scrap|crawl|agent|graph|diagram|parser/i.test(low)) sc += 38;
          if (/^(src\/)?(main|index|app|core|engine)\.(py|ts|js|go|rs)$/i.test(low)) sc += 25;
          if (/package\.json|requirements\.txt|pyproject\.toml|\.env\.example/i.test(low)) sc += 12;
          if (/test|spec|__tests__|docs\/|changelog|license|contributing/i.test(low)) sc -= 35;
          return { path: p, sc: sc };
        });
        scored.sort(function (a, b) { return b.sc - a.sc; });
        return scored.filter(function (x) { return x.sc > 0; }).slice(0, 5).map(function (x) { return x.path; });
      }

      /* NHIP 2: AI CHON 3-5 FILE LOI QUAN TRONG NHAT + TAI NOI DUNG RAW CODE */
      function selectAndFetchCoreFilesBeat2(beat1, targetModule, focusNote) {
        var treePaths = beat1.treePaths || [];
        if (treePaths.length === 0) return Promise.resolve([]);

        var pickPrompt = [
          'Bạn là Senior Architect đang mổ xẻ repo GitHub "' + beat1.repoKey + '" để trích xuất tinh hoa (Prompt, Logic lõi, Thuật toán xử lý lỗi) nhằm nâng cấp ứng dụng VAM Studio.',
          '- Mục tiêu nâng cấp: ' + targetModule + (focusNote ? (' | Trọng tâm: ' + focusNote) : ''),
          '- Trích README:\n' + String(beat1.readme || '').substring(0, 2600),
          '- Danh sách đường dẫn file trong repo (' + treePaths.length + ' file):\n' + treePaths.slice(0, 220).join('\n'),
          '',
          'Hãy chọn CHÍNH XÁC từ 3 đến 5 đường dẫn file QUAN TRỌNG NHẤT có trong danh sách trên (ưu tiên hàng đầu: thư mục/file chứa System Prompt, template prompt, pipeline xử lý chính, file skill/rules, thuật toán cốt lõi; bỏ qua test/lock/UI thừa).',
          'CHỈ TRẢ VỀ JSON HỢP LỆ: {"files":[{"path":"đường/dẫn/chính/xác","reason":"1 câu giải thích vì sao cần đọc file này"}]}'
        ].join('\n');

        return MOD_03_AI_ADAPTER.callAI({
          tier: 'FAST',
          jsonMode: true,
          maxTokens: 700,
          prompt: pickPrompt
        }).then(function (aiRes) {
          var parsed = MOD_03_AI_ADAPTER.parseAiJsonSafe(aiRes.text);
          var validSet = {};
          treePaths.forEach(function (tp) { validSet[tp] = true; });
          var picked = [];
          if (parsed && Array.isArray(parsed.files)) {
            parsed.files.forEach(function (f) {
              var fp = typeof f === 'string' ? f : String((f && f.path) || '');
              if (fp && validSet[fp] && picked.length < 5) {
                picked.push({ path: fp, reason: String((f && f.reason) || 'File lõi quan trọng') });
              }
            });
          }
          if (picked.length === 0) {
            picked = heuristicPickCorePaths(treePaths).map(function (p) { return { path: p, reason: 'Tự chọn theo từ khóa lõi' }; });
          }
          return picked;
        }).catch(function () {
          return heuristicPickCorePaths(treePaths).map(function (p) { return { path: p, reason: 'Tự chọn theo từ khóa lõi' }; });
        }).then(function (pickedList) {
          if (pickedList.length === 0) return [];
          var branch = beat1.defaultBranch || 'main';
          var rawJobs = pickedList.map(function (item) {
            var rawUrl = 'https://raw.githubusercontent.com/' + beat1.repoKey + '/' + encodeURIComponent(branch) + '/' + item.path.split('/').map(encodeURIComponent).join('/');
            return fetch(rawUrl).then(function (r) {
              if (!r.ok) throw new Error('RAW_HTTP_' + r.status);
              return r.text();
            }).then(function (txt) {
              return { path: item.path, reason: item.reason, rawUrl: rawUrl, content: String(txt || '').substring(0, 6200) };
            }).catch(function () {
              return { path: item.path, reason: item.reason, rawUrl: rawUrl, content: '' };
            });
          });

          return Promise.all(rawJobs).then(function (fetched) {
            var missingPaths = fetched.filter(function (f) { return !f.content; }).map(function (f) { return f.path; });
            if (missingPaths.length === 0) return fetched;
            return MOD_02_STORAGE_ADAPTER.callGasBackend({
              action: 'fetchGithubRawFiles',
              repoKey: beat1.repoKey,
              branch: branch,
              paths: missingPaths
            }).then(function (gRes) {
              if (gRes && gRes.ok && gRes.filesMap) {
                fetched.forEach(function (f) {
                  if (!f.content && gRes.filesMap[f.path]) f.content = String(gRes.filesMap[f.path]).substring(0, 6200);
                });
              }
              return fetched.filter(function (f) { return Boolean(f.content); });
            }).catch(function () {
              return fetched.filter(function (f) { return Boolean(f.content); });
            });
          });
        });
      }

      /* BO PHAT HIEN 4 LOAI MIN TU DONG (RED FLAG DETECTOR — 0 DONG + KET HOP AI) */
      function computeHeuristicRedFlags(beat1, coreFiles) {
        var combined = (
          String(beat1.readme || '') + '\n' +
          (coreFiles || []).map(function (f) { return f.path + '\n' + f.content; }).join('\n')
        ).toLowerCase();
        var issuesTxt = (beat1.issues || []).map(function (i) { return i.title + ' ' + i.snippet; }).join(' ').toLowerCase();

        // 1. GPU / Docker / Heavy HW
        var needsGpu = /cuda|nvidia|vram|tensorrt|pytorch|torch\.cuda|vllm|a100/i.test(combined);
        var needsDocker = /docker-compose|dockerfile|kubernetes|postgres|redis|qdrant|milvus/i.test(combined);
        var hwFlag = needsGpu
          ? { level: 'RED', title: 'Đòi GPU / CUDA nặng', detail: 'Không chạy trực tiếp trên laptop phổ thông — chỉ nên STEAL thuật toán/prompt hoặc chạy Cloud.' }
          : (needsDocker
            ? { level: 'AMBER', title: 'Có Docker / DB phụ trợ', detail: 'Bản gốc nặng RAM nếu cài đủ bộ -> nên rút ruột chuyển sang HTML/JS + GAS 0đ.' }
            : { level: 'GREEN', title: 'Nhẹ máy / Dễ rút gọn', detail: 'Không thấy dấu hiệu bắt buộc GPU hay Docker cồng kềnh.' });

        // 2. Hidden Paid APIs
        var paidApis = [];
        if (/openai_api_key|api\.openai\.com|gpt-4/i.test(combined)) paidApis.push('OpenAI');
        if (/anthropic_api_key|claude-3|claude-sonnet/i.test(combined)) paidApis.push('Anthropic/Claude');
        if (/elevenlabs|fal_key|replicate_api|firecrawl_api_key/i.test(combined)) paidApis.push('API bên thứ 3');
        var apiFlag = paidApis.length > 0
          ? { level: 'AMBER', title: 'Có gọi ' + paidApis.join(', '), detail: 'Cần đổi endpoint sang dàn Gemini API Key miễn phí của VAM khi áp dụng.' }
          : { level: 'GREEN', title: 'Thân thiện 0 đồng', detail: 'Không phát hiện ép buộc API trả phí bên thứ 3 trong các file lõi đã đọc.' };

        // 3. Maintenance (> 180 days or archived)
        var days = Number(beat1.daysSinceCommit || 0);
        var maintFlag = (beat1.archived || days > 365)
          ? { level: 'RED', title: 'Bỏ hoang / Archive (' + days + ' ngày)', detail: 'Tác giả đã ngừng cập nhật lâu — chỉ đọc lấy tư duy, tránh cài trực tiếp.' }
          : (days > 180
            ? { level: 'AMBER', title: 'Cập nhật thưa (' + days + ' ngày)', detail: 'Hơn 6 tháng chưa có commit mới — kiểm tra kỹ tương thích.' }
            : { level: 'GREEN', title: 'Đang phát triển (' + days + ' ngày trước)', detail: 'Repo vẫn còn sống và cập nhật gần đây.' });

        // 4. Recent 10 Issues Signal
        var blockHits = /block|cookie|403|429|captcha|ban|broken|crash|memory leak|not working|fail|error|deprecated/i.test(issuesTxt);
        var issuesFlag = (beat1.issues || []).length === 0
          ? { level: 'GREEN', title: '0 Issues gần đây', detail: 'Không thấy báo lỗi nổi cộm trong mục Issues công khai.' }
          : (blockHits
            ? { level: 'AMBER', title: 'Issues có báo lỗi chặn/crash', detail: 'Trong 10 Issues gần nhất có phản ánh lỗi chặn bot/cookie/crash — xem bảng Issues bên dưới trước khi áp dụng.' }
            : { level: 'GREEN', title: 'Issues ổn định (' + beat1.issues.length + ' mục)', detail: 'Chủ yếu là góp ý tính năng và hỗ trợ người dùng bình thường.' });

        return { hw: hwFlag, api: apiFlag, maintenance: maintFlag, issues: issuesFlag };
      }

      /* BUOC 3 & 4: CHAY PHAN TICH CHUYEN SAU -> BANG SO KE 5 TRUC + LESSON + GOI THAY MAU */
      function runFullTwoBeatSurgery() {
        if (state.isDissecting) return;
        var inpRepo = document.getElementById('t3sRepoInput');
        var selMod = document.getElementById('t3sModuleSelect');
        var inpFocus = document.getElementById('t3sFocusInput');
        var repoKey = normalizeRepoKey((inpRepo && inpRepo.value) || '');
        if (!repoKey) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy nhập link GitHub (hoặc bấm chọn 1 repo ở thanh Shortlist phía trên)!', 'warn');
        }
        var targetModule = (selMod && selMod.value) || 'M1/M2: Video, Sub & Tổng hợp';
        var focusNote = String((inpFocus && inpFocus.value) || '').trim();

        var btnRun = document.getElementById('btnT3sRunSurgery');
        state.isDissecting = true;
        if (btnRun) { btnRun.disabled = true; btnRun.textContent = '🩺 Đang mổ xẻ 2 nhịp...'; }
        setSurgeryStepProgress(1, 'Nhịp 1/4: Đang gọi GitHub API lấy Meta, README, toàn bộ cây thư mục & 10 Issues mới nhất của ' + repoKey + '...');

        var beat1Data = null;
        var coreFilesData = [];

        fetchGithubXRayBeat1(repoKey).then(function (b1) {
          beat1Data = b1;
          setSurgeryStepProgress(2, 'Nhịp 2/4: Đã quét ' + b1.treePaths.length + ' file & ' + b1.issues.length + ' Issues! Đang nhờ AI chọn 3–5 file lõi (prompts/pipeline) và tải mã nguồn...');
          return selectAndFetchCoreFilesBeat2(b1, targetModule, focusNote);
        }).then(function (coreFiles) {
          coreFilesData = coreFiles || [];
          setSurgeryStepProgress(3, 'Bước 3/4: Đã đọc ' + coreFilesData.length + ' file lõi! Đang đối chiếu Hiến pháp VAM_DNA để dựng Bảng So Kè 5 Trục, Rút Lesson & Gói Thay Máu...');

          var vamDna = (typeof MOD_17_REPO_RADAR !== 'undefined' && MOD_17_REPO_RADAR.loadVamDna) ? MOD_17_REPO_RADAR.loadVamDna() : '';
          var issuesDigest = (beat1Data.issues || []).map(function (it) {
            return '#' + it.number + ' [' + it.state + ' | ' + it.updatedAt + ' | 💬' + it.comments + '] ' + it.title + (it.snippet ? (' — ' + it.snippet.substring(0, 140)) : '');
          }).join('\n');
          var filesDigest = coreFilesData.map(function (f, idx) {
            return '=== FILE LÕI #' + (idx + 1) + ': ' + f.path + ' (Lý do chọn: ' + f.reason + ') ===\n' + f.content;
          }).join('\n\n');

          var surgeryPrompt = [
            'Bạn là Principal Architect kiểm toán mã nguồn thật của GitHub Repo chuyên gia "' + repoKey + '" để so kè 1-1 với ứng dụng VAM Studio của một Vibe Coder không chuyên lập trình.',
            '',
            '=== HIẾN PHÁP VAM STUDIO ===',
            vamDna,
            '',
            '=== MỤC TIÊU MỔ XẺ ===',
            '- Module VAM mục tiêu: ' + targetModule,
            '- Yêu cầu trọng tâm: ' + (focusNote || 'Tìm mọi điểm chuyên gia làm hay hơn VAM (tư duy, prompt, xử lý lỗi) để chôm về nâng cấp VAM mà vẫn giữ siêu nhẹ 0 đồng.'),
            '',
            '=== DỮ LIỆU THẬT TỪ GITHUB ===',
            '- Repo: ' + beat1Data.repoKey + ' | ★' + beat1Data.stars + ' | Lang: ' + beat1Data.language + ' | License: ' + beat1Data.license + ' | Commit cuối: ' + beat1Data.daysSinceCommit + ' ngày trước',
            '- Mô tả: ' + beat1Data.description,
            '- Trích README:\n' + String(beat1Data.readme || '').substring(0, 5000),
            '- 10 GITHUB ISSUES MỚI NHẤT (Rất quan trọng để phát hiện lỗi thực tế):\n' + (issuesDigest || '(Không có issue nào)'),
            '- CÁC FILE MÃ NGUỒN / PROMPT LÕI ĐÃ ĐỌC TRỰC TIẾP (' + coreFilesData.length + ' file):\n' + (filesDigest || '(Chỉ có README)'),
            '',
            '=== YÊU CẦU XUẤT KẾT QUẢ (TIẾNG VIỆT THUẦN SẠCH, DỄ HIỂU CHO NGƯỜI KHÔNG CHUYÊN CODE) ===',
            'CHỈ TRẢ VỀ ĐÚNG 1 ĐỐI TƯỢNG JSON HỢP LỆ (không bọc markdown thừa):',
            '{',
            '  "overallVerdict": "REPLACE | STEAL | SIDECAR | SKIP",',
            '  "verdictHeadline": "1 câu kết luận cực sắc nét trong 3 giây (VD: Nên STEAL bộ prompt chia chương + logic fallback sub, KHÔNG cài bản Docker gốc)",',
            '  "issuesWarningSummary": "Tóm tắt 2-3 dòng các lỗi thực tế đáng chú ý từ 10 GitHub Issues mới nhất (nếu có bị chặn/crash/lỗi cài đặt thì cảnh báo thẳng)",',
            '  "benchmark5Axes": [',
            '    {"axis":"1. Chất lượng đầu ra (Độ sâu, chống bịa, giữ chi tiết)","vamNow":"Cách VAM hiện tại đang làm & điểm yếu","expertRepo":"Cách repo chuyên gia xử lý trong code/prompt thật","winner":"CHUYÊN GIA THẮNG | VAM THẮNG | HÒA — kèm lý do ngắn","action":"REPLACE | STEAL | GIỮ VAM | BỎ"},',
            '    {"axis":"2. Tư duy Prompt & Ràng buộc","vamNow":"...","expertRepo":"...","winner":"...","action":"..."},',
            '    {"axis":"3. Xử lý lỗi vặt (Edge Cases & Fallback)","vamNow":"...","expertRepo":"...","winner":"...","action":"..."},',
            '    {"axis":"4. Độ nhẹ & Chi phí vận hành (0đ / RAM)","vamNow":"...","expertRepo":"...","winner":"...","action":"..."},',
            '    {"axis":"5. Mức độ khớp nhu cầu cá nhân","vamNow":"...","expertRepo":"...","winner":"...","action":"..."}',
            '  ],',
            '  "lessonCard": {',
            '    "problemNature": "Bản chất vấn đề: Tại sao cách vibe-code cũ hay yếu ở điểm này?",',
            '    "corePrinciple": "Bí quyết chuyên gia (1 nguyên lý thiết kế cốt lõi, không phụ thuộc ngôn ngữ code)",',
            '    "portableAssets": "Đồ nghề mang về được ngay (Prompt / Lưu đồ / Mẹo UI)",',
            '    "cautionTrap": "Điểm cảnh giác: Cái bẫy nào của repo này tuyệt đối không bắt chước?"',
            '  },',
            '  "stealPackage": {',
            '    "logicFlow": "Sơ đồ từng bước (Bước 1 -> Bước N) tư duy xử lý & cơ chế dự phòng lỗi của chuyên gia",',
            '    "stolenPrompt": "System Prompt đầy đủ, sắc bén nhất trích xuất & Việt hóa/tối ưu cho Gemini từ mã nguồn repo này (dùng chạy test ngay ở Lồng kính A/B!)",',
            '    "vamStackTranslation": "Bản dịch ngược tối giản sang hạ tầng VAM (HTML/JS + GAS + Google Sheets + Gemini API 0đ — bỏ toàn bộ Docker/Server/DB nặng)",',
            '    "implementationSpec": "Prompt Chuyển Giao ngắn gọn, rõ ràng (chia Phase, ghi rõ file cần sửa, luật cấm phá schema Sheets) để dán đi code ở Gemini Pro hoặc Antigravity TASK_SPEC.md"',
            '  }',
            '}'
          ].join('\n');

          return MOD_03_AI_ADAPTER.callAI({
            tier: 'SMART',
            jsonMode: true,
            maxTokens: 4200,
            timeoutMs: 90000,
            prompt: surgeryPrompt
          });
        }).then(function (aiRes) {
          var parsed = MOD_03_AI_ADAPTER.parseAiJsonSafe(aiRes.text);
          if (!parsed || typeof parsed !== 'object') {
            throw new Error('AI trả về định dạng chưa chuẩn JSON — hãy bấm chạy lại 1 lần nữa.');
          }

          setSurgeryStepProgress(4, 'Bước 4/4: Đang lưu Hồ Sơ Mổ Xẻ vào IndexedDB & Google Sheets (10_Steal_Blueprints)...');
          var redFlags = computeHeuristicRedFlags(beat1Data, coreFilesData);
          if (parsed.issuesWarningSummary && redFlags.issues) {
            redFlags.issues.detail = String(parsed.issuesWarningSummary).substring(0, 260);
          }

          var now = MOD_01_CORE_UTILS.nowIso();
          var bpId = 'bp_' + repoKey.replace(/[^a-z0-9]/g, '_') + '_' + String(Date.now()).slice(-6);
          var existingBp = state.allBlueprints.find(function (b) { return b.RepoKey === repoKey; });
          if (existingBp) bpId = existingBp.BlueprintId;

          var bpObj = {
            BlueprintId: bpId,
            RepoKey: repoKey,
            RepoUrl: beat1Data.repoUrl,
            TargetModule: targetModule,
            FocusNote: focusNote,
            OverallVerdict: String(parsed.overallVerdict || 'STEAL').toUpperCase(),
            VerdictHeadline: String(parsed.verdictHeadline || '').substring(0, 300),
            Stars: beat1Data.stars,
            License: beat1Data.license,
            DaysSinceCommit: beat1Data.daysSinceCommit,
            RedFlagsJson: JSON.stringify(redFlags),
            IssuesJson: JSON.stringify(beat1Data.issues || []),
            CoreFilesJson: JSON.stringify(coreFilesData.map(function (f) {
              return { path: f.path, reason: f.reason, rawUrl: f.rawUrl, size: (f.content || '').length };
            })),
            Benchmark5AxesJson: JSON.stringify(Array.isArray(parsed.benchmark5Axes) ? parsed.benchmark5Axes : []),
            LessonCardJson: JSON.stringify(parsed.lessonCard || {}),
            StealLogicFlow: String((parsed.stealPackage && parsed.stealPackage.logicFlow) || ''),
            StealPrompt: String((parsed.stealPackage && parsed.stealPackage.stolenPrompt) || ''),
            VamStackTranslation: String((parsed.stealPackage && parsed.stealPackage.vamStackTranslation) || ''),
            ImplementationSpec: String((parsed.stealPackage && parsed.stealPackage.implementationSpec) || ''),
            QueueStatus: existingBp ? (existingBp.QueueStatus || 'READY_CODE') : 'READY_CODE',
            LessonSavedToBrain: existingBp ? Boolean(existingBp.LessonSavedToBrain) : false,
            CreatedAt: existingBp ? existingBp.CreatedAt : now,
            UpdatedAt: now,
            IsDeleted: false
          };

          return MOD_02_STORAGE_ADAPTER.put('steal_blueprints', bpObj).then(function () {
            MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'saveStealBlueprint', blueprint: bpObj }).catch(function () {});
            state.activeBlueprintId = bpObj.BlueprintId;
            state.activeSubTab = 'benchmark';
            state.safetyChecks = { sheetSnap: false, gasVer: false, gitTag: false };
            state.isDissecting = false;
            if (btnRun) { btnRun.disabled = false; btnRun.textContent = '🩺 Chạy Mổ Xẻ 2 Nhịp (GitHub X-Ray + 10 Issues + So Kè)'; }
            setSurgeryStepProgress(5, '✅ HOÀN TẤT MỔ XẺ 2 NHỊP "' + repoKey + '" (' + coreFilesData.length + ' file lõi + ' + (beat1Data.issues || []).length + ' Issues)! Xem Bảng So Kè 5 Trục, Lồng Kính A/B và Gói Thay Máu bên dưới.');
            MOD_01_CORE_UTILS.AppToast.show('Đã mổ xẻ sâu xong "' + repoKey + '" & lưu vào Kho Hồ Sơ!', 'ok');
            return reload();
          });
        }).catch(function (err) {
          state.isDissecting = false;
          if (btnRun) { btnRun.disabled = false; btnRun.textContent = '🩺 Chạy Mổ Xẻ 2 Nhịp (GitHub X-Ray + 10 Issues + So Kè)'; }
          setSurgeryStepProgress(1, 'Lỗi Mổ Xẻ 2 Nhịp: ' + err.message, true);
          MOD_01_CORE_UTILS.AppToast.show('Lỗi Mổ Xẻ 2 Nhịp: ' + err.message, 'err');
        });
      }

      /* NUT DICH NGUOC TOI GIAN LAI SANG VAM STACK (HTML/JS + GAS + GEMINI 0D) */
      function runSimplifyToVamStack(bp) {
        if (!bp) return;
        var outEl = document.getElementById('t3sVamTranslationBox');
        var btn = document.getElementById('btnT3sSimplifyStack');
        if (btn) { btn.disabled = true; btn.textContent = 'Đang dịch ngược sang HTML/GAS 0đ...'; }
        if (outEl) outEl.textContent = 'AI đang lược bỏ toàn bộ phần server/Docker/DB nặng của ' + bp.RepoKey + ' và viết lại bản thiết kế siêu nhẹ cho HTML/JS + GAS + Gemini 0đ...';

        var prompt = [
          'Bạn là Kiến trúc sư tối giản chuyên chuyển thể công cụ phức tạp về hạ tầng 0 đồng (Single-file/Modular HTML + Vanilla JS + Google Apps Script + Google Sheets + IndexedDB + Gemini API miễn phí).',
          'Repo gốc: ' + bp.RepoKey + ' (' + bp.TargetModule + ')',
          'Tư duy/Logic lõi đã mổ được:\n' + String(bp.StealLogicFlow || '').substring(0, 2200),
          'Prompt lõi đã mổ được:\n' + String(bp.StealPrompt || '').substring(0, 1800),
          '',
          'HÃY DỊCH NGƯỢC TỐI GIẢN (SIMPLIFY TO VAM STACK) gồm đúng 4 phần ngắn gọn, cực kỳ thực dụng:',
          '1. CẮT BỎ HOÀN TOÀN (những thứ nặng nề của bản gốc tuyệt đối KHÔNG bê vào VAM).',
          '2. GIỮ LẠI ĐÚNG 20% TINH HOA (tạo ra 80% sức mạnh).',
          '3. ÁNH XẠ SANG HẠ TẦNG VAM (Frontend JS nào xử lý? GAS làm gì? Lưu cột/sheet nào? Gọi Gemini ra sao?).',
          '4. ƯỚC LƯỢNG CÔNG SỨC & RỦI RO (mất mấy bước để lắp an toàn vào VAM).'
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 1800, prompt: prompt }).then(function (r) {
          if (btn) { btn.disabled = false; btn.textContent = '⚡ Dịch Ngược Tối Giản (Simplify to VAM Stack)'; }
          bp.VamStackTranslation = String(r.text || '').trim();
          bp.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
          MOD_02_STORAGE_ADAPTER.put('steal_blueprints', bp).then(function () {
            MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'saveStealBlueprint', blueprint: bp }).catch(function () {});
            MOD_01_CORE_UTILS.AppToast.show('Đã cập nhật Bản Dịch Ngược Tối Giản sang VAM Stack!', 'ok');
            render();
          });
        }).catch(function (err) {
          if (btn) { btn.disabled = false; btn.textContent = '⚡ Dịch Ngược Tối Giản (Simplify to VAM Stack)'; }
          if (outEl) outEl.textContent = 'Lỗi AI: ' + err.message;
        });
      }

      /* LONG KINH TEST A/B PROMPT: CHAY SONG SONG PROMPT VAM CU (A) VS PROMPT CHUYEN GIA (B) */
      function runSandboxABTest() {
        if (state.sandboxBusy) return;
        var pA = String((document.getElementById('t3sSandboxPromptA') && document.getElementById('t3sSandboxPromptA').value) || '').trim();
        var pB = String((document.getElementById('t3sSandboxPromptB') && document.getElementById('t3sSandboxPromptB').value) || '').trim();
        var sample = String((document.getElementById('t3sSandboxInputData') && document.getElementById('t3sSandboxInputData').value) || '').trim();
        if (!pA || !pB) return MOD_01_CORE_UTILS.AppToast.show('Cần có đủ Prompt A (VAM cũ) và Prompt B (Chuyên gia) để chạy đối chứng!', 'warn');
        if (!sample) return MOD_01_CORE_UTILS.AppToast.show('Hãy dán 1 đoạn dữ liệu test thực tế (VD: đoạn sub YouTube dài hoặc bài viết khó) vào ô Dữ liệu Test!', 'warn');

        var outA = document.getElementById('t3sSandboxOutA');
        var outB = document.getElementById('t3sSandboxOutB');
        var metaA = document.getElementById('t3sSandboxMetaA');
        var metaB = document.getElementById('t3sSandboxMetaB');
        var btn = document.getElementById('btnT3sRunABTest');

        state.sandboxBusy = true;
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang chạy đối chứng A vs B...'; }
        if (outA) outA.textContent = 'Đang chạy Prompt A (VAM hiện tại)...';
        if (outB) outB.textContent = 'Đang chạy Prompt B (Chuyên gia vừa Steal)...';

        var jobA = MOD_03_AI_ADAPTER.callAI({
          tier: 'SMART',
          maxTokens: 2000,
          systemInstruction: pA,
          prompt: 'DỮ LIỆU ĐẦU VÀO CẦN XỬ LÝ:\n' + sample
        }).then(function (r) {
          state.lastSandboxOutA = String(r.text || '');
          if (outA) outA.textContent = state.lastSandboxOutA;
          if (metaA) metaA.textContent = r.model + ' | ' + r.elapsedMs + 'ms | ' + state.lastSandboxOutA.length + ' ký tự';
        }).catch(function (e) {
          if (outA) outA.textContent = '[Lỗi Prompt A] ' + e.message;
        });

        var jobB = MOD_03_AI_ADAPTER.callAI({
          tier: 'SMART',
          maxTokens: 2000,
          systemInstruction: pB,
          prompt: 'DỮ LIỆU ĐẦU VÀO CẦN XỬ LÝ:\n' + sample
        }).then(function (r) {
          state.lastSandboxOutB = String(r.text || '');
          if (outB) outB.textContent = state.lastSandboxOutB;
          if (metaB) metaB.textContent = r.model + ' | ' + r.elapsedMs + 'ms | ' + state.lastSandboxOutB.length + ' ký tự';
        }).catch(function (e) {
          if (outB) outB.textContent = '[Lỗi Prompt B] ' + e.message;
        });

        Promise.all([jobA, jobB]).then(function () {
          state.sandboxBusy = false;
          if (btn) { btn.disabled = false; btn.textContent = '⚡ Chạy Song Song A vs B'; }
          MOD_01_CORE_UTILS.AppToast.show('Đã chạy xong đối chứng A vs B! Hãy so trực tiếp 2 cột kết quả bên dưới.', 'ok');
        });
      }

      /* SO KE PROMPT DIFF (A vs B) HOAC CHAM DIEM KET QUA A vs B */
      function runPromptDiffOrJudge(mode) {
        var pA = String((document.getElementById('t3sSandboxPromptA') && document.getElementById('t3sSandboxPromptA').value) || '').trim();
        var pB = String((document.getElementById('t3sSandboxPromptB') && document.getElementById('t3sSandboxPromptB').value) || '').trim();
        var judgeBox = document.getElementById('t3sSandboxJudgeBox');
        if (!judgeBox) return;
        judgeBox.style.display = 'block';

        if (mode === 'diff') {
          if (!pA || !pB) return MOD_01_CORE_UTILS.AppToast.show('Cần có cả Prompt A và Prompt B để soi khác biệt!', 'warn');
          judgeBox.textContent = 'AI đang soi từng dòng khác biệt kỹ thuật giữa Prompt A (VAM cũ) và Prompt B (Chuyên gia)...';
          var diffPrompt = [
            'Bạn là chuyên gia Prompt Engineering. Hãy SO KÈ 1-1 hai câu lệnh System Prompt sau bằng tiếng Việt thuần sạch:',
            '--- PROMPT A (VAM HIỆN TẠI) ---\n' + pA,
            '--- PROMPT B (CHUYÊN GIA VỪA STEAL) ---\n' + pB,
            '',
            'Hãy trình bày đúng 3 mục ngắn sắc nét:',
            '1. CHUYÊN GIA GÀI THÊM RÀNG BUỘC / MẸO CHỐNG BỊA NÀO mà VAM đang thiếu?',
            '2. ĐIỂM NÀO CỦA PROMPT A VẪN NÊN GIỮ LẠI?',
            '3. BẢN PROMPT HỢP NHẤT TỐI ƯU NHẤT (sẵn sàng copy dán đè vào VAM).'
          ].join('\n');
          MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 1800, prompt: diffPrompt }).then(function (r) {
            judgeBox.textContent = r.text;
          }).catch(function (e) { judgeBox.textContent = 'Lỗi AI: ' + e.message; });
        } else {
          if (!state.lastSandboxOutA || !state.lastSandboxOutB) {
            return MOD_01_CORE_UTILS.AppToast.show('Hãy bấm "⚡ Chạy Song Song A vs B" trước rồi mới chấm điểm kết quả!', 'warn');
          }
          judgeBox.textContent = 'AI Giám khảo đang chấm điểm mù 2 đầu ra A và B...';
          var judgePrompt = [
            'Hãy đóng vai Giám khảo khách quan chấm điểm 2 kết quả đầu ra A và B (trên thang 10 cho: Độ sâu, Độ chính xác/không bịa, Tính thực dụng, Dễ đọc) bằng tiếng Việt thuần sạch và kết luận có xứng đáng thay Prompt B vào app hay không:',
            '=== KẾT QUẢ A ===\n' + state.lastSandboxOutA.substring(0, 3500),
            '=== KẾT QUẢ B ===\n' + state.lastSandboxOutB.substring(0, 3500)
          ].join('\n');
          MOD_03_AI_ADAPTER.callAI({ tier: 'FAST', maxTokens: 1200, prompt: judgePrompt }).then(function (r) {
            judgeBox.textContent = r.text;
          }).catch(function (e) { judgeBox.textContent = 'Lỗi AI: ' + e.message; });
        }
      }

      function buildUpgradeTaskSpecFile(bp) {
        var lesson = {};
        try { lesson = JSON.parse(bp.LessonCardJson || '{}'); } catch (e) {}
        return [
          '# TASK_SPEC_UPGRADE.md — THAY MÁU TỪ CHUYÊN GIA: ' + bp.RepoKey,
          'Sinh tự động từ VAM Studio Bàn Mổ Xẻ 2 Nhịp (' + MOD_00_CONFIG.BUILD_ID + ') | ' + MOD_01_CORE_UTILS.nowIso().slice(0, 10),
          '',
          '## 1. Mục tiêu & Chiến lược',
          '- Repo nguồn chuyên gia: ' + bp.RepoUrl + ' (★' + bp.Stars + ' | License: ' + bp.License + ')',
          '- Module VAM cần nâng cấp: ' + bp.TargetModule,
          '- Chiến lược chốt: **' + bp.OverallVerdict + '** — ' + bp.VerdictHeadline,
          '',
          '## 2. Tư duy & Lưu đồ chuyên gia (Logic Flow)',
          bp.StealLogicFlow || '(Xem hồ sơ)',
          '',
          '## 3. Kho báu Prompt đã tối ưu',
          '```text',
          bp.StealPrompt || '(Không có)',
          '```',
          '',
          '## 4. Bản dịch ngược sang hạ tầng VAM (0 đồng / Nhẹ RAM)',
          bp.VamStackTranslation || '(Xem hồ sơ)',
          '',
          '## 5. Đặc tả Thực thi (Implementation Spec — Đọc kỹ trước khi sửa code)',
          bp.ImplementationSpec || '(Xem hồ sơ)',
          '',
          '## 6. Bài học & Điểm cảnh giác tuyệt đối không vi phạm',
          '- Nguyên lý cốt lõi: ' + (lesson.corePrinciple || ''),
          '- Điểm cảnh giác: ' + (lesson.cautionTrap || ''),
          '- Luật sắt VAM: Không phá cột cũ Google Sheets, không hardcode API Key, sửa tối thiểu theo diff sạch 0 lỗi cú pháp.'
        ].join('\n');
      }


      function mapModuleToPillarCode(targetModule) {
        var m = String(targetModule || '').toUpperCase();
        if (m.indexOf('M1') !== -1 || m.indexOf('M2') !== -1) return 'P4_MODULES';
        if (m.indexOf('M3') !== -1) return 'P2_ARCH_DB';
        if (m.indexOf('M4') !== -1) return 'P6_QA_SEC';
        if (m.indexOf('M5') !== -1) return 'P5_PROMPT';
        return 'P1_IDEA';
      }

      function computeShortCode4(str) {
        var s = String(str || '');
        var h = 2166136261;
        for (var i = 0; i < s.length; i++) {
          h ^= s.charCodeAt(i);
          h = (h * 16777619) >>> 0;
        }
        return ('0000' + (h % 9999)).slice(-4);
      }

      function buildExpertLessonMarkdown(bp) {
        var lesson = {}; try { lesson = JSON.parse(bp.LessonCardJson || '{}'); } catch (e) {}
        var axes = []; try { axes = JSON.parse(bp.Benchmark5AxesJson || '[]'); } catch (e) {}
        var lines = [
          '# 🎓 BÀI HỌC CHUYÊN GIA: ' + bp.RepoKey,
          '- **Link GitHub:** ' + bp.RepoUrl + ' (★ ' + Number(bp.Stars || 0).toLocaleString() + ' | License: ' + (bp.License || 'NO_LIC') + ')',
          '- **Module VAM mục tiêu:** ' + (bp.TargetModule || 'VAM Studio'),
          '- **Chiến lược chốt:** `' + (bp.OverallVerdict || 'STEAL') + '` — ' + (bp.VerdictHeadline || ''),
          '- **Ngày lưu:** ' + MOD_01_CORE_UTILS.nowIso().slice(0, 10),
          '',
          '## 1. Thẻ Bài Học Tư Duy (Architect Lesson Card)',
          '- **Bản chất vấn đề:** ' + (lesson.problemNature || ''),
          '- **Bí quyết chuyên gia (Nguyên lý cốt lõi):** ' + (lesson.corePrinciple || ''),
          '- **Đồ nghề mang về được:** ' + (lesson.portableAssets || ''),
          '- **Điểm cảnh giác (KHÔNG bắt chước):** ' + (lesson.cautionTrap || ''),
          '',
          '## 2. Bảng So Kè 5 Trục (VAM vs ' + bp.RepoKey + ')',
          '| Trục so sánh | VAM Hiện Tại | Repo Chuyên Gia | Ai thắng? | Chốt |',
          '| :--- | :--- | :--- | :--- | :--- |'
        ];
        axes.forEach(function (ax) {
          var cleanCell = function (v) { return String(v || '').replace(/\|/g, '/').replace(/\r?\n/g, ' '); };
          lines.push('| ' + cleanCell(ax.axis) + ' | ' + cleanCell(ax.vamNow) + ' | ' + cleanCell(ax.expertRepo) + ' | ' + cleanCell(ax.winner) + ' | ' + cleanCell(ax.action) + ' |');
        });
        if (bp.StealLogicFlow) {
          lines.push('', '## 3. Tư Duy & Lưu Đồ Chuyên Gia', bp.StealLogicFlow);
        }
        if (bp.StealPrompt) {
          lines.push('', '## 4. Kho Báu Prompt (Đã Tối Ưu Cho Gemini)', '```text', bp.StealPrompt, '```');
        }
        if (bp.VamStackTranslation) {
          lines.push('', '## 5. Bản Dịch Ngược Sang Hạ Tầng VAM (0đ)', bp.VamStackTranslation);
        }
        return lines.join('\n');
      }

      /* LUU KEP (DUAL-SYNC): DAY HAT TRI THUC VAO TAB 9 SUPER BRAIN + LUU FILE .MD LEN DRIVE 0I */
      function saveLessonToSuperBrainAndDrive(bp, triggerBtn) {
        if (!bp) return Promise.resolve();
        var lesson = {}; try { lesson = JSON.parse(bp.LessonCardJson || '{}'); } catch (e) {}
        var now = MOD_01_CORE_UTILS.nowIso();
        var srcCode = 'EX-' + computeShortCode4(bp.BlueprintId || bp.RepoKey);
        var pillar = mapModuleToPillarCode(bp.TargetModule);

        if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = 'Đang lưu SuperBrain & Drive 0I...'; }

        var atomsToPut = [];
        if (lesson.corePrinciple || bp.VerdictHeadline) {
          atomsToPut.push({
            AtomUUID: 'atom_' + srcCode + '_lesson',
            WorkspaceId: MOD_00_CONFIG.DEFAULT_WORKSPACE_ID,
            SourceCode: srcCode,
            SourceStore: 'steal_blueprints',
            SourceRefId: bp.BlueprintId,
            SourceType: 'EXPERT_LESSON',
            SourceTitle: 'Bài học chuyên gia: ' + bp.RepoKey + ' (' + bp.TargetModule + ')',
            SourceUrl: bp.RepoUrl,
            PillarCode: pillar,
            AtomType: 'RULE',
            AtomTitle: '[' + (bp.OverallVerdict || 'STEAL') + '] ' + bp.RepoKey + ': ' + String(lesson.corePrinciple || bp.VerdictHeadline).substring(0, 82),
            AtomTakeaway: '• Bản chất: ' + (lesson.problemNature || '') + '\n• Bí quyết chuyên gia: ' + (lesson.corePrinciple || '') + '\n• Đồ nghề mang về: ' + (lesson.portableAssets || ''),
            Tags: 'EXPERT_LESSON, ' + bp.RepoKey + ', ' + (bp.TargetModule || '').slice(0, 20),
            BattleTested: true,
            ConsensusCount: 2,
            PublishedAt: now.slice(0, 10),
            DistilledBy: 'EXPERT_SURGERY',
            IsDeleted: false,
            UpdatedAt: now
          });
        }
        if (lesson.cautionTrap && lesson.cautionTrap.length >= 12) {
          atomsToPut.push({
            AtomUUID: 'atom_' + srcCode + '_trap',
            WorkspaceId: MOD_00_CONFIG.DEFAULT_WORKSPACE_ID,
            SourceCode: srcCode,
            SourceStore: 'steal_blueprints',
            SourceRefId: bp.BlueprintId,
            SourceType: 'EXPERT_LESSON',
            SourceTitle: 'Cảnh giác từ ' + bp.RepoKey,
            SourceUrl: bp.RepoUrl,
            PillarCode: 'P6_QA_SEC',
            AtomType: 'ANTIPATTERN',
            AtomTitle: '[Cảnh giác] ' + bp.RepoKey + ': Không bắt chước điểm yếu này',
            AtomTakeaway: String(lesson.cautionTrap).substring(0, 500),
            Tags: 'EXPERT_LESSON, ANTIPATTERN, ' + bp.RepoKey,
            BattleTested: true,
            ConsensusCount: 1,
            PublishedAt: now.slice(0, 10),
            DistilledBy: 'EXPERT_SURGERY',
            IsDeleted: false,
            UpdatedAt: now
          });
        }
        if (bp.StealPrompt && bp.StealPrompt.length >= 30) {
          atomsToPut.push({
            AtomUUID: 'atom_' + srcCode + '_prompt',
            WorkspaceId: MOD_00_CONFIG.DEFAULT_WORKSPACE_ID,
            SourceCode: srcCode,
            SourceStore: 'steal_blueprints',
            SourceRefId: bp.BlueprintId,
            SourceType: 'EXPERT_LESSON',
            SourceTitle: 'Prompt chuyên gia: ' + bp.RepoKey,
            SourceUrl: bp.RepoUrl,
            PillarCode: 'P5_PROMPT',
            AtomType: 'PROMPT',
            AtomTitle: '[Prompt Steal] ' + bp.RepoKey + ' (' + (bp.TargetModule || 'VAM') + ')',
            AtomTakeaway: String(bp.StealPrompt).substring(0, 620),
            Tags: 'EXPERT_LESSON, PROMPT, ' + bp.RepoKey,
            BattleTested: true,
            ConsensusCount: 1,
            PublishedAt: now.slice(0, 10),
            DistilledBy: 'EXPERT_SURGERY',
            IsDeleted: false,
            UpdatedAt: now
          });
        }

        var mdContent = buildExpertLessonMarkdown(bp);

        return MOD_02_STORAGE_ADAPTER.bulkPut('super_brain_atoms', atomsToPut).then(function () {
          return Promise.all([
            MOD_02_STORAGE_ADAPTER.callGasBackend({
              action: 'syncData',
              mode: 'push',
              stores: ['super_brain_atoms'],
              data: { super_brain_atoms: atomsToPut }
            }).catch(function () { return { ok: false }; }),
            MOD_02_STORAGE_ADAPTER.callGasBackend({
              action: 'saveExpertLessonToDrive',
              repoKey: bp.RepoKey,
              targetModule: bp.TargetModule,
              markdownContent: mdContent,
              stealPrompt: bp.StealPrompt || ''
            }).catch(function (e) { return { ok: false, error: e.message }; })
          ]);
        }).then(function (srvPair) {
          var drv = srvPair[1] || {};
          bp.LessonSavedToBrain = true;
          if (drv.ok && drv.lessonFileUrl) bp.LessonDriveUrl = drv.lessonFileUrl;
          bp.UpdatedAt = MOD_01_CORE_UTILS.nowIso();

          return MOD_02_STORAGE_ADAPTER.put('steal_blueprints', bp).then(function () {
            MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'saveStealBlueprint', blueprint: bp }).catch(function () {});
            if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.reload) MOD_16_SUPER_BRAIN.reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
            if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = '✓ Đã Lưu SuperBrain & Drive 0I'; }
            MOD_01_CORE_UTILS.AppToast.show(
              '✓ ĐÃ LƯU KÉP THÀNH CÔNG! +' + atomsToPut.length + ' Hạt Tri Thức [' + srcCode + '] vào Tab 9 SuperBrain' +
              (drv.ok ? (' + File .md vào Drive 0I/02_EXPERT_LESSONS/' + drv.moduleFolder + '!') : ' (Cập nhật Code.gs & GAS_Vault_Utils.gs V4.6.0 để lưu tự động lên Drive 0I).'),
              'ok'
            );
            render();
            return { ok: true, atomsAdded: atomsToPut.length, drive: drv };
          });
        }).catch(function (err) {
          if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = '🧠 Lưu Lesson → SuperBrain & Drive'; }
          MOD_01_CORE_UTILS.AppToast.show('Lỗi lưu Lesson: ' + err.message, 'err');
        });
      }

      function pullBlueprintsFromSheets(silent) {
        var now = Date.now();
        if (silent && (now - state.lastPullMs < 15000)) return Promise.resolve();
        state.lastPullMs = now;
        return MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'pullStealBlueprints' }).then(function (r) {
          if (!r || !r.ok || !Array.isArray(r.records)) {
            if (!silent) MOD_01_CORE_UTILS.AppToast.show((r && r.error) || 'Cần cập nhật Code.gs & GAS_Repo_AppLab.gs V4.5.0.', 'warn');
            return;
          }
          if (r.records.length === 0) return reload();
          return MOD_02_STORAGE_ADAPTER.bulkPut('steal_blueprints', r.records).then(function () {
            if (!silent) MOD_01_CORE_UTILS.AppToast.show('Đã đồng bộ ' + r.records.length + ' Hồ Sơ Mổ Xẻ từ Sheets!', 'ok');
            return reload();
          });
        }).catch(function (e) {
          if (!silent) MOD_01_CORE_UTILS.AppToast.show('Lỗi đồng bộ Hồ Sơ: ' + e.message, 'err');
        });
      }

      function openRepoForSurgery(repoKey, focusHint, targetModuleHint) {
        var rk = normalizeRepoKey(repoKey);
        if (typeof MOD_17_REPO_RADAR !== 'undefined' && MOD_17_REPO_RADAR.switchTab3Mode) {
          MOD_17_REPO_RADAR.switchTab3Mode('surgery');
        }
        var inp = document.getElementById('t3sRepoInput');
        if (inp && rk) inp.value = rk;
        var fInp = document.getElementById('t3sFocusInput');
        if (fInp && focusHint) fInp.value = focusHint;
        var mSel = document.getElementById('t3sModuleSelect');
        if (mSel && targetModuleHint) {
          for (var i = 0; i < mSel.options.length; i++) {
            if (mSel.options[i].value.toLowerCase().indexOf(String(targetModuleHint).slice(0, 2).toLowerCase()) !== -1) {
              mSel.selectedIndex = i;
              break;
            }
          }
        }
        var exist = state.allBlueprints.find(function (b) { return b.RepoKey === rk; });
        if (exist) {
          state.activeBlueprintId = exist.BlueprintId;
          render();
          MOD_01_CORE_UTILS.AppToast.show('Đã mở lại Hồ Sơ Mổ Xẻ sẵn có của "' + rk + '" (bấm Chạy Mổ Xẻ 2 Nhịp nếu muốn quét mới lại)!', 'info');
        } else {
          MOD_01_CORE_UTILS.AppToast.show('Đã nạp "' + rk + '" lên Bàn Mổ Xẻ 2 Nhịp — bấm nút "🩺 Chạy Mổ Xẻ 2 Nhịp" để bắt đầu!', 'ok');
        }
      }

      function reload() {
        return MOD_02_STORAGE_ADAPTER.getAll('steal_blueprints', false).then(function (rows) {
          state.allBlueprints = (rows || []).sort(function (a, b) {
            return String(b.UpdatedAt || '').localeCompare(String(a.UpdatedAt || ''));
          });
          if (!state.activeBlueprintId && state.allBlueprints.length > 0) {
            state.activeBlueprintId = state.allBlueprints[0].BlueprintId;
          }
          render();
        });
      }

      function renderShortlistQuickBar() {
        var bar = document.getElementById('t3sShortlistPills');
        if (!bar) return;
        MOD_02_STORAGE_ADAPTER.getAll('repo_radar_pool', false).then(function (rows) {
          var picks = (rows || []).filter(function (r) { return r.QueueStatus === 'SHORTLISTED' || Number(r.LastScore || 0) >= 4; })
            .sort(function (a, b) { return (b.QueueStatus === 'SHORTLISTED' ? 1 : 0) - (a.QueueStatus === 'SHORTLISTED' ? 1 : 0) || Number(b.LastScore || 0) - Number(a.LastScore || 0); })
            .slice(0, 12);
          if (picks.length === 0) {
            bar.innerHTML = '<span class="muted" style="font-size:11.5px;">Chưa có repo Shortlist từ Kho Đãi Vàng — bạn có thể gõ thẳng bất kỳ <code>owner/repo</code> nào vào ô trên (VD: <code>zhouxiaoka/autoclip</code>) rồi bấm Mổ 2 Nhịp!</span>';
            return;
          }
          var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
          bar.innerHTML = '<span class="muted" style="font-size:11px;font-weight:700;margin-right:4px;">Chọn nhanh từ Shortlist:</span>' +
            picks.map(function (p) {
              return '<button type="button" class="t8-preset-chip" data-t3s-pick="' + esc(p.RepoKey) + '" data-t3s-hint="' + esc(p.TriageWhyBetter || p.Description || '') + '" data-t3s-mod="' + esc(p.MatchedModule || '') + '">' +
                (p.QueueStatus === 'SHORTLISTED' ? '⭐ ' : '') + esc(p.RepoKey) + (p.LastScore ? (' (' + p.LastScore + '★)') : '') +
              '</button>';
            }).join('');
          var btns = bar.querySelectorAll('[data-t3s-pick]');
          for (var i = 0; i < btns.length; i++) {
            btns[i].onclick = function () {
              openRepoForSurgery(this.getAttribute('data-t3s-pick'), this.getAttribute('data-t3s-hint'), this.getAttribute('data-t3s-mod'));
            };
          }
        }).catch(function () {});
      }

      function render() {
        var cntEl = document.getElementById('tab3SurgeryTabCount');
        if (cntEl) cntEl.textContent = String(state.allBlueprints.length);
        renderShortlistQuickBar();

        var active = state.allBlueprints.find(function (b) { return b.BlueprintId === state.activeBlueprintId; }) || state.allBlueprints[0] || null;
        var container = document.getElementById('t3sMainWorkspace');
        if (!container) return;

        // Update sub-tab buttons highlight
        var subBtns = document.querySelectorAll('#t3sSubTabBar [data-t3s-sub]');
        for (var s = 0; s < subBtns.length; s++) {
          subBtns[s].classList.toggle('active', subBtns[s].getAttribute('data-t3s-sub') === state.activeSubTab);
        }

        if (!active && state.activeSubTab !== 'vault') {
          container.innerHTML =
            '<div class="state-box">' +
              '<h4>🩺 Bàn Mổ Xẻ 2 Nhịp &amp; Gói Thay Máu đã sẵn sàng!</h4>' +
              '<p>Dán 1 link GitHub (VD: <code>zhouxiaoka/autoclip</code>, <code>mvanhorn/last30days-skill</code>, <code>cathrynlavery/diagram-design</code>) hoặc chọn 1 repo ở thanh Shortlist phía trên rồi bấm <strong>🩺 Chạy Mổ Xẻ 2 Nhịp</strong>.</p>' +
              '<p class="muted">Hệ thống sẽ tự đọc README + cây thư mục + 10 GitHub Issues mới nhất + 3–5 file mã nguồn/prompt lõi, sau đó lập <strong>Bảng So Kè 5 Trục với VAM</strong>, nạp sẵn <strong>Lồng kính Test A/B Prompt</strong> và xuất <strong>Gói Thay Máu</strong> có Khóa An Toàn 3 Lớp!</p>' +
            '</div>';
          return;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;

        /* === SUB-TAB 4: KHO HO SO DA MO (STEAL_BLUEPRINTS) === */
        if (state.activeSubTab === 'vault') {
          if (state.allBlueprints.length === 0) {
            container.innerHTML = '<div class="state-box"><p>Chưa có Hồ Sơ Mổ Xẻ nào được lưu.</p></div>';
            return;
          }
          container.innerHTML = '<div class="t3r-grid">' + state.allBlueprints.map(function (bp) {
            var qm = QUEUE_STATUS_META[bp.QueueStatus || 'NEW'] || QUEUE_STATUS_META.NEW;
            var isCur = active && active.BlueprintId === bp.BlueprintId;
            return '<div class="t3r-card ' + (isCur ? 'is-shortlisted' : '') + '">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                '<strong style="font-size:13.5px;color:var(--primary);">' + esc(bp.RepoKey) + '</strong>' +
                '<span class="badge ' + qm.cls + '">' + esc(qm.label) + '</span>' +
              '</div>' +
              '<div style="display:flex;gap:5px;flex-wrap:wrap;margin:4px 0;">' +
                '<span class="badge badge-blue">' + esc(bp.TargetModule || 'M6') + '</span>' +
                '<span class="badge ' + (bp.OverallVerdict === 'REPLACE' ? 'badge-red' : 'badge-green') + '">' + esc(bp.OverallVerdict || 'STEAL') + '</span>' +
                '<span class="badge">★ ' + Number(bp.Stars || 0).toLocaleString() + '</span>' +
              '</div>' +
              '<div style="font-size:12px;line-height:1.45;">' + esc(bp.VerdictHeadline || '') + '</div>' +
              '<div class="muted" style="font-size:11px;margin-top:4px;">Cập nhật: ' + esc(String(bp.UpdatedAt || '').slice(0, 16).replace('T', ' ')) + '</div>' +
              '<div style="display:flex;gap:5px;margin-top:auto;padding-top:8px;">' +
                '<button type="button" class="btn btn-primary" data-t3s-open-bp="' + esc(bp.BlueprintId) + '" style="flex:1;justify-content:center;padding:4px 8px;font-size:11.5px;">Mở Hồ Sơ</button>' +
                '<button type="button" class="btn" data-t3s-del-bp="' + esc(bp.BlueprintId) + '" style="padding:4px 8px;font-size:11px;color:var(--red);">Xóa</button>' +
              '</div>' +
            '</div>';
          }).join('') + '</div>';

          var oBtns = container.querySelectorAll('[data-t3s-open-bp]');
          for (var oi = 0; oi < oBtns.length; oi++) {
            oBtns[oi].onclick = function () {
              state.activeBlueprintId = this.getAttribute('data-t3s-open-bp');
              state.activeSubTab = 'benchmark';
              render();
            };
          }
          var dBtns = container.querySelectorAll('[data-t3s-del-bp]');
          for (var di = 0; di < dBtns.length; di++) {
            dBtns[di].onclick = function () {
              var id = this.getAttribute('data-t3s-del-bp');
              MOD_01_CORE_UTILS.AppModal.confirm('Xóa Hồ Sơ Mổ Xẻ', 'Xóa hồ sơ phân tích này khỏi thiết bị?', function () {
                MOD_02_STORAGE_ADAPTER.softDelete('steal_blueprints', id).then(function () {
                  if (state.activeBlueprintId === id) state.activeBlueprintId = null;
                  reload();
                });
              });
            };
          }
          return;
        }

        /* HEADER CHUNG CHO HO SO DANG MO */
        var qMeta = QUEUE_STATUS_META[active.QueueStatus || 'READY_CODE'] || QUEUE_STATUS_META.READY_CODE;
        var headerBanner =
          '<div class="t3-verdict-box ' + (active.OverallVerdict === 'SKIP' ? 'warn' : 'go') + '" style="margin-bottom:12px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
              '<div>' +
                '<span class="badge ' + (active.OverallVerdict === 'REPLACE' ? 'badge-red' : 'badge-green') + '" style="font-size:11px;">' + esc(active.OverallVerdict || 'STEAL') + '</span> ' +
                '<span class="badge badge-blue">' + esc(active.TargetModule || 'VAM') + '</span> ' +
                '<a href="' + esc(active.RepoUrl) + '" target="_blank" rel="noopener" style="font-weight:900;font-size:15px;color:var(--primary);text-decoration:none;">' + esc(active.RepoKey) + ' ↗</a> ' +
                '<span class="muted">(★ ' + Number(active.Stars || 0).toLocaleString() + ' | ' + esc(active.License || 'NO_LIC') + ')</span>' +
              '</div>' +
              '<select id="t3sQueueStatusSel" class="ws-select" style="max-width:170px;font-weight:700;">' +
                '<option value="NEW"' + (active.QueueStatus === 'NEW' ? ' selected' : '') + '>Trạng thái: Mới mổ</option>' +
                '<option value="READY_CODE"' + (active.QueueStatus === 'READY_CODE' ? ' selected' : '') + '>Trạng thái: Chờ đi code</option>' +
                '<option value="APPLIED_VAM"' + (active.QueueStatus === 'APPLIED_VAM' ? ' selected' : '') + '>✓ Đã thay máu vào VAM</option>' +
                '<option value="REFERENCE"' + (active.QueueStatus === 'REFERENCE' ? ' selected' : '') + '>Chỉ tham khảo</option>' +
              '</select>' +
            '</div>' +
            '<div style="margin-top:6px;font-weight:700;font-size:13px;">' + esc(active.VerdictHeadline || '') + '</div>' +
          '</div>';

        /* === SUB-TAB 1: BANG SO KE 5 TRUC + CANH BAO MIN + 10 ISSUES + LESSON CARD === */
        if (state.activeSubTab === 'benchmark') {
          var rf = {}; try { rf = JSON.parse(active.RedFlagsJson || '{}'); } catch (e) {}
          var axes = []; try { axes = JSON.parse(active.Benchmark5AxesJson || '[]'); } catch (e) {}
          var issues = []; try { issues = JSON.parse(active.IssuesJson || '[]'); } catch (e) {}
          var cfiles = []; try { cfiles = JSON.parse(active.CoreFilesJson || '[]'); } catch (e) {}
          var lesson = {}; try { lesson = JSON.parse(active.LessonCardJson || '{}'); } catch (e) {}

          function renderFlagCard(lbl, obj) {
            var o = obj || { level: 'GREEN', title: 'OK', detail: '' };
            var cls = o.level === 'RED' ? 'rf-red' : (o.level === 'AMBER' ? 'rf-amber' : 'rf-green');
            var icon = o.level === 'RED' ? '🔴' : (o.level === 'AMBER' ? '🟡' : '🟢');
            return '<div class="t3s-rf-card ' + cls + '">' +
              '<div style="font-size:10.5px;font-weight:800;text-transform:uppercase;opacity:0.8;">' + esc(lbl) + '</div>' +
              '<div style="font-weight:800;font-size:12.5px;margin:2px 0;">' + icon + ' ' + esc(o.title) + '</div>' +
              '<div style="font-size:11.5px;line-height:1.4;">' + esc(o.detail) + '</div>' +
            '</div>';
          }

          var rfHtml =
            '<div class="t3s-rf-grid">' +
              renderFlagCard('1. Phần cứng / Docker / GPU', rf.hw) +
              renderFlagCard('2. Chi phí API ẩn', rf.api) +
              renderFlagCard('3. Bảo trì & Độ sống', rf.maintenance) +
              renderFlagCard('4. Soi 10 Issues mới nhất', rf.issues) +
            '</div>';

          var axesRows = axes.map(function (ax) {
            var winStr = String(ax.winner || '');
            var isVamWin = /VAM THẮNG/i.test(winStr);
            return '<tr>' +
              '<td style="font-weight:800;background:#f8fafc;width:170px;">' + esc(ax.axis || '') + '</td>' +
              '<td style="font-size:12px;">' + esc(ax.vamNow || '') + '</td>' +
              '<td style="font-size:12px;">' + esc(ax.expertRepo || '') + '</td>' +
              '<td style="font-size:12px;font-weight:700;color:' + (isVamWin ? '#047857' : '#1d4ed8') + ';">' + esc(winStr) + '</td>' +
              '<td style="white-space:nowrap;"><span class="badge ' + (/REPLACE/i.test(ax.action) ? 'badge-red' : (/STEAL/i.test(ax.action) ? 'badge-green' : 'badge-blue')) + '">' + esc(ax.action || '') + '</span></td>' +
            '</tr>';
          }).join('');

          var filesChipsHtml = cfiles.length > 0
            ? '<div style="margin-bottom:10px;display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
                '<span class="muted" style="font-size:11.5px;font-weight:700;">📂 ' + cfiles.length + ' File lõi đã mổ:</span>' +
                cfiles.map(function (f) {
                  return '<a class="badge badge-blue" href="' + esc(f.rawUrl || active.RepoUrl) + '" target="_blank" rel="noopener" title="' + esc(f.reason || '') + '" style="text-decoration:none;">' + esc(f.path) + ' ↗</a>';
                }).join('') +
              '</div>'
            : '';

          var issuesListHtml = issues.length > 0
            ? '<details class="card" style="margin-bottom:12px;padding:10px 12px;"><summary style="cursor:pointer;font-weight:800;font-size:12.5px;color:#b45309;">⚠️ Xem chi tiết ' + issues.length + ' GitHub Issues mới nhất (Bấm để mở/đóng)</summary>' +
                '<div style="margin-top:8px;display:flex;flex-direction:column;gap:5px;">' +
                  issues.map(function (it) {
                    return '<div style="font-size:12px;padding:6px 8px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;">' +
                      '<span class="badge ' + (it.state === 'open' ? 'badge-amber' : 'badge-green') + '">' + esc(it.state) + '</span> ' +
                      '<a href="' + esc(it.url) + '" target="_blank" rel="noopener" style="font-weight:700;color:var(--primary);text-decoration:none;">#' + it.number + ' ' + esc(it.title) + ' ↗</a> ' +
                      '<span class="muted">(' + esc(it.updatedAt) + ' | 💬' + it.comments + ')</span>' +
                      (it.snippet ? ('<div class="muted" style="font-size:11px;margin-top:2px;">' + esc(it.snippet) + '</div>') : '') +
                    '</div>';
                  }).join('') +
                '</div></details>'
            : '';

          var lessonHtml =
            '<div class="card" style="border:1.5px solid #86efac;background:#f0fdf4;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
                '<strong style="font-size:14px;color:#065f46;">🧠 THẺ BÀI HỌC TƯ DUY (ARCHITECT LESSON CARD)</strong>' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                  '<button type="button" class="btn btn-green" id="btnT3sSaveLessonBrain" style="padding:5px 11px;font-size:11.5px;font-weight:800;">' + (active.LessonSavedToBrain ? '✓ Đã Lưu SuperBrain &amp; Drive 0I' : '🧠 Lưu Lesson → SuperBrain &amp; Drive') + '</button>' +
                  (active.LessonDriveUrl ? ('<a class="btn" href="' + esc(active.LessonDriveUrl) + '" target="_blank" rel="noopener" style="padding:5px 9px;font-size:11.5px;text-decoration:none;">📄 Mở .md Drive ↗</a>') : '') +
                  '<button type="button" class="btn btn-primary" id="btnT3sGotoSandbox" style="padding:5px 10px;font-size:11.5px;">🧪 Test A/B →</button>' +
                  '<button type="button" class="btn" id="btnT3sGotoSteal" style="padding:5px 10px;font-size:11.5px;">📦 Gói Thay Máu →</button>' +
                '</div>' +
              '</div>' +
              '<div class="t3s-lesson-grid">' +
                '<div class="t3s-lesson-tile"><strong>1. Bản chất vấn đề</strong><div>' + esc(lesson.problemNature || '') + '</div></div>' +
                '<div class="t3s-lesson-tile"><strong>2. Bí quyết chuyên gia (1 nguyên lý cốt lõi)</strong><div>' + esc(lesson.corePrinciple || '') + '</div></div>' +
                '<div class="t3s-lesson-tile"><strong>3. Đồ nghề mang về được</strong><div>' + esc(lesson.portableAssets || '') + '</div></div>' +
                '<div class="t3s-lesson-tile" style="border-left-color:#dc2626;"><strong>4. Điểm cảnh giác (KHÔNG bắt chước)</strong><div>' + esc(lesson.cautionTrap || '') + '</div></div>' +
              '</div>' +
            '</div>';

          container.innerHTML =
            headerBanner +
            rfHtml +
            filesChipsHtml +
            issuesListHtml +
            '<div class="card" style="margin-bottom:12px;">' +
              '<div class="section-label" style="color:var(--primary);margin-bottom:8px;">⚖️ BẢNG SO KÈ 5 TRỤC CHUYÊN SÂU: VAM HIỆN TẠI vs ' + esc(active.RepoKey.toUpperCase()) + '</div>' +
              '<div style="overflow-x:auto;"><table class="t3-compare-table" style="min-width:760px;">' +
                '<thead><tr><th>Trục so sánh</th><th>VAM Hiện Tại</th><th>Repo Chuyên Gia</th><th>Ai Thắng &amp; Vì Sao?</th><th>Chốt Hành Động</th></tr></thead>' +
                '<tbody>' + (axesRows || '<tr><td colspan="5" class="muted">Chưa có dữ liệu so kè.</td></tr>') + '</tbody>' +
              '</table></div>' +
            '</div>' +
            lessonHtml;

          var bSvLes = document.getElementById('btnT3sSaveLessonBrain');
          if (bSvLes) bSvLes.onclick = function () { saveLessonToSuperBrainAndDrive(active, this); };
          var bGoSb = document.getElementById('btnT3sGotoSandbox');
          if (bGoSb) bGoSb.onclick = function () { state.activeSubTab = 'sandbox'; render(); };
          var bGoSt = document.getElementById('btnT3sGotoSteal');
          if (bGoSt) bGoSt.onclick = function () { state.activeSubTab = 'steal'; render(); };
        }

        /* === SUB-TAB 2: LONG KINH TEST A/B PROMPT (SANDBOX) === */
        else if (state.activeSubTab === 'sandbox') {
          var presetOpts = VAM_CURRENT_PROMPT_PRESETS.map(function (pr, idx) {
            return '<option value="' + idx + '">' + esc(pr.label) + '</option>';
          }).join('');

          container.innerHTML =
            headerBanner +
            '<div class="card" style="margin-bottom:12px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">' +
                '<strong style="font-size:14px;color:#5b21b6;">🧪 LỒNG KÍNH TEST A/B PROMPT — SO TRỰC TIẾP TRƯỚC KHI THAY MÁU</strong>' +
                '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
                  '<select id="t3sVamPromptPresetSel" class="ws-select" style="max-width:260px;">' + presetOpts + '</select>' +
                  '<button type="button" class="btn" id="btnT3sLoadPresetA" style="padding:4px 9px;font-size:11.5px;">Nạp vào A</button>' +
                '</div>' +
              '</div>' +
              '<div class="t3s-ab-grid">' +
                '<div>' +
                  '<label class="field-label" style="color:var(--text-main);">🅰️ Prompt A — Prompt VAM Hiện Tại (có thể dán đè prompt thật của bạn):</label>' +
                  '<textarea id="t3sSandboxPromptA" class="text-area" rows="7" style="font-family:var(--font-mono);font-size:12px;">' + esc(VAM_CURRENT_PROMPT_PRESETS[0].prompt) + '</textarea>' +
                '</div>' +
                '<div>' +
                  '<label class="field-label" style="color:#047857;">🅱️ Prompt B — Prompt Chuyên Gia Vừa Steal Từ ' + esc(active.RepoKey) + ':</label>' +
                  '<textarea id="t3sSandboxPromptB" class="text-area" rows="7" style="font-family:var(--font-mono);font-size:12px;border-color:#34d399;">' + esc(active.StealPrompt || '') + '</textarea>' +
                '</div>' +
              '</div>' +
              '<div style="margin-top:10px;">' +
                '<label class="field-label">📝 Dữ liệu Test Khó Nhất (dán 1 đoạn sub YouTube dài, bài viết hoặc ca lâm sàng mẫu để chạy thử cả A &amp; B):</label>' +
                '<textarea id="t3sSandboxInputData" class="text-area" rows="4" placeholder="Dán dữ liệu thật vào đây rồi bấm Chạy Song Song A vs B..."></textarea>' +
              '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">' +
                '<button type="button" class="btn btn-primary" id="btnT3sRunABTest" style="background:#7c3aed;border-color:#7c3aed;font-weight:800;padding:8px 14px;">⚡ Chạy Song Song A vs B</button>' +
                '<button type="button" class="btn btn-green" id="btnT3sPromptDiff">🔍 So Kè Prompt Diff (A vs B)</button>' +
                '<button type="button" class="btn" id="btnT3sJudgeAB">🏆 AI Chấm Điểm Đầu Ra A vs B</button>' +
              '</div>' +
              '<div id="t3sSandboxJudgeBox" class="code-box" style="display:none;margin-top:10px;max-height:280px;"></div>' +
              '<div class="t3s-ab-grid" style="margin-top:12px;">' +
                '<div class="card" style="background:#f8fafc;">' +
                  '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><strong>Kết quả A (VAM Cũ)</strong><span id="t3sSandboxMetaA" class="muted"></span></div>' +
                  '<div id="t3sSandboxOutA" style="white-space:pre-wrap;font-size:12.5px;max-height:340px;overflow-y:auto;">' + esc(state.lastSandboxOutA || '(Chưa chạy test)') + '</div>' +
                '</div>' +
                '<div class="card" style="background:#f0fdf4;border-color:#86efac;">' +
                  '<div style="display:flex;justify-content:space-between;margin-bottom:6px;"><strong style="color:#065f46;">Kết quả B (Chuyên Gia)</strong><span id="t3sSandboxMetaB" class="muted"></span></div>' +
                  '<div id="t3sSandboxOutB" style="white-space:pre-wrap;font-size:12.5px;max-height:340px;overflow-y:auto;">' + esc(state.lastSandboxOutB || '(Chưa chạy test)') + '</div>' +
                '</div>' +
              '</div>' +
            '</div>';

          document.getElementById('btnT3sLoadPresetA').onclick = function () {
            var idx = Number(document.getElementById('t3sVamPromptPresetSel').value || 0);
            var p = VAM_CURRENT_PROMPT_PRESETS[idx];
            if (p) document.getElementById('t3sSandboxPromptA').value = p.prompt;
          };
          document.getElementById('btnT3sRunABTest').onclick = runSandboxABTest;
          document.getElementById('btnT3sPromptDiff').onclick = function () { runPromptDiffOrJudge('diff'); };
          document.getElementById('btnT3sJudgeAB').onclick = function () { runPromptDiffOrJudge('judge'); };
        }

        /* === SUB-TAB 3: GOI THAY MAU (STEAL PACKAGE) + KHOA AN TOAN 3 LOP === */
        else if (state.activeSubTab === 'steal') {
          var allSafe = Boolean(state.safetyChecks.sheetSnap && state.safetyChecks.gasVer && state.safetyChecks.gitTag);
          container.innerHTML =
            headerBanner +
            '<div class="card" style="margin-bottom:12px;">' +
              '<div class="section-label">1. Tư Duy &amp; Lưu Đồ Chuyên Gia (Logic Flow &amp; Edge-Case Fallback)</div>' +
              '<div class="subtab-pane" style="margin-bottom:12px;">' + esc(active.StealLogicFlow || '') + '</div>' +

              '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                '<div class="section-label" style="margin:0;">2. Kho Báu Prompt (Đã Tối Ưu Cho Gemini)</div>' +
                '<button type="button" class="btn" id="btnT3sCopyPromptOnly" style="padding:3px 9px;font-size:11px;">Copy Prompt</button>' +
              '</div>' +
              '<div class="code-box" style="max-height:220px;margin-bottom:12px;">' + esc(active.StealPrompt || '') + '</div>' +

              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<div class="section-label" style="margin:0;">3. Bản Dịch Ngược Sang Hạ Tầng VAM (HTML/JS + GAS + Sheets 0đ)</div>' +
                '<button type="button" class="btn btn-primary" id="btnT3sSimplifyStack" style="padding:4px 10px;font-size:11.5px;">⚡ Dịch Ngược Tối Giản (Simplify to VAM Stack)</button>' +
              '</div>' +
              '<div id="t3sVamTranslationBox" class="subtab-pane" style="margin-bottom:12px;background:#eff6ff;border-color:#bfdbfe;">' + esc(active.VamStackTranslation || '') + '</div>' +

              '<div class="section-label">4. Đặc Tả Chuyển Giao Đi Code (Implementation Spec)</div>' +
              '<div class="code-box" style="max-height:240px;margin-bottom:12px;">' + esc(active.ImplementationSpec || '') + '</div>' +
            '</div>' +

            /* KHOA AN TOAN 3 LOP TRUOC KHI DI CODE & DEPLOY */
            '<div class="card" style="border:2px solid ' + (allSafe ? '#059669' : '#f59e0b') + ';background:' + (allSafe ? '#f0fdf4' : '#fffbeb') + ';">' +
              '<h3 class="card-title" style="margin-bottom:6px;color:' + (allSafe ? '#065f46' : '#92400e') + ';">🛡️ KHÓA AN TOÀN 3 LỚP (PRE-FLIGHT ROLLBACK LOCK — BẮT BUỘC TRƯỚC KHI CODE)</h3>' +
              '<p class="muted" style="margin:0 0 8px 0;">Tích đủ 3 chốt chặn sao lưu để đảm bảo deploy lỗi có thể quay về bản cũ trong 10 giây — nút Copy &amp; Xuất sang Antigravity sẽ tự mở khóa!</p>' +
              '<div style="display:flex;flex-direction:column;gap:7px;font-size:12.5px;margin-bottom:12px;">' +
                '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                  '<label style="cursor:pointer;font-weight:700;"><input type="checkbox" id="chkT3sSafe1"' + (state.safetyChecks.sheetSnap ? ' checked' : '') + '> 1. Đã sao lưu nguyên file Google Sheet gốc lên Drive (VERSION_VAULT/SHEET_SNAPSHOTS)</label>' +
                  '<button type="button" class="btn btn-primary" id="btnT3sQuickSnapSheet" style="padding:3px 9px;font-size:11px;">📸 Chụp Backup Sheet Ngay</button>' +
                '</div>' +
                '<label style="cursor:pointer;font-weight:700;"><input type="checkbox" id="chkT3sSafe2"' + (state.safetyChecks.gasVer ? ' checked' : '') + '> 2. Đã nhớ giữ nguyên bản Deploy GAS cũ (luôn chọn New Version khi deploy GAS)</label>' +
                '<label style="cursor:pointer;font-weight:700;"><input type="checkbox" id="chkT3sSafe3"' + (state.safetyChecks.gitTag ? ' checked' : '') + '> 3. Đã giữ bản ZIP / Git Commit ổn định trước khi sửa code (Vercel có Instant Rollback)</label>' +
              '</div>' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="btn btn-green" id="btnT3sCopySpecLocked"' + (allSafe ? '' : ' disabled') + ' style="padding:8px 14px;font-weight:800;">📋 Copy Gói Thay Máu Đi Code (Gemini Pro / IDE)</button>' +
                '<button type="button" class="btn btn-primary" id="btnT3sDownloadTaskSpec"' + (allSafe ? '' : ' disabled') + ' style="background:#7c3aed;border-color:#7c3aed;padding:8px 14px;font-weight:800;">📥 Tải TASK_SPEC_UPGRADE.md</button>' +
                '<button type="button" class="btn btn-primary" id="btnT3sPumpAntigravity"' + (allSafe ? '' : ' disabled') + ' style="padding:8px 13px;font-weight:800;">🚀 Bơm Sang Tab 9 (Antigravity Kit)</button>' +
                '<button type="button" class="btn" id="btnT3sSaveLessonSteal">🧠 Lưu Lesson → SuperBrain</button>' +
                '<button type="button" class="btn" id="btnT3sMarkApplied">✓ Đánh Dấu Đã Áp Dụng Vào VAM</button>' +
              '</div>' +
            '</div>';

          document.getElementById('btnT3sCopyPromptOnly').onclick = function () {
            MOD_01_CORE_UTILS.copyPlainText(active.StealPrompt || '', 'Đã Copy Kho báu Prompt của ' + active.RepoKey + '!');
          };
          document.getElementById('btnT3sSimplifyStack').onclick = function () { runSimplifyToVamStack(active); };

          var bSnap = document.getElementById('btnT3sQuickSnapSheet');
          if (bSnap) {
            bSnap.onclick = function () {
              var b = this; b.disabled = true; b.textContent = 'Đang sao lưu Sheet...';
              MOD_02_STORAGE_ADAPTER.callGasBackend({
                action: 'backupFullSheetSnapshot',
                buildId: MOD_00_CONFIG.BUILD_ID,
                note: 'Before_Upgrade_' + active.RepoKey.replace(/[^a-z0-9]/gi, '_')
              }).then(function (r) {
                b.disabled = false; b.textContent = '📸 Chụp Backup Sheet Ngay';
                if (r && r.ok) {
                  state.safetyChecks.sheetSnap = true;
                  MOD_01_CORE_UTILS.AppToast.show('✓ Đã sao lưu Sheet gốc: ' + r.fileName + ' (Tổng ' + r.totalSnapshots + ' bản trên Drive)!', 'ok');
                  render();
                } else {
                  MOD_01_CORE_UTILS.AppToast.show((r && r.error) || 'Chưa backup được Sheet — kiểm tra kết nối GAS.', 'warn');
                }
              }).catch(function (e) {
                b.disabled = false; b.textContent = '📸 Chụp Backup Sheet Ngay';
                MOD_01_CORE_UTILS.AppToast.show('Lỗi Backup Sheet: ' + e.message, 'err');
              });
            };
          }

          document.getElementById('chkT3sSafe1').onchange = function () { state.safetyChecks.sheetSnap = this.checked; render(); };
          document.getElementById('chkT3sSafe2').onchange = function () { state.safetyChecks.gasVer = this.checked; render(); };
          document.getElementById('chkT3sSafe3').onchange = function () { state.safetyChecks.gitTag = this.checked; render(); };

          document.getElementById('btnT3sCopySpecLocked').onclick = function () {
            MOD_01_CORE_UTILS.copyPlainText(buildUpgradeTaskSpecFile(active), 'Đã Copy trọn bộ Gói Thay Máu (TASK_SPEC_UPGRADE)! Dán thẳng vào Gemini Pro hoặc Antigravity.');
          };
          document.getElementById('btnT3sDownloadTaskSpec').onclick = function () {
            var md = buildUpgradeTaskSpecFile(active);
            var blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'TASK_SPEC_UPGRADE_' + active.RepoKey.replace(/[^a-z0-9]/gi, '_') + '.md';
            document.body.appendChild(a); a.click(); document.body.removeChild(a);
            URL.revokeObjectURL(url);
            MOD_01_CORE_UTILS.AppToast.show('Đã tải file TASK_SPEC_UPGRADE.md cho Google Antigravity!', 'ok');
          };
          document.getElementById('btnT3sPumpAntigravity').onclick = function () {
            if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.receiveUpgradeSpecForAntigravity) {
              MOD_16_SUPER_BRAIN.receiveUpgradeSpecForAntigravity(active, buildUpgradeTaskSpecFile(active));
            }
          };
          document.getElementById('btnT3sSaveLessonSteal').onclick = function () {
            saveLessonToSuperBrainAndDrive(active, this);
          };
          document.getElementById('btnT3sMarkApplied').onclick = function () {
            active.QueueStatus = 'APPLIED_VAM';
            active.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
            MOD_02_STORAGE_ADAPTER.put('steal_blueprints', active).then(function () {
              MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'saveStealBlueprint', blueprint: active }).catch(function () {});
              MOD_01_CORE_UTILS.AppToast.show('🎉 Đã đánh dấu "' + active.RepoKey + '" là ĐÃ THAY MÁU VÀO VAM!', 'ok');
              reload();
            });
          };
        }

        // Bind queue status dropdown in header banner
        var qSel = document.getElementById('t3sQueueStatusSel');
        if (qSel && active) {
          qSel.onchange = function () {
            active.QueueStatus = this.value;
            active.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
            MOD_02_STORAGE_ADAPTER.put('steal_blueprints', active).then(function () {
              MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'saveStealBlueprint', blueprint: active }).catch(function () {});
              reload();
            });
          };
        }
      }

      function bindControls() {
        var bRun = document.getElementById('btnT3sRunSurgery');
        if (bRun) bRun.onclick = runFullTwoBeatSurgery;
        var bPull = document.getElementById('btnT3sPullBlueprints');
        if (bPull) bPull.onclick = function () { pullBlueprintsFromSheets(false); };

        var subBtns = document.querySelectorAll('#t3sSubTabBar [data-t3s-sub]');
        for (var i = 0; i < subBtns.length; i++) {
          subBtns[i].onclick = function () {
            state.activeSubTab = this.getAttribute('data-t3s-sub');
            render();
          };
        }
      }

      return {
        init: function () { bindControls(); return reload(); },
        reload: reload,
        openRepoForSurgery: openRepoForSurgery,
        pullBlueprintsFromSheets: pullBlueprintsFromSheets,
        computeHeuristicRedFlags: computeHeuristicRedFlags,
        filterMeaningfulTreePaths: filterMeaningfulTreePaths,
        heuristicPickCorePaths: heuristicPickCorePaths,
        buildUpgradeTaskSpecFile: buildUpgradeTaskSpecFile,
        buildExpertLessonMarkdown: buildExpertLessonMarkdown,
        saveLessonToSuperBrainAndDrive: saveLessonToSuperBrainAndDrive,
        mapModuleToPillarCode: mapModuleToPillarCode
      };
    })();
    /* === MODULE MOD_18_SURGERY_LAB END === */
