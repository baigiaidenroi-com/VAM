/* =========================================================================
     * === MODULE MOD_16_SUPER_BRAIN START ===
     * TAB 9: SUPER BRAIN FOUNDATION (V4.0.0 PHASE 1)
     * - Hop nhat toan bo 6 nguon tri thuc (FB, Reddit, Video, GitHub Repo, AI App, Sach/PDF)
     * - Ma nguon dinh danh bam xem goc 1-Click ([FB-xxxx], [RD-xxxx], [VD-xxxx], [GH-xxxx], [AP-xxxx], [BK-xxxx])
     * - Chung cat tu dong 0d + Hang doi Chung cat sau Gemini AI (5 nguon/me, 0 lag RAM)
     * - Cascading Purge khi Xoa Sach + Tong Ve Sinh Bo Nao + Backup/Restore JSON
     * ========================================================================= */
    var MOD_16_SUPER_BRAIN = (function () {
      var PILLARS = [
        { code: 'P1_IDEA',     label: '1. Ý Tưởng & Phạm Vi' },
        { code: 'P2_ARCH_DB',  label: '2. Kiến Trúc & Database' },
        { code: 'P3_UX_UI',    label: '3. UX/UI PC & Mobile' },
        { code: 'P4_MODULES',  label: '4. Chia File & Module' },
        { code: 'P5_PROMPT',   label: '5. Prompt & Điều Phối AI' },
        { code: 'P6_QA_SEC',   label: '6. Test, Bảo Mật & Gỡ Lỗi' },
        { code: 'P7_DEPLOY',   label: '7. Deploy, RAM & Scale-Up' }
      ];

      var ATOM_TYPE_META = {
        RULE:        { label: 'Quy Tắc', cls: 'badge-blue' },
        TOOL:        { label: 'Công Cụ', cls: 'badge-green' },
        ANTIPATTERN: { label: '⚠ Cấm Kỵ', cls: 'badge-red' },
        PROMPT:      { label: 'Prompt / Skill', cls: 'badge' }
      };

      var state = {
        allAtoms: [],
        sourceCatalog: [],
        sourceMapByCode: {},
        sourceMapByRef: {},
        activePillar: 'ALL',
        activeType: 'ALL',
        activeSrcKind: 'ALL',
        searchQuery: '',
        page: 1,
        isDistilling: false,
        stopDistill: false,
        autoSyncTimer: null,
        activeMode: 'atoms', // 'atoms' | 'sop' | 'prompt'
        sopVersions: [],
        selectedSopIdx: 0,
        onlyRedDiff: false,
        isBuildingSop: false,
        activeAiMode: 'RAG',
        lastAiAnswerText: '',
        bridgeSources: []
      };

      function shortHash4(str) {
        var s = String(str || '');
        var h = 2166136261;
        for (var i = 0; i < s.length; i++) {
          h ^= s.charCodeAt(i);
          h = (h * 16777619) >>> 0;
        }
        return ('0000' + (h % 9999)).slice(-4);
      }

      function detectPillarFromText(text) {
        var low = String(text || '').toLowerCase();
        if (/\b(deploy|vercel|cloudflare|github pages|pwa|ram|cache|scale|neon|postgres|pgvector|tối ưu tốc độ|tràn ram|hosting)\b/.test(low)) return 'P7_DEPLOY';
        if (/\b(test|bug|lỗi|security|bảo mật|api key|secret|hardcode|cors|debug|injection|red team|aigoat|audit|validate|sandbox)\b/.test(low)) return 'P6_QA_SEC';
        if (/\b(prompt|claude\.md|cursorrules|skill|agent|mcp|harness|router|context|workflow|codex|cursor|gemini|multi-agent)\b/.test(low)) return 'P5_PROMPT';
        if (/\b(module|tách file|monorepo|tách repo|folder|thư mục|component|refactor|clean code|frontend|backend|infra)\b/.test(low)) return 'P4_MODULES';
        if (/\b(ux|ui|giao diện|responsive|mobile|sidebar|landing page|css|tailwind|scroll|thiết kế|layout|màu|nút)\b/.test(low)) return 'P3_UX_UI';
        if (/\b(database|db|sql|sheets|indexeddb|redis|fyrodb|supabase|schema|api|architecture|kiến trúc|backend|lưu trữ|sync)\b/.test(low)) return 'P2_ARCH_DB';
        return 'P1_IDEA';
      }

      function detectAtomTypeFromText(text) {
        var low = String(text || '').toLowerCase();
        if (/\b(đừng|cấm|tránh|lỗi|sai lầm|chết|chậm|thoát hết|tấn công|lỗ hổng|anti-pattern|pitfall|đè nhau|rải rác|never)\b/.test(low)) return 'ANTIPATTERN';
        if (/\b(prompt|claude\.md|cursorrules|skill|rules|system instruction|template)\b/.test(low)) return 'PROMPT';
        if (/github\.com|\b(repo|tool|framework|library|thư viện|công cụ|app|plugin|extension|mcp server)\b/.test(low)) return 'TOOL';
        return 'RULE';
      }

      function buildUniversalSourceCatalog() {
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false),
          MOD_02_STORAGE_ADAPTER.getAll('quarantine_items', false),
          MOD_02_STORAGE_ADAPTER.getAll('repo_profiles', false),
          MOD_02_STORAGE_ADAPTER.getAll('ai_app_vault', false),
          MOD_02_STORAGE_ADAPTER.getAll('video_vault', false)
        ]).then(function (res) {
          var catalog = [];
          var byCode = {};
          var byRef = {};

          function pushSrc(obj) {
            if (!obj || !obj.refId || byRef[obj.refId]) return;
            var code = obj.prefix + '-' + shortHash4(obj.refId);
            while (byCode[code]) code = obj.prefix + '-' + shortHash4(obj.refId + code);
            obj.sourceCode = code;
            byCode[code] = obj;
            byRef[obj.refId] = obj;
            catalog.push(obj);
          }

          (res[0] || []).forEach(function (c) {
            var st = String(c.SourceType || '').toUpperCase();
            var isRd = st.indexOf('REDDIT') !== -1 || String(c.SourceTitle || '').toLowerCase().indexOf('reddit') !== -1;
            var isFb = st.indexOf('SOCIAL') !== -1 || st.indexOf('FACEBOOK') !== -1 || st.indexOf('THREADS') !== -1;
            var isVid = st.indexOf('VIDEO') !== -1;
            var prefix = isRd ? 'RD' : (isFb ? 'FB' : (isVid ? 'VD' : 'BK'));
            var kind = isRd ? 'REDDIT' : (isFb ? 'FACEBOOK' : (isVid ? 'VIDEO' : 'BOOK'));
            var body = String(c.RawSourcePreview || c.CoreSummary3Bullets || '').trim();
            if (body.length < 25) return;
            pushSrc({
              prefix: prefix,
              sourceKind: kind,
              store: 'knowledge_cards',
              refId: c.CardUUID,
              title: String(c.ConceptTitle || 'Tri thức').substring(0, 120),
              sourceName: String(c.SourceTitle || kind),
              url: String(c.SourceUrl || ''),
              archiveUrl: String(c.ArchiveUrl || ''),
              imageDriveUrlsJson: c.ImageDriveUrlsJson || '',
              publishedAt: String(c.PostPublishedAt || c.CapturedAt || c.CreatedAt || ''),
              rawText: body
            });
          });

          (res[1] || []).forEach(function (q) {
            if (String(q.ReviewStatus || 'PENDING').toUpperCase() !== 'PENDING') return;
            if (String(q.QuarantineBin || '') === 'PURE_SPAM' || String(q.QuarantineBin || '') === 'BIN_B_JUNK') return;
            var body = String(q.PostPreview || '').trim();
            if (body.length < 35) return;
            var isRd = String(q.Platform || '').toUpperCase() === 'REDDIT';
            pushSrc({
              prefix: isRd ? 'RD' : 'FB',
              sourceKind: isRd ? 'REDDIT' : 'FACEBOOK',
              store: 'quarantine_items',
              refId: q.ItemUUID,
              title: body.split(/\r?\n/)[0].substring(0, 110),
              sourceName: String(q.SourceName || (isRd ? 'Reddit' : 'Facebook')),
              url: String(q.PostUrl || ''),
              archiveUrl: String(q.ArchiveUrl || ''),
              imageDriveUrlsJson: q.ImageDriveUrlsJson || '',
              publishedAt: String(q.PostPublishedAt || q.CapturedAt || ''),
              rawText: body
            });
          });

          (res[2] || []).forEach(function (r) {
            var body = [r.CanDoSummary, r.CannotDoSummary, r.AiInstallPrompt, r.ReadmeExcerpt].filter(Boolean).join('\n').trim();
            if (!r.RepoFullName) return;
            pushSrc({
              prefix: 'GH',
              sourceKind: 'GITHUB',
              store: 'repo_profiles',
              refId: r.RepoUUID,
              title: 'Repo: ' + r.RepoFullName + ' (' + (r.Language || 'Code') + ')',
              sourceName: 'GitHub (' + Number(r.Stars || 0).toLocaleString() + '★)',
              url: String(r.RepoUrl || ''),
              archiveUrl: '',
              imageDriveUrlsJson: '',
              publishedAt: String(r.LastCommitDate || r.UpdatedAt || ''),
              rawText: body || r.RepoFullName
            });
          });

          (res[3] || []).forEach(function (a) {
            var body = [a.PainPoint1Line, a.FeatureInventory, a.UserExperienceAudit, a.AllVisibleAspects].filter(Boolean).join('\n').trim();
            if (!a.AppName) return;
            pushSrc({
              prefix: 'AP',
              sourceKind: 'AI_APP',
              store: 'ai_app_vault',
              refId: a.AppUUID,
              title: 'AI App: ' + a.AppName,
              sourceName: String(a.CategoryGroup || 'AI App'),
              url: String(a.AppUrl || ''),
              archiveUrl: '',
              imageDriveUrlsJson: '',
              publishedAt: String(a.UpdatedAt || a.CreatedAt || ''),
              rawText: body || a.AppName
            });
          });

          (res[4] || []).forEach(function (v) {
            var body = [v.Title, v.TechStackTags, v.DescriptionPreview, v.UserNote].filter(Boolean).join('\n').trim();
            if (!v.Title) return;
            pushSrc({
              prefix: 'VD',
              sourceKind: 'VIDEO',
              store: 'video_vault',
              refId: v.VideoUUID,
              title: String(v.Title).substring(0, 120),
              sourceName: String(v.ChannelName || v.Platform || 'Video'),
              url: String(v.VideoUrl || ''),
              archiveUrl: String(v.DriveArchiveUrl || ''),
              imageDriveUrlsJson: '',
              publishedAt: String(v.PublishedAt || v.UpdatedAt || ''),
              rawText: body
            });
          });

          state.sourceCatalog = catalog;
          state.sourceMapByCode = byCode;
          state.sourceMapByRef = byRef;
          return catalog;
        });
      }

      function buildLocalAtomsForSource(srcObj) {
        var now = MOD_01_CORE_UTILS.nowIso();
        var cleanBody = String(srcObj.rawText || '')
          .replace(/=== BÌNH LUẬN GIÁ TRỊ[\s\S]*$/i, '')
          .replace(/=== ALL LINKS[\s\S]*$/i, '')
          .replace(/\r\n/g, '\n')
          .trim();
        var lines = cleanBody.split('\n').map(function (l) { return l.trim(); }).filter(function (l) { return l.length >= 26 && !/^#/.test(l); });

        var bullets = [];
        var seen = {};
        for (var i = 0; i < lines.length && bullets.length < 3; i++) {
          var ln = lines[i].substring(0, 260);
          var k = ln.toLowerCase().substring(0, 50);
          if (!seen[k]) { seen[k] = true; bullets.push(ln); }
        }
        if (bullets.length === 0) bullets.push(srcObj.title);

        var takeaway = bullets.join('\n• ');
        var pillar = detectPillarFromText(srcObj.title + ' ' + takeaway);
        var aType = detectAtomTypeFromText(srcObj.title + ' ' + takeaway);
        var urls = MOD_01_CORE_UTILS.LinkHighlighter.extractAllUrls(srcObj.rawText || '');
        var tags = [srcObj.sourceKind];
        if (urls.some(function (u) { return /github\.com/i.test(u); })) tags.push('GitHub');
        if (/\bmcp\b/i.test(cleanBody)) tags.push('MCP');
        if (/vibe\s*cod/i.test(cleanBody)) tags.push('VibeCode');
        if (/agent/i.test(cleanBody)) tags.push('AI Agent');

        return [{
          AtomUUID: 'atom_' + srcObj.sourceCode + '_01',
          WorkspaceId: MOD_00_CONFIG.DEFAULT_WORKSPACE_ID,
          SourceCode: srcObj.sourceCode,
          SourceStore: srcObj.store,
          SourceRefId: srcObj.refId,
          SourceType: srcObj.sourceKind,
          SourceTitle: srcObj.sourceName,
          SourceUrl: srcObj.url,
          PillarCode: pillar,
          AtomType: aType,
          AtomTitle: String(srcObj.title || 'Tri thức').substring(0, 115),
          AtomTakeaway: takeaway.substring(0, 650),
          Tags: tags.join(', '),
          BattleTested: false,
          ConsensusCount: 1,
          PublishedAt: String(srcObj.publishedAt || now).slice(0, 10),
          DistilledBy: 'AUTO_0D',
          IsDeleted: false,
          UpdatedAt: now
        }];
      }

      function syncNewSourcesIntoBrainLocal(silent) {
        return buildUniversalSourceCatalog().then(function (catalog) {
          return MOD_02_STORAGE_ADAPTER.getAll('super_brain_atoms', false).then(function (existingAtoms) {
            var hasRef = {};
            (existingAtoms || []).forEach(function (a) { if (a && a.SourceRefId) hasRef[a.SourceRefId] = true; });
            var newAtoms = [];
            catalog.forEach(function (src) {
              if (!hasRef[src.refId]) {
                newAtoms = newAtoms.concat(buildLocalAtomsForSource(src));
              }
            });
            var job = newAtoms.length > 0 ? MOD_02_STORAGE_ADAPTER.bulkPut('super_brain_atoms', newAtoms) : Promise.resolve();
            return job.then(function () {
              if (!silent && newAtoms.length > 0) {
                MOD_01_CORE_UTILS.AppToast.show('Super Brain đã tự nạp +' + newAtoms.length + ' Hạt Tri Thức mới từ toàn hệ thống (0đ)!', 'ok');
              } else if (!silent) {
                MOD_01_CORE_UTILS.AppToast.show('Super Brain đã đồng bộ đủ ' + catalog.length + ' nguồn hiện có!', 'info');
              }
              return reload();
            });
          });
        });
      }

      function runAiDeepDistillBatch() {
        if (state.isDistilling) {
          state.stopDistill = true;
          return;
        }
        var btn = document.getElementById('btnTab9AiDistill');
        var stEl = document.getElementById('tab9BrainStatus');

        var aiDoneRef = {};
        state.allAtoms.forEach(function (a) { if (a.DistilledBy === 'GEMINI_AI') aiDoneRef[a.SourceRefId] = true; });
        var queue = state.sourceCatalog.filter(function (s) { return !aiDoneRef[s.refId] && String(s.rawText || '').length >= 80; }).slice(0, 5);

        if (queue.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Toàn bộ các nguồn hiện có đều đã được AI chưng cất sâu rồi!', 'ok');
        }

        state.isDistilling = true;
        state.stopDistill = false;
        if (btn) btn.textContent = '⏹ Dừng Chưng Cất AI';

        var idx = 0, addedTotal = 0;
        function nextItem() {
          if (state.stopDistill || idx >= queue.length) {
            state.isDistilling = false;
            state.stopDistill = false;
            if (btn) btn.textContent = 'Chưng Cất Sâu AI (5 nguồn)';
            if (stEl) stEl.textContent = 'Hoàn tất chưng cất AI: tạo mới ' + addedTotal + ' Hạt Tri Thức tinh gọn có gắn mã nguồn!';
            MOD_01_CORE_UTILS.AppToast.show('Đã chưng cất sâu AI xong ' + idx + ' nguồn (+' + addedTotal + ' Hạt Tri Thức)!', 'ok');
            reload();
            return;
          }
          var src = queue[idx];
          idx++;
          if (stEl) stEl.textContent = 'AI đang chưng cất nguồn ' + idx + '/' + queue.length + ': [' + src.sourceCode + '] ' + src.title.substring(0, 50) + '...';

          var prompt = [
            'Bạn là Kiến trúc sư Chưng Cất Tri Thức cho Super Brain Vibe Code (tiếng Việt thuần sạch, không bịa ngoài tài liệu).',
            'Từ tài liệu gốc [' + src.sourceCode + '] dưới đây, hãy rút ra 2 đến 4 Hạt Tri Thức nguyên tử ngắn gọn, thực chiến nhất.',
            'CHỈ TRẢ VỀ JSON MẢNG: [{"pillar":"P1_IDEA|P2_ARCH_DB|P3_UX_UI|P4_MODULES|P5_PROMPT|P6_QA_SEC|P7_DEPLOY","type":"RULE|TOOL|ANTIPATTERN|PROMPT","title":"Tiêu đề gọn <=80 ký tự","takeaway":"1-2 câu cốt lõi làm được ngay","tags":"tag1, tag2"}]',
            '\nTIÊU ĐỀ: ' + src.title + '\nNỘI DUNG:\n' + String(src.rawText || '').substring(0, 3200)
          ].join('\n');

          MOD_03_AI_ADAPTER.callAI({ tier: 'FAST', jsonMode: true, maxTokens: 1200, prompt: prompt }).then(function (r) {
            var parsed = MOD_03_AI_ADAPTER.parseAiJsonSafe(r.text);
            var arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.atoms) ? parsed.atoms : []);
            if (arr.length === 0) return;

            var now = MOD_01_CORE_UTILS.nowIso();
            var oldAutoId = 'atom_' + src.sourceCode + '_01';
            var newRecs = arr.slice(0, 5).map(function (it, k) {
              var pCode = PILLARS.some(function (p) { return p.code === it.pillar; }) ? it.pillar : detectPillarFromText(it.title + ' ' + it.takeaway);
              var aType = ATOM_TYPE_META[it.type] ? it.type : detectAtomTypeFromText(it.title + ' ' + it.takeaway);
              return {
                AtomUUID: 'atom_' + src.sourceCode + '_ai_' + (k + 1),
                WorkspaceId: MOD_00_CONFIG.DEFAULT_WORKSPACE_ID,
                SourceCode: src.sourceCode,
                SourceStore: src.store,
                SourceRefId: src.refId,
                SourceType: src.sourceKind,
                SourceTitle: src.sourceName,
                SourceUrl: src.url,
                PillarCode: pCode,
                AtomType: aType,
                AtomTitle: String(it.title || src.title).substring(0, 115),
                AtomTakeaway: String(it.takeaway || '').substring(0, 500),
                Tags: String(it.tags || src.sourceKind),
                BattleTested: false,
                ConsensusCount: 1,
                PublishedAt: String(src.publishedAt || now).slice(0, 10),
                DistilledBy: 'GEMINI_AI',
                IsDeleted: false,
                UpdatedAt: now
              };
            });
            addedTotal += newRecs.length;
            return MOD_02_STORAGE_ADAPTER.hardDelete('super_brain_atoms', oldAutoId)
              .then(function () { return MOD_02_STORAGE_ADAPTER.bulkPut('super_brain_atoms', newRecs); });
          }).then(function () {
            setTimeout(nextItem, 350);
          }).catch(function (err) {
            if (stEl) stEl.textContent = 'Bỏ qua [' + src.sourceCode + '] do lỗi AI: ' + err.message;
            setTimeout(nextItem, 450);
          });
        }
        nextItem();
      }

      function purgeAtomsBySourceRef(refIds, sourceUrl) {
        var refSet = {};
        (refIds || []).forEach(function (x) { if (x) refSet[String(x)] = true; });
        var urlLow = String(sourceUrl || '').toLowerCase().replace(/\/+$/, '');
        return MOD_02_STORAGE_ADAPTER.getAll('super_brain_atoms', true).then(function (rows) {
          var delIds = (rows || []).filter(function (a) {
            var u = String(a.SourceUrl || '').toLowerCase().replace(/\/+$/, '');
            return (a.SourceRefId && refSet[a.SourceRefId]) || (urlLow && u && u === urlLow);
          }).map(function (a) { return a.AtomUUID; });
          if (delIds.length === 0) return 0;
          return MOD_02_STORAGE_ADAPTER.hardDeleteMany('super_brain_atoms', delIds).then(function () {
            reload();
            return delIds.length;
          });
        });
      }

      function runBrainIntegritySweep() {
        return buildUniversalSourceCatalog().then(function () {
          return MOD_02_STORAGE_ADAPTER.getAll('super_brain_atoms', false).then(function (rows) {
            var orphans = [];
            var seenFp = {};
            (rows || []).forEach(function (a) {
              if (a.SourceRefId && !state.sourceMapByRef[a.SourceRefId]) {
                orphans.push(a.AtomUUID);
                return;
              }
              var fp = String(a.AtomTitle || '').toLowerCase().replace(/[^a-z0-9]/g, '').substring(0, 45);
              if (fp && seenFp[fp]) orphans.push(a.AtomUUID);
              else if (fp) seenFp[fp] = true;
            });
            var job = orphans.length > 0 ? MOD_02_STORAGE_ADAPTER.hardDeleteMany('super_brain_atoms', orphans) : Promise.resolve(0);
            return job.then(function () {
              MOD_01_CORE_UTILS.AppToast.show('Tổng vệ sinh Super Brain xong! Đã dọn ' + orphans.length + ' hạt mồ côi/trùng lặp.', 'ok');
              return reload();
            });
          });
        });
      }

      function openSourceCitationModal(sourceCode, fallbackAtom) {
        var src = state.sourceMapByCode[sourceCode] || (fallbackAtom && state.sourceMapByRef[fallbackAtom.SourceRefId]);
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        if (!src) {
          return MOD_01_CORE_UTILS.AppModal.open({
            title: 'Nguồn [' + sourceCode + ']',
            bodyHtml: '<p class="muted">Nguồn gốc của mã <strong>' + esc(sourceCode) + '</strong> có thể đã bị Xóa Sạch hoặc chưa đồng bộ về máy này.</p>' +
              (fallbackAtom && fallbackAtom.SourceUrl ? ('<p><a href="' + esc(fallbackAtom.SourceUrl) + '" target="_blank" rel="noopener">Mở link gốc ↗</a></p>') : ''),
            buttons: [{ label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
          });
        }

        var imgsHtml = '';
        if (src.imageDriveUrlsJson) {
          try {
            var imgs = JSON.parse(src.imageDriveUrlsJson) || [];
            if (imgs.length > 0) {
              imgsHtml = '<div class="t2-img-strip">' + imgs.map(function (im) {
                return '<a href="' + esc(im.driveUrl || im.thumbUrl) + '" target="_blank" rel="noopener"><img class="t2-img-thumb" src="' + esc(im.thumbUrl || im.driveUrl) + '"></a>';
              }).join('') + '</div>';
            }
          } catch (e) {}
        }

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Truy Nguồn Gốc [' + src.sourceCode + '] — ' + src.sourceName,
          bodyHtml:
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;font-size:12px;">' +
              '<span class="t9-cite-chip">[' + esc(src.sourceCode) + ']</span>' +
              '<span class="badge badge-blue">' + esc(src.sourceKind) + '</span>' +
              (src.publishedAt ? ('<span class="badge">Ngày: ' + esc(String(src.publishedAt).slice(0, 10)) + '</span>') : '') +
            '</div>' +
            '<h4 style="margin:0 0 8px 0;">' + esc(src.title) + '</h4>' +
            imgsHtml +
            '<div class="quar-preview" style="max-height:310px;">' + MOD_01_CORE_UTILS.LinkHighlighter.renderInlineHighlightedHtml(src.rawText || '') + '</div>',
          buttons: [
            src.url ? { label: 'Mở Link Gốc ↗', cls: 'btn btn-primary', onClick: function () { window.open(src.url, '_blank', 'noopener'); } } : null,
            src.archiveUrl ? { label: 'Mở Bản Lưu Drive ↗', cls: 'btn btn-green', onClick: function () { window.open(src.archiveUrl, '_blank', 'noopener'); } } : null,
            { label: 'Đóng', cls: 'btn', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }
          ].filter(Boolean)
        });
      }

      function exportBrainBackupJson() {
        var payload = {
          exportedAt: MOD_01_CORE_UTILS.nowIso(),
          buildId: MOD_00_CONFIG.BUILD_ID,
          atomCount: state.allAtoms.length,
          atoms: state.allAtoms
        };
        var jsonStr = JSON.stringify(payload, null, 2);
        var blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = 'VAM_SUPER_BRAIN_BACKUP_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.json';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
        MOD_01_CORE_UTILS.AppToast.show('Đã tải bản sao lưu Super Brain (' + state.allAtoms.length + ' Hạt Tri Thức)!', 'ok');
        MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'saveBrainSopSnapshot', fileName: 'super_brain_atoms_latest.json', content: jsonStr }).catch(function () {});
      }

      /* === 7B. PHASE 2 ENGINES — LIVING MASTER SOP, SEMANTIC RED DIFF, PRE-BUILD SUPER PROMPT & IDE RULES === */
      var SOP_META_KEY = 'tab9_sop_versions_v1';

      function loadSopVersionsFromDb() {
        return MOD_02_STORAGE_ADAPTER.getByKey('app_meta', SOP_META_KEY).then(function (rec) {
          var arr = (rec && Array.isArray(rec.versions)) ? rec.versions : [];
          state.sopVersions = arr;
          if (state.selectedSopIdx >= arr.length) state.selectedSopIdx = Math.max(0, arr.length - 1);
          return arr;
        }).catch(function () { state.sopVersions = []; return []; });
      }

      function persistSopVersionsToDb() {
        var trimmed = (state.sopVersions || []).slice(0, 15);
        state.sopVersions = trimmed;
        return MOD_02_STORAGE_ADAPTER.put('app_meta', {
          MetaKey: SOP_META_KEY,
          versions: trimmed,
          UpdatedAt: MOD_01_CORE_UTILS.nowIso()
        });
      }

      function computeSopDeltaFromAtoms() {
        var latest = state.sopVersions[0] || null;
        var curIds = {};
        state.allAtoms.forEach(function (a) { curIds[a.AtomUUID] = true; });
        if (!latest) {
          return { hasSop: false, addedCount: state.allAtoms.length, removedCount: 0, needsUpdate: state.allAtoms.length > 0 };
        }
        var oldIds = {};
        (latest.atomIdsUsed || []).forEach(function (id) { oldIds[id] = true; });
        var added = 0, removed = 0;
        Object.keys(curIds).forEach(function (id) { if (!oldIds[id]) added++; });
        Object.keys(oldIds).forEach(function (id) { if (!curIds[id]) removed++; });
        return {
          hasSop: true,
          latestVersion: latest.version,
          addedCount: added,
          removedCount: removed,
          needsUpdate: (added > 0 || removed > 0)
        };
      }

      function normalizeRuleKey(text) {
        return String(text || '').toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]/g, '').substring(0, 56);
      }

      /* So sanh ngu nghia 2 doi SOP -> gan nhan UNCHANGED | ADDED | MODIFIED de hien CHU DO DAM! */
      function computeSemanticRedDiff(newStages, prevSopObj) {
        var prevRulesByPillar = {};
        if (prevSopObj && Array.isArray(prevSopObj.stages)) {
          prevSopObj.stages.forEach(function (st) {
            prevRulesByPillar[st.pillarCode] = Array.isArray(st.rules) ? st.rules : [];
          });
        }

        var stats = { added: 0, modified: 0, unchanged: 0 };
        var diffedStages = (newStages || []).map(function (st) {
          var oldList = prevRulesByPillar[st.pillarCode] || [];
          var oldByKey = {};
          var oldByCite = {};
          oldList.forEach(function (r) {
            var k = normalizeRuleKey(r.text);
            if (k) oldByKey[k] = r;
            (r.citations || []).forEach(function (c) {
              var ck = String(c || '').toUpperCase();
              if (ck && !oldByCite[ck]) oldByCite[ck] = r;
            });
          });

          var outRules = (st.rules || []).map(function (nr) {
            var k = normalizeRuleKey(nr.text);
            var cites = Array.isArray(nr.citations) ? nr.citations.filter(Boolean) : [];
            if (!prevSopObj) {
              stats.added++;
              return Object.assign({}, nr, { citations: cites, diffStatus: 'ADDED', prevText: '' });
            }
            if (k && oldByKey[k]) {
              stats.unchanged++;
              return Object.assign({}, nr, { citations: cites, diffStatus: 'UNCHANGED', prevText: '' });
            }
            // Kiem tra xem co phai ban sua/bo sung tu 1 quy tac cu cung ma nguon hoac trung tu khoa chinh khong
            var matchedOld = null;
            for (var ci = 0; ci < cites.length; ci++) {
              if (oldByCite[String(cites[ci]).toUpperCase()]) {
                matchedOld = oldByCite[String(cites[ci]).toUpperCase()];
                break;
              }
            }
            if (!matchedOld && oldList.length > 0) {
              var nWords = String(nr.text || '').toLowerCase().split(/\s+/).filter(function (w) { return w.length >= 4; });
              for (var oi = 0; oi < oldList.length; oi++) {
                var oLow = String(oldList[oi].text || '').toLowerCase();
                var overlap = 0;
                for (var wi = 0; wi < nWords.length; wi++) { if (oLow.indexOf(nWords[wi]) !== -1) overlap++; }
                if (nWords.length >= 4 && (overlap / nWords.length) >= 0.55) { matchedOld = oldList[oi]; break; }
              }
            }

            if (matchedOld) {
              stats.modified++;
              return Object.assign({}, nr, { citations: cites, diffStatus: 'MODIFIED', prevText: matchedOld.text || '' });
            }
            stats.added++;
            return Object.assign({}, nr, { citations: cites, diffStatus: 'ADDED', prevText: '' });
          });

          return { pillarCode: st.pillarCode, pillarLabel: st.pillarLabel, rules: outRules };
        });

        return { stages: diffedStages, diffStats: stats };
      }

      /* Tao Quy Trinh 7 Chang 0d (Offline — 100% tu Hat Tri Thuc hien co, 0 ton Quota!) */
      function buildOfflineSopStagesFromAtoms(atoms) {
        var list = (atoms || []).slice().sort(function (a, b) {
          if (Boolean(b.BattleTested) !== Boolean(a.BattleTested)) return b.BattleTested ? 1 : -1;
          if (a.DistilledBy === 'GEMINI_AI' && b.DistilledBy !== 'GEMINI_AI') return -1;
          return String(b.UpdatedAt || '').localeCompare(String(a.UpdatedAt || ''));
        });

        return PILLARS.map(function (pil) {
          var inPil = list.filter(function (a) { return a.PillarCode === pil.code; });
          var rules = inPil.slice(0, 14).map(function (a) {
            var prefix = a.AtomType === 'ANTIPATTERN' ? '[CẤM KỴ] ' : (a.AtomType === 'TOOL' ? '[CÔNG CỤ] ' : (a.AtomType === 'PROMPT' ? '[PROMPT] ' : ''));
            var line = prefix + String(a.AtomTitle || '').trim() + ' — ' + String(a.AtomTakeaway || '').replace(/\r?\n/g, ' ').trim().substring(0, 220);
            return {
              text: line,
              type: a.AtomType || 'RULE',
              citations: a.SourceCode ? [a.SourceCode] : [],
              battleTested: Boolean(a.BattleTested)
            };
          });
          return { pillarCode: pil.code, pillarLabel: pil.label, rules: rules };
        });
      }

      function nextVersionLabel(prevSop) {
        if (!prevSop || !prevSop.version) return 'v1.0';
        var m = String(prevSop.version).match(/v(\d+)\.(\d+)/i);
        if (!m) return 'v1.1';
        return 'v' + m[1] + '.' + (parseInt(m[2], 10) + 1);
      }

      function generateLivingSop(useAi) {
        if (state.isBuildingSop) return;
        if (state.allAtoms.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Super Brain chưa có Hạt Tri Thức nào — bấm "Quét & Nạp Nguồn (0đ)" trước nhé!', 'warn');
        }
        var prevSop = state.sopVersions[0] || null;
        var verLbl = nextVersionLabel(prevSop);
        var stEl = document.getElementById('tab9SopStatusLine');
        var bAi = document.getElementById('btnTab9GenSopAi');

        function finalizeAndSaveSop(rawStages, modeLabel) {
          var diffed = computeSemanticRedDiff(rawStages, prevSop);
          var sopObj = {
            version: verLbl,
            createdAt: MOD_01_CORE_UTILS.nowIso(),
            prevVersion: prevSop ? prevSop.version : '',
            mode: modeLabel,
            reviewed: false,
            atomCount: state.allAtoms.length,
            atomIdsUsed: state.allAtoms.map(function (a) { return a.AtomUUID; }),
            diffStats: diffed.diffStats,
            stages: diffed.stages
          };
          state.sopVersions.unshift(sopObj);
          state.selectedSopIdx = 0;
          state.activeMode = 'sop';
          return persistSopVersionsToDb().then(function () {
            MOD_01_CORE_UTILS.AppToast.show(
              'Đã tạo Quy Trình Vibe Code ' + verLbl + ' (+' + diffed.diffStats.added + ' mới | ' + diffed.diffStats.modified + ' sửa — hiển thị CHỮ ĐỎ ĐẬM)!',
              'ok'
            );
            render();
          });
        }

        if (!useAi) {
          var offStages = buildOfflineSopStagesFromAtoms(state.allAtoms);
          return finalizeAndSaveSop(offStages, 'OFFLINE_0D');
        }

        state.isBuildingSop = true;
        if (bAi) { bAi.disabled = true; bAi.textContent = 'AI đang tổng hợp Quy Trình 7 Chặng...'; }
        if (stEl) stEl.textContent = 'AI đang đối chiếu ' + state.allAtoms.length + ' Hạt Tri Thức từ Super Brain để tổng hợp Quy Trình ' + verLbl + ' (khóa 100% nguồn)...';

        var topAtoms = state.allAtoms.slice(0, 75);
        var atomsDigest = topAtoms.map(function (a) {
          return '[' + a.SourceCode + '] (' + a.PillarCode + ' | ' + a.AtomType + (a.BattleTested ? ' | ★BATTLE_TESTED' : '') + ') ' + a.AtomTitle + ': ' + String(a.AtomTakeaway || '').replace(/\r?\n/g, ' ').substring(0, 200);
        }).join('\n');

        var prevDigest = prevSop
          ? ('\nQUY TRÌNH BẢN CŨ (' + prevSop.version + ') ĐỂ ĐỐI CHIẾU & CẬP NHẬT:\n' +
              (prevSop.stages || []).map(function (s) {
                return s.pillarCode + ': ' + (s.rules || []).slice(0, 5).map(function (r) { return r.text + ' [' + (r.citations || []).join(',') + ']'; }).join(' ; ');
              }).join('\n'))
          : '';

        var prompt = [
          'Bạn là Kiến trúc sư Trưởng tổng hợp QUY TRÌNH VIBE CODE A–Z từ chính kho tri thức Super Brain của người dùng.',
          'LUẬT THÉP KHÔNG ĐƯỢC VI PHẠM:',
          '1. CHỈ sử dụng kiến thức từ DANH SÁCH HẠT TRI THỨC bên dưới. TUYỆT ĐỐI KHÔNG tự bịa lý thuyết bên ngoài.',
          '2. MỌI quy tắc BẮT BUỘC phải ghi đúng ít nhất 1 mã nguồn thật trong trường "citations" (VD: ["FB-1234", "VD-5678"]).',
          '3. Giữ nguyên văn các quy tắc cũ vẫn đúng; bổ sung/sửa rõ ràng các điểm mới từ hạt tri thức mới. Ưu tiên cao nhất các hạt ★BATTLE_TESTED.',
          '4. Chia đúng 7 chặng (P1_IDEA, P2_ARCH_DB, P3_UX_UI, P4_MODULES, P5_PROMPT, P6_QA_SEC, P7_DEPLOY). Chặng nào chưa có hạt tri thức thì để rules = [].',
          'CHỈ TRẢ VỀ JSON HỢP LỆ DẠNG: {"stages":[{"pillarCode":"P1_IDEA","rules":[{"text":"Quy tắc thực chiến ngắn gọn 1-2 câu tiếng Việt thuần sạch","type":"RULE|TOOL|ANTIPATTERN|PROMPT","citations":["FB-0001"]}]}]}',
          prevDigest,
          '\nDANH SÁCH HẠT TRI THỨC SUPER BRAIN (' + topAtoms.length + ' hạt):\n' + atomsDigest
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', jsonMode: true, maxTokens: 3200, prompt: prompt }).then(function (r) {
          state.isBuildingSop = false;
          if (bAi) { bAi.disabled = false; bAi.textContent = '⚡ Tổng Hợp Quy Trình AI (7 Chặng + Chữ Đỏ Diff)'; }
          var parsed = MOD_03_AI_ADAPTER.parseAiJsonSafe(r.text);
          var rawStages = (parsed && Array.isArray(parsed.stages)) ? parsed.stages : [];
          if (rawStages.length === 0) {
            MOD_01_CORE_UTILS.AppToast.show('AI trả định dạng lạ -> tự chuyển sang Tổng Hợp 0đ bảo toàn 100% nguồn!', 'warn');
            return finalizeAndSaveSop(buildOfflineSopStagesFromAtoms(state.allAtoms), 'FALLBACK_0D');
          }
          // Map chuan du 7 chang & loc bo citation gia khong co trong Super Brain!
          var validCodes = {};
          state.allAtoms.forEach(function (a) { if (a.SourceCode) validCodes[String(a.SourceCode).toUpperCase()] = true; });
          var byPil = {};
          rawStages.forEach(function (st) { if (st && st.pillarCode) byPil[st.pillarCode] = st.rules || []; });

          var clean7 = PILLARS.map(function (p) {
            var arr = Array.isArray(byPil[p.code]) ? byPil[p.code] : [];
            var cleanRules = arr.map(function (rl) {
              var cites = (Array.isArray(rl.citations) ? rl.citations : []).map(function (c) { return String(c || '').replace(/[\[\]]/g, '').trim().toUpperCase(); }).filter(function (c) { return Boolean(validCodes[c]); });
              return {
                text: String(rl.text || '').trim(),
                type: ATOM_TYPE_META[rl.type] ? rl.type : 'RULE',
                citations: cites
              };
            }).filter(function (rl) { return rl.text.length >= 10 && rl.citations.length > 0; });
            return { pillarCode: p.code, pillarLabel: p.label, rules: cleanRules };
          });
          return finalizeAndSaveSop(clean7, 'GEMINI_AI');
        }).catch(function (err) {
          state.isBuildingSop = false;
          if (bAi) { bAi.disabled = false; bAi.textContent = '⚡ Tổng Hợp Quy Trình AI (7 Chặng + Chữ Đỏ Diff)'; }
          if (stEl) stEl.textContent = 'Lỗi AI tổng hợp: ' + err.message + ' (bấm "Tổng Hợp Nhanh (0đ)" để tạo ngay không cần API Key!).';
          MOD_01_CORE_UTILS.AppToast.show('Lỗi AI tổng hợp SOP: ' + err.message, 'err');
        });
      }

      function markCurrentSopReviewedAndSaveDrive() {
        var cur = state.sopVersions[state.selectedSopIdx];
        if (!cur) return MOD_01_CORE_UTILS.AppToast.show('Chưa có bản Quy Trình nào để chốt!', 'warn');
        cur.reviewed = true;
        (cur.stages || []).forEach(function (st) {
          (st.rules || []).forEach(function (r) { r.diffStatus = 'UNCHANGED'; r.prevText = ''; });
        });
        cur.diffStats = { added: 0, modified: 0, unchanged: (cur.stages || []).reduce(function (acc, s) { return acc + (s.rules || []).length; }, 0) };
        persistSopVersionsToDb().then(function () {
          MOD_01_CORE_UTILS.AppToast.show('Đã chốt Quy Trình ' + cur.version + ' (chuyển chữ đỏ về đen chuẩn) & lưu bản sao lên Drive 0I!', 'ok');
          MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'saveBrainSopSnapshot',
            fileName: 'VAM_VIBE_CODE_SOP_' + cur.version + '.json',
            content: JSON.stringify(cur, null, 2)
          }).catch(function () {});
          render();
        });
      }

      function openSideBySideSopCompareModal() {
        if (state.sopVersions.length < 2) {
          return MOD_01_CORE_UTILS.AppToast.show('Cần ít nhất 2 phiên bản Quy Trình (VD: v1.0 & v1.1) để đối chiếu song song!', 'info');
        }
        var cur = state.sopVersions[state.selectedSopIdx] || state.sopVersions[0];
        var prev = state.sopVersions[state.selectedSopIdx + 1] || state.sopVersions[1];
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;

        function renderCol(sop) {
          return '<div><h4 style="margin:0 0 8px 0;">Bản ' + esc(sop.version) + ' (' + esc(String(sop.createdAt || '').slice(0, 10)) + ' — ' + Number(sop.atomCount || 0) + ' hạt)</h4>' +
            (sop.stages || []).map(function (st) {
              if (!st.rules || st.rules.length === 0) return '';
              return '<div style="margin-bottom:8px;"><strong style="font-size:12px;">' + esc(st.pillarLabel) + '</strong>' +
                st.rules.map(function (r) {
                  var isRed = r.diffStatus === 'ADDED' || r.diffStatus === 'MODIFIED';
                  return '<div style="font-size:11.5px;padding:4px 6px;margin-top:3px;border-radius:4px;' + (isRed ? 'background:#fef2f2;color:#dc2626;font-weight:800;border-left:3px solid #dc2626;' : 'background:#f8fafc;') + '">' +
                    (isRed ? ('[' + (r.diffStatus === 'ADDED' ? 'MỚI' : 'SỬA') + '] ') : '') + esc(r.text) +
                    ' <span style="font-family:monospace;color:#1d4ed8;">[' + esc((r.citations || []).join(', ')) + ']</span>' +
                  '</div>';
                }).join('') + '</div>';
            }).join('') + '</div>';
        }

        MOD_01_CORE_UTILS.AppModal.open({
          title: 'Đối Chiếu Song Song Quy Trình: ' + prev.version + ' (Trái) vs ' + cur.version + ' (Phải)',
          bodyHtml: '<div class="t9-side-diff-grid" style="max-height:66vh;overflow-y:auto;">' + renderCol(prev) + renderCol(cur) + '</div>',
          buttons: [{ label: 'Đóng', cls: 'btn btn-primary', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
        });
      }

      /* === TRINH SINH PRE-BUILD SUPER PROMPT & FILE LUAT AI IDE (CLAUDE.md / .cursorrules / AGENTS.md / Context Pack) === */
      function buildPreBuildSuperPromptText(cfg) {
        var appName = String((cfg && cfg.appName) || 'Dự Án Web App Mới').trim();
        var appGoal = String((cfg && cfg.appGoal) || '(Mô tả ngắn mục tiêu & người dùng của ứng dụng)').trim();
        var stackCode = (cfg && cfg.stack) || 'VERCEL_GAS_0D';
        var stackLabels = {
          ANTIGRAVITY_AGENTIC: 'Google Antigravity IDE (Agentic — tuân thủ .agent/rules/, chỉnh sửa theo diff tối thiểu tiết kiệm quota, chia Phase độc lập, ưu tiên Web Tĩnh Vercel PWA + GAS/Neon 0đ)',
          VERCEL_GAS_0D: 'Web Tĩnh Modular (index.html + css/styles.css + js/*.js) deploy GitHub/Vercel PWA + Backend Google Apps Script (text/plain CORS) + Google Sheets + IndexedDB (0 đồng)',
          SINGLE_HTML_OFFLINE: 'Single-File HTML + CSS + Vanilla JS + IndexedDB chạy Offline 100% trên trình duyệt, 0 phụ thuộc server',
          VERCEL_NEON_PG: 'Frontend tĩnh trên Vercel / Cloudflare Pages + Backend API Serverless + Neon Postgres (pgvector) sẵn sàng scale-up lớn',
          PYTHON_WIN_TOOL: 'Công cụ Windows cục bộ (Python + .BAT 1-Click, tối ưu cho máy cấu hình nhẹ RAM thấp)'
        };

        var latestSop = state.sopVersions[0] || { version: 'AUTO_0D', stages: buildOfflineSopStagesFromAtoms(state.allAtoms) };
        var antiPatterns = state.allAtoms.filter(function (a) { return a.AtomType === 'ANTIPATTERN'; }).slice(0, 12);

        var out = [
          '========================================================================',
          'PRE-BUILD SUPER PROMPT — SINH TỪ SUPER BRAIN (' + latestSop.version + ' | ' + state.allAtoms.length + ' HẠT TRI THỨC)',
          '========================================================================',
          'Hãy đóng vai Kiến trúc sư Phần mềm Thực chiến & Chuyên gia UX cho người không biết code.',
          '',
          '1. THÔNG TIN DỰ ÁN CẦN XÂY DỰNG:',
          '- Tên dự án: ' + appName,
          '- Mục tiêu & Đối tượng dùng: ' + appGoal,
          '- Hạ tầng đích bắt buộc: ' + (stackLabels[stackCode] || stackLabels.VERCEL_GAS_0D)
        ];

        if (!cfg || cfg.incSop !== false) {
          out.push('', '2. QUY TRÌNH VIBE CODE 7 CHẶNG CHUẨN TỪ SUPER BRAIN (' + latestSop.version + ' — BẮT BUỘC TUÂN THỦ):');
          (latestSop.stages || []).forEach(function (st) {
            if (!st.rules || st.rules.length === 0) return;
            out.push('### ' + st.pillarLabel);
            st.rules.slice(0, 6).forEach(function (r) {
              out.push('- ' + r.text + (r.citations && r.citations.length ? (' [' + r.citations.join(', ') + ']') : ''));
            });
          });
        }

        if (!cfg || cfg.incAnti !== false) {
          out.push('', '3. KHO LUẬT CẤM KỴ (ANTI-PATTERNS — TUYỆT ĐỐI KHÔNG LẶP LẠI):');
          if (antiPatterns.length > 0) {
            antiPatterns.forEach(function (ap) {
              out.push('- [CẤM] ' + ap.AtomTitle + ': ' + String(ap.AtomTakeaway || '').replace(/\r?\n/g, ' ').substring(0, 180) + ' [' + ap.SourceCode + ']');
            });
          } else {
            out.push('- Không nhồi mọi nút vào 1 thanh đầu trang gây rối; không hardcode API Key/Secret; không dùng alert()/confirm() của trình duyệt.');
          }
        }

        if (!cfg || cfg.incUx !== false) {
          out.push(
            '',
            '4. BỘ LUẬT UX/UI NON-TECH BẮT BUỘC (PC & MOBILE 0 MẤT CẠNH):',
            '- Tối đa 1 Nút Chính nổi bật trên mỗi màn hình; nút phụ gom vào menu ⋯; bộ lọc nâng cao gấp gọn trong ngăn kéo "Bộ lọc ▾".',
            '- Chữ nội dung màu đen than (#0f172a) trên nền sáng, tối giản badge, phân trang cứng 20 mục/trang, tải lười ảnh chống lag RAM.',
            '- Mobile Responsive (<768px): viewport-fit=cover, Bottom Navigation 5 nút chuẩn 100dvh, danh sách 1 cột 100%, min-width: 0 chống tràn ngang, ô nhập 16px chống zoom.'
          );
        }

        if (state.bridgeSources && state.bridgeSources.length > 0) {
          out.push('', '3B. NGUYÊN LIỆU THAM KHẢO ĐÍNH KÈM TỪ VAM STUDIO (TAB 3 / TAB 7 / TAB 8):');
          state.bridgeSources.forEach(function (bs) { out.push('- ' + bs); });
        }

        if (!cfg || cfg.incSafety !== false) {
          out.push(
            '',
            '5. KHÓA AN TOÀN CODE & CHIẾN LƯỢC TRIỂN KHAI:',
            '- KHÔNG viết code trước khi chốt kiến trúc: Bước 1 hãy trình bày bản thiết kế 3 Phase nhỏ gọn, cấu trúc file, lược đồ lưu trữ và các rủi ro cần tránh để tôi duyệt.',
            '- Khi code từng Phase: bàn giao trọn vẹn file sạch 0 lỗi cú pháp, 0 hàm gọi thiếu, 0 thiếu DOM ID, kèm Smoke Test tự kiểm định và hướng dẫn cập nhật 3 bước.'
          );
        }

        return out.join('\n');
      }

      function buildIdeRulesFileContent(kind) {
        var latestSop = state.sopVersions[0] || { version: 'AUTO_0D', stages: buildOfflineSopStagesFromAtoms(state.allAtoms) };
        var antiPatterns = state.allAtoms.filter(function (a) { return a.AtomType === 'ANTIPATTERN'; }).slice(0, 10);
        var headerMap = {
          CLAUDE: '# CLAUDE.md — VAM Super Brain Project Rules (' + latestSop.version + ')',
          CURSOR: '# .cursorrules — VAM Super Brain Vibe Coding Standards (' + latestSop.version + ')',
          AGENTS: '# AGENTS.md — Multi-Agent Guardrails & SOP (' + latestSop.version + ')',
          CONTEXT: '# VAM SUPER BRAIN — COMPACT CONTEXT PACK (~4KB QUOTA-SAVER | ' + latestSop.version + ')'
        };
        var lines = [headerMap[kind] || headerMap.CLAUDE, 'Generated: ' + MOD_01_CORE_UTILS.nowIso().slice(0, 10), ''];
        lines.push('## Core Workflow Rules (Grounded in Super Brain)');
        (latestSop.stages || []).forEach(function (st) {
          if (!st.rules || st.rules.length === 0) return;
          lines.push('### ' + st.pillarLabel);
          st.rules.slice(0, kind === 'CONTEXT' ? 3 : 6).forEach(function (r) {
            lines.push('- ' + r.text + (r.citations && r.citations.length ? (' [' + r.citations.join(',') + ']') : ''));
          });
        });
        if (antiPatterns.length > 0) {
          lines.push('', '## Forbidden Anti-Patterns');
          antiPatterns.slice(0, kind === 'CONTEXT' ? 6 : 10).forEach(function (a) {
            lines.push('- AVOID: ' + a.AtomTitle + ' [' + a.SourceCode + ']');
          });
        }
        lines.push('', '## Engineering Guardrails', '- Never hardcode API keys or secrets.', '- Zero syntax errors, zero undefined calls, zero missing DOM IDs.', '- Keep UI clean for non-tech users on both PC and Mobile (no horizontal overflow, lazy load images).');
        var txt = lines.join('\n');
        return kind === 'CONTEXT' ? txt.substring(0, 4200) : txt;
      }

      /* === V4.3.0: GOOGLE ANTIGRAVITY IDE BRIDGE & 1-CLICK .agent/ WORKSPACE KIT === */
      function buildAntigravityGeminiMd() {
        var latestSop = state.sopVersions[0] || { version: 'AUTO_0D', stages: buildOfflineSopStagesFromAtoms(state.allAtoms) };
        var antiTop = state.allAtoms.filter(function (a) { return a.AtomType === 'ANTIPATTERN'; }).slice(0, 8);
        var lines = [
          '# GEMINI.md — Google Antigravity Entry Rules (VAM Super Brain ' + latestSop.version + ')',
          '',
          '## 1. Quota-Saver Agentic Protocol (MANDATORY)',
          '- ALWAYS read `.agent/rules/00_super_brain_sop.md` and `TASK_SPEC.md` before editing files.',
          '- NEVER rewrite an entire large file when only 1 function changes — apply targeted, minimal diffs.',
          '- NEVER scan/open unrelated folders or huge backup/build files to conserve context tokens & quota.',
          '- Work strictly 1 Phase at a time: output a concise Implementation Plan -> wait for user approval -> code -> run verification checks.',
          '- Keep response concise, concrete, Vietnamese for explanations, clean syntax with zero undefined calls & zero missing DOM IDs.',
          '',
          '## 2. Hard Safety & UX Guardrails',
          '- ZERO hardcoded API keys, tokens, or secrets (Gemini, GitHub, OpenAI, Webhook secrets).',
          '- Non-Tech Friendly UI: max 1 primary CTA per view, clean dark charcoal text (#0f172a), Mobile Responsive (<768px: Bottom Nav 100dvh, 1-column 100%, min-width: 0, 16px inputs).',
          '- Low-RAM Friendly: paginate lists (20/page), lazy-load images, zero heavy blur animations.'
        ];
        if (antiTop.length > 0) {
          lines.push('', '## 3. Forbidden Anti-Patterns from Super Brain');
          antiTop.forEach(function (a) { lines.push('- AVOID: ' + a.AtomTitle + ' [' + a.SourceCode + ']'); });
        }
        return lines.join('\n');
      }

      function buildAntigravityTaskSpecMd(cfg) {
        var appName = String((cfg && cfg.appName) || 'Dự Án Mới').trim();
        var appGoal = String((cfg && cfg.appGoal) || '(Điền mục tiêu ứng dụng)').trim();
        var stack = String((cfg && cfg.stack) || 'ANTIGRAVITY_AGENTIC');
        var lines = [
          '# TASK_SPEC.md — ' + appName,
          'Generated by VAM Studio Super Brain (' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + ')',
          '',
          '## Objective & Users',
          appGoal,
          '',
          '## Target Stack',
          '- Stack: `' + stack + '`',
          '- Rules folder: `.agent/rules/00_super_brain_sop.md` & `.agent/rules/01_anti_patterns_ux.md`',
          '- Workflow: Follow `.agent/workflows/vibe-phase.md` strictly.',
          ''
        ];
        if (state.bridgeSources && state.bridgeSources.length > 0) {
          lines.push('## Researched Ingredients Attached from VAM Studio (Tab 3 / Tab 7 / Tab 8)');
          state.bridgeSources.forEach(function (s) { lines.push('- ' + s); });
          lines.push('');
        }
        lines.push(
          '## Execution Instruction for Antigravity Agent',
          '1. Read `GEMINI.md` and `.agent/rules/` first.',
          '2. Propose a 3-Phase Implementation Plan (files to create/edit + verification tests) and WAIT for my approval.',
          '3. Execute Phase 1 only with minimal diffs, verify 0 syntax errors & 0 missing DOM IDs, then report concisely.'
        );
        return lines.join('\n');
      }

      function buildAntigravitySetupBat(cfg) {
        var geminiMd = buildAntigravityGeminiMd();
        var taskSpec = buildAntigravityTaskSpecMd(cfg);
        var sopRules = buildIdeRulesFileContent('CONTEXT');
        var uxRules = [
          '# 01_anti_patterns_ux.md — Non-Tech UX & Mobile Responsive Rules',
          '- 1 Primary CTA per screen; hide secondary actions in overflow menu (...).',
          '- Collapsible filter drawers; floating batch bar only when >=1 item checked.',
          '- Post/body text must be crisp dark charcoal (#0f172a) on light surface, never fatiguing bright colors.',
          '- Mobile (<768px): viewport-fit=cover, 100dvh, Bottom Nav 5 items, 1-column 100% width, min-width: 0, overflow-wrap: anywhere, 16px inputs.',
          '- Always separate large apps into small modular files (<150KB/file) for fast editing and quota efficiency.'
        ].join('\n');
        var wfPhase = [
          '---',
          'description: Execute 1 Vibe Code Phase safely with zero regressions and minimal quota',
          '---',
          '1. Read `GEMINI.md`, `.agent/rules/00_super_brain_sop.md`, and `TASK_SPEC.md`.',
          '2. List exact files to create or patch and confirm scope before editing.',
          '3. Apply minimal targeted edits only (do not rewrite untouched modules).',
          '4. Run syntax check, undefined-call check, DOM ID check, and secret leak check.',
          '5. Summarize changed files and 3-step user verification checklist.'
        ].join('\n');
        var wfDebug = [
          '---',
          'description: Diagnose and fix bugs using Super Brain Anti-Patterns with minimal token cost',
          '---',
          '1. Inspect only the exact file and function implicated in the error.',
          '2. Check `.agent/rules/01_anti_patterns_ux.md` for known pitfalls.',
          '3. Apply the smallest surgical fix without breaking neighboring features.',
          '4. Verify syntax and add 1 regression check to Smoke Tests.'
        ].join('\n');

        // Encode cleanly via PowerShell UTF-8 Base64 so Vietnamese accents NEVER corrupt in Windows CMD .bat!
        function b64Utf8(str) {
          return btoa(unescape(encodeURIComponent(str)));
        }

        var filesToWrite = [
          { rel: 'GEMINI.md', b64: b64Utf8(geminiMd) },
          { rel: 'TASK_SPEC.md', b64: b64Utf8(taskSpec) },
          { rel: '.agent\\rules\\00_super_brain_sop.md', b64: b64Utf8(sopRules) },
          { rel: '.agent\\rules\\01_anti_patterns_ux.md', b64: b64Utf8(uxRules) },
          { rel: '.agent\\workflows\\vibe-phase.md', b64: b64Utf8(wfPhase) },
          { rel: '.agent\\workflows\\debug-brain.md', b64: b64Utf8(wfDebug) }
        ];

        var lines = [
          '@echo off',
          'chcp 65001 >nul',
          'title VAM SUPER BRAIN - KHOI TAO GOOGLE ANTIGRAVITY KIT (.agent/)',
          'echo ========================================================================',
          'echo   KHOI TAO THU MUC GOOGLE ANTIGRAVITY (.agent/rules + workflows + GEMINI.md)',
          'echo   Thuc hien tai thu muc: %~dp0',
          'echo ========================================================================',
          'if not exist "%~dp0.agent\\rules" mkdir "%~dp0.agent\\rules"',
          'if not exist "%~dp0.agent\\workflows" mkdir "%~dp0.agent\\workflows"'
        ];
        filesToWrite.forEach(function (fw) {
          lines.push('powershell -NoProfile -Command "[IO.File]::WriteAllBytes(\'%~dp0' + fw.rel + '\', [Convert]::FromBase64String(\'' + fw.b64 + '\'))"');
        });
        lines.push(
          'echo.',
          'echo [HOAN TAT] Da tao tron bo Google Antigravity Kit tu Super Brain!',
          'echo - GEMINI.md (Luat khoi dong tiet kiem quota)',
          'echo - TASK_SPEC.md (Mo ta du an + Nguyen lieu Tab 3/7/8)',
          'echo - .agent\\rules\\00_super_brain_sop.md & 01_anti_patterns_ux.md',
          'echo - .agent\\workflows\\vibe-phase.md & debug-brain.md (go /vibe-phase trong Antigravity)',
          'echo.',
          'echo Buoc tiep theo: Mo thu muc nay trong Google Antigravity va go: "Doc GEMINI.md va thuc hien TASK_SPEC.md Phase 1"',
          'pause'
        );
        return lines.join('\r\n') + '\r\n';
      }

      function openAttachBridgeSourcesModal() {
        Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('repo_profiles', false),
          MOD_02_STORAGE_ADAPTER.getAll('ai_app_vault', false),
          MOD_02_STORAGE_ADAPTER.getAll('video_vault', false)
        ]).then(function (res) {
          var repos = (res[0] || []).slice(0, 12);
          var apps = (res[1] || []).slice(0, 12);
          var vids = (res[2] || []).slice(0, 12);
          var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
          var html = '';
          if (repos.length) {
            html += '<div class="section-label">GitHub Repos (Tab 3):</div>' + repos.map(function (r) {
              var val = '[GitHub Tab 3] ' + r.RepoFullName + ' (' + r.RepoUrl + ') — ' + String(r.CanDoSummary || '').substring(0, 100);
              return '<label style="display:flex;gap:6px;padding:3px 0;font-size:12px;cursor:pointer;"><input type="checkbox" class="t9-br-chk" data-br-val="' + esc(val) + '"><span><strong>' + esc(r.RepoFullName) + '</strong></span></label>';
            }).join('');
          }
          if (apps.length) {
            html += '<div class="section-label" style="margin-top:8px;">AI Apps (Tab 7):</div>' + apps.map(function (a) {
              var val = '[AI App Tab 7] ' + a.AppName + ' (' + a.AppUrl + ') — ' + String(a.PainPoint1Line || '').substring(0, 100);
              return '<label style="display:flex;gap:6px;padding:3px 0;font-size:12px;cursor:pointer;"><input type="checkbox" class="t9-br-chk" data-br-val="' + esc(val) + '"><span><strong>' + esc(a.AppName) + '</strong></span></label>';
            }).join('');
          }
          if (vids.length) {
            html += '<div class="section-label" style="margin-top:8px;">Videos (Tab 8):</div>' + vids.map(function (v) {
              var val = '[Video Tab 8] ' + v.Title + ' (' + v.VideoUrl + ')';
              return '<label style="display:flex;gap:6px;padding:3px 0;font-size:12px;cursor:pointer;"><input type="checkbox" class="t9-br-chk" data-br-val="' + esc(val) + '"><span><strong>' + esc(String(v.Title || '').substring(0, 68)) + '</strong></span></label>';
            }).join('');
          }
          if (!html) html = '<p class="muted">Chưa có Repo, AI App hoặc Video nào trong kho Tab 3/7/8.</p>';

          MOD_01_CORE_UTILS.AppModal.open({
            title: 'Kéo Nguyên Liệu Tab 3 / Tab 7 / Tab 8 Vào Task Google Antigravity',
            bodyHtml: '<div style="max-height:340px;overflow-y:auto;">' + html + '</div>',
            buttons: [
              { label: 'Xóa Đã Gắn', cls: 'btn', onClick: function () { state.bridgeSources = []; var l = document.getElementById('tab9BridgeAttachedList'); if (l) l.textContent = ''; MOD_01_CORE_UTILS.AppModal.close(); } },
              {
                label: 'Gắn Vào Task Antigravity',
                cls: 'btn btn-primary',
                onClick: function () {
                  var chks = document.querySelectorAll('.t9-br-chk:checked');
                  state.bridgeSources = [];
                  for (var i = 0; i < chks.length; i++) state.bridgeSources.push(chks[i].getAttribute('data-br-val'));
                  var l = document.getElementById('tab9BridgeAttachedList');
                  if (l) l.textContent = state.bridgeSources.length > 0 ? ('Đã gắn ' + state.bridgeSources.length + ' nguyên liệu vào Super Prompt & TASK_SPEC.md!') : '';
                  MOD_01_CORE_UTILS.AppModal.close();
                  MOD_01_CORE_UTILS.AppToast.show('Đã gắn ' + state.bridgeSources.length + ' nguyên liệu cho Google Antigravity!', 'ok');
                }
              }
            ]
          });
        });
      }

      function downloadPlainFile(fileName, content) {
        var blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = fileName;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      function renderSopPane() {
        var viewer = document.getElementById('tab9SopViewerContainer');
        var covBar = document.getElementById('tab9SopCoverageBar');
        var verSel = document.getElementById('selTab9SopVersion');
        if (!viewer) return;

        // 1. SOP Coverage Radar across 7 Pillars
        if (covBar) {
          covBar.innerHTML = PILLARS.map(function (p) {
            var cnt = state.allAtoms.filter(function (a) { return a.PillarCode === p.code; }).length;
            var weak = cnt < 2;
            return '<div class="t9-cov-pill ' + (weak ? 'weak' : '') + '">' +
              '<div style="font-weight:800;">' + p.label + '</div>' +
              '<div class="muted">' + cnt + ' hạt ' + (weak ? '• <strong style="color:#b45309;">Cần săn thêm</strong>' : '• <strong style="color:#047857;">Đủ dùng</strong>') + '</div>' +
            '</div>';
          }).join('');
        }

        // 2. Version selector
        if (verSel) {
          if (state.sopVersions.length === 0) {
            verSel.innerHTML = '<option value="0">Chưa có bản SOP</option>';
          } else {
            verSel.innerHTML = state.sopVersions.map(function (v, idx) {
              return '<option value="' + idx + '"' + (idx === state.selectedSopIdx ? ' selected' : '') + '>' + v.version + ' (' + String(v.createdAt || '').slice(0, 10) + ' • ' + Number(v.atomCount || 0) + ' hạt)</option>';
            }).join('');
          }
        }

        var cur = state.sopVersions[state.selectedSopIdx];
        if (!cur) {
          viewer.innerHTML = '<div class="state-box"><h4>Chưa khởi tạo Quy Trình Vibe Code A–Z</h4><p>Bấm <strong>⚡ Tổng Hợp Quy Trình AI (7 Chặng + Chữ Đỏ Diff)</strong> hoặc <strong>Tổng Hợp Nhanh (0đ)</strong> ở thanh trên để Super Brain tự viết Quy Trình chuẩn 100% từ các Hạt Tri Thức của bạn (có mã trích dẫn bấm xem gốc).</p></div>';
          return;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var ds = cur.diffStats || { added: 0, modified: 0, unchanged: 0 };
        var html = '<div style="margin-bottom:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:12px;">' +
          '<span class="badge badge-blue">Phiên bản: ' + esc(cur.version) + '</span>' +
          '<span class="badge">Chế độ: ' + esc(cur.mode || 'AI') + '</span>' +
          (ds.added > 0 ? '<span class="badge badge-red">+' + ds.added + ' Mới (Chữ Đỏ)</span>' : '') +
          (ds.modified > 0 ? '<span class="badge badge-red">' + ds.modified + ' Sửa đổi (Chữ Đỏ)</span>' : '') +
          '<span class="badge badge-green">' + Number(ds.unchanged || 0) + ' Giữ ổn định</span>' +
          (cur.prevVersion ? ('<span class="muted">So với bản trước: <strong>' + esc(cur.prevVersion) + '</strong></span>') : '') +
        '</div>';

        (cur.stages || []).forEach(function (st) {
          var rulesToShow = (st.rules || []).filter(function (r) {
            if (!state.onlyRedDiff) return true;
            return r.diffStatus === 'ADDED' || r.diffStatus === 'MODIFIED';
          });
          if (state.onlyRedDiff && rulesToShow.length === 0) return;

          var rulesHtml = rulesToShow.length === 0
            ? '<div class="muted" style="font-size:12px;">Chặng này chưa có Hạt Tri Thức nào trong Super Brain (không tự bịa nội dung ngoài).</div>'
            : rulesToShow.map(function (r) {
                var isAdd = r.diffStatus === 'ADDED';
                var isMod = r.diffStatus === 'MODIFIED';
                var rowCls = 't9-sop-rule-row' + (isAdd ? ' diff-added' : (isMod ? ' diff-modified' : ''));
                var diffTag = isAdd
                  ? '<span class="t9-diff-tag added">MỚI</span>'
                  : (isMod ? '<span class="t9-diff-tag modified">SỬA TỪ ' + esc(cur.prevVersion || 'CŨ') + '</span>' : '');
                var citesHtml = (r.citations || []).map(function (c) {
                  return '<button type="button" class="t9-cite-chip" data-t9-sop-cite="' + esc(c) + '" title="Bấm mở chính xác nguồn gốc [' + esc(c) + ']">[' + esc(c) + '] ↗</button>';
                }).join('');
                var oldNoteHtml = (isMod && r.prevText)
                  ? '<div class="t9-diff-old-note">Bản cũ: ' + esc(r.prevText) + '</div>'
                  : '';

                return '<div class="' + rowCls + '">' +
                  diffTag +
                  '<span class="t9-sop-rule-text">' + esc(r.text || '') + '</span>' +
                  '<span class="t9-sop-cites-inline">' + citesHtml + '</span>' +
                  oldNoteHtml +
                '</div>';
              }).join('');

          html += '<div class="t9-sop-stage-card">' +
            '<div class="t9-sop-stage-title"><span>' + esc(st.pillarLabel || st.pillarCode) + '</span><span class="badge">' + rulesToShow.length + ' quy tắc</span></div>' +
            rulesHtml +
          '</div>';
        });

        viewer.innerHTML = html;

        // Bind clickable source citation chips inside SOP!
        var scBtns = viewer.querySelectorAll('[data-t9-sop-cite]');
        for (var i = 0; i < scBtns.length; i++) {
          scBtns[i].onclick = function () {
            openSourceCitationModal(this.getAttribute('data-t9-sop-cite'), null);
          };
        }
      }

      /* === 7C. PHASE 3 ENGINES — MINI-RAG 0D, 4 TRO LY AI, GEMINI VISION, CONSENSUS & EXPORTS === */
      var AI_ASSISTANT_PROMPTS = {
        RAG: {
          placeholder: 'Đặt câu hỏi bất kỳ cho Super Brain (VD: Cách tách module không lag RAM? Cách chống mất cạnh trên Mobile?)...',
          sys: 'Bạn là trợ lý hỏi đáp SUPER BRAIN của chính người dùng. CHỈ trả lời dựa trên các Hạt Tri Thức được cung cấp bên dưới (không bịa lý thuyết ngoài). Mọi ý quan trọng BẮT BUỘC gắn đúng mã trích dẫn nguồn dạng [FB-xxxx], [VD-xxxx], [GH-xxxx], [AP-xxxx], [RD-xxxx], [BK-xxxx]. Trả lời tiếng Việt thuần sạch, rõ ràng, thực chiến.'
        },
        CRITIC: {
          placeholder: 'Dán ý tưởng App mới hoặc tính năng sắp làm -> Pre-Flight Critic sẽ phản biện rủi ro, RAM, quota & lỗ hổng UX từ kinh nghiệm trong Super Brain...',
          sys: 'Bạn là Pre-Flight Critic (Kiến trúc sư phản biện trước khi code). Dựa trên các Hạt Tri Thức & Luật Cấm Kỵ trong Super Brain bên dưới, hãy soi thẳng thắn 4 mục cho ý tưởng người dùng đưa vào: (1) Ưu điểm làm được 0đ; (2) 3 rủi ro kỹ thuật/RAM/quota dễ sập nhất; (3) Lỗi UX Non-Tech cần tránh; (4) Đề xuất kiến trúc gọn nhẹ hơn. Gắn mã nguồn [XX-xxxx] cho mọi bài học rút từ Super Brain.'
        },
        PLANNER: {
          placeholder: 'Mô tả App hoặc tính năng lớn cần làm -> Auto Phase Planner tự chẻ thành 3–4 Phase an toàn, chống cụt code & chống vỡ hệ thống...',
          sys: 'Bạn là Auto Phase Planner chuyên chia nhỏ dự án cho Vibe Coder không biết code. Dựa trên quy trình & Hạt Tri Thức Super Brain bên dưới, hãy chẻ yêu cầu thành đúng 3–4 Phase nhỏ độc lập: mỗi Phase ghi rõ (a) Mục tiêu bàn giao, (b) File tạo mới / File chỉnh sửa, (c) Tiêu chí Smoke Test bắt buộc phải PASS, (d) Các bẫy cần tránh (gắn mã [XX-xxxx] từ Super Brain).'
        },
        BUGDOC: {
          placeholder: 'Dán thông báo lỗi Console, lỗi Google Apps Script, lỗi hiển thị Mobile hoặc mô tả lỗi -> Bug Doctor tra kho kinh nghiệm Super Brain kê đơn sửa...',
          sys: 'Bạn là Bug Doctor (Bác sĩ gỡ lỗi thực chiến). Hãy chẩn đoán nguyên nhân gốc rễ, tra cứu các Hạt Tri Thức / Luật Cấm Kỵ trong Super Brain bên dưới để kê đơn sửa từng bước ngắn gọn, an toàn (1. Nguyên nhân thật, 2. Cách vá triệt để, 3. Cách kiểm chứng & phòng tái phát). Gắn mã nguồn [XX-xxxx] khi dẫn kinh nghiệm từ kho.'
        }
      };

      /* Mini-RAG cuc bo 0d (<30ms): cham diem khop tu khoa + BattleTested + AntiPattern */
      function retrieveTopAtomsForQuery(queryText, limitCount) {
        var maxN = Math.max(5, Math.min(35, Number(limitCount || 25)));
        var rawTokens = String(queryText || '').toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9\s]/g, ' ')
          .split(/\s+/).filter(function (w) { return w.length >= 2; });
        var uniqToks = [];
        var seenT = {};
        rawTokens.forEach(function (w) { if (!seenT[w]) { seenT[w] = true; uniqToks.push(w); } });

        var scored = (state.allAtoms || []).map(function (a) {
          var hay = (String(a.AtomTitle || '') + ' ' + String(a.AtomTakeaway || '') + ' ' + String(a.Tags || '') + ' ' + String(a.SourceCode || '') + ' ' + String(a.SourceTitle || '')).toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          var sc = a.BattleTested ? 18 : 0;
          if (a.DistilledBy === 'GEMINI_AI') sc += 6;
          if (state.activeAiMode === 'CRITIC' || state.activeAiMode === 'BUGDOC') {
            if (a.AtomType === 'ANTIPATTERN' || a.PillarCode === 'P6_QA_SEC') sc += 14;
          }
          for (var i = 0; i < uniqToks.length; i++) {
            if (hay.indexOf(uniqToks[i]) !== -1) sc += (uniqToks[i].length >= 4 ? 10 : 5);
          }
          return { atom: a, score: sc };
        });

        scored.sort(function (x, y) { return y.score - x.score; });
        return scored.slice(0, maxN).map(function (x) { return x.atom; });
      }

      /* Bien moi ma [FB-xxxx] / [VD-xxxx] / [GH-xxxx] trong cau tra loi AI thanh nut bam mo nguon goc 1-Click! */
      function renderCitedAnswerHtml(rawText) {
        var safe = MOD_01_CORE_UTILS.escapeHtmlSafe(String(rawText || ''));
        return safe.replace(/\[((?:FB|RD|VD|GH|AP|BK|VS)-[A-Z0-9]{3,8})\]/gi, function (full, code) {
          var up = String(code || '').toUpperCase();
          return '<button type="button" class="t9-cite-chip" data-t9-rag-cite="' + up + '" title="Bấm mở chính xác nguồn gốc [' + up + ']">[' + up + '] ↗</button>';
        });
      }

      function runAiAssistantQuery() {
        var qEl = document.getElementById('inpTab9AiQuery');
        var q = String((qEl && qEl.value) || '').trim();
        if (!q) return MOD_01_CORE_UTILS.AppToast.show('Hãy nhập câu hỏi, ý tưởng hoặc lỗi cần Super Brain xử lý!', 'warn');
        if (state.allAtoms.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Super Brain chưa có Hạt Tri Thức — bấm "Quét & Nạp Nguồn (0đ)" trước!', 'warn');

        var modeMeta = AI_ASSISTANT_PROMPTS[state.activeAiMode] || AI_ASSISTANT_PROMPTS.RAG;
        var topAtoms = retrieveTopAtomsForQuery(q, 25);
        var contextStr = topAtoms.map(function (a) {
          return '[' + a.SourceCode + '] (' + a.PillarCode + ' | ' + a.AtomType + (a.BattleTested ? ' | ★ĐãTest' : '') + ') ' + a.AtomTitle + ': ' + String(a.AtomTakeaway || '').replace(/\r?\n/g, ' ');
        }).join('\n');

        var outBox = document.getElementById('tab9AiAnswerBox');
        var stEl = document.getElementById('tab9AiLabStatus');
        var btn = document.getElementById('btnTab9RunAiAssistant');
        if (btn) { btn.disabled = true; btn.textContent = 'Super Brain đang phân tích...'; }
        if (stEl) stEl.textContent = 'Đã lọc cục bộ Top ' + topAtoms.length + '/' + state.allAtoms.length + ' Hạt Tri Thức khớp nhất -> đang gọi AI...';
        if (outBox) outBox.innerHTML = '<span class="muted">Đang đối chiếu ' + topAtoms.length + ' Hạt Tri Thức từ Super Brain...</span>';

        var fullPrompt = 'YÊU CẦU NGƯỜI DÙNG:\n' + q + '\n\nTOP ' + topAtoms.length + ' HẠT TRI THỨC LIÊN QUAN TỪ SUPER BRAIN:\n' + contextStr;

        MOD_03_AI_ADAPTER.callAI({
          tier: 'SMART',
          maxTokens: 2400,
          systemInstruction: modeMeta.sys,
          prompt: fullPrompt
        }).then(function (r) {
          if (btn) { btn.disabled = false; btn.textContent = '⚡ Hỏi Super Brain Ngay'; }
          state.lastAiAnswerText = String(r.text || '');
          if (stEl) stEl.textContent = 'Đã trả lời từ Top ' + topAtoms.length + ' Hạt Tri Thức (bấm mã [XX-xxxx] để xem bài gốc)!';
          if (outBox) {
            outBox.innerHTML = renderCitedAnswerHtml(state.lastAiAnswerText);
            var cites = outBox.querySelectorAll('[data-t9-rag-cite]');
            for (var i = 0; i < cites.length; i++) {
              cites[i].onclick = function () { openSourceCitationModal(this.getAttribute('data-t9-rag-cite'), null); };
            }
          }
        }).catch(function (err) {
          if (btn) { btn.disabled = false; btn.textContent = '⚡ Hỏi Super Brain Ngay'; }
          if (stEl) stEl.textContent = 'Lỗi AI: ' + err.message;
          if (outBox) outBox.textContent = 'Lỗi gọi AI: ' + err.message + ' (kiểm tra dàn Gemini Key trong Phòng Máy).';
        });
      }

      /* GEMINI VISION: DOC SO DO TRONG ANH (TU FILE MAY HOAC TU ANH DRIVE BAI FB) -> CHUNG CAT HAT TRI THUC */
      function populateDriveVisionImageDropdown() {
        var sel = document.getElementById('selTab9DriveVisionImg');
        if (!sel) return;
        var opts = ['<option value="">-- Chọn ảnh bài viết Facebook đã lưu Drive --</option>'];
        var count = 0;
        (state.sourceCatalog || []).forEach(function (src) {
          if (!src.imageDriveUrlsJson) return;
          try {
            var imgs = JSON.parse(src.imageDriveUrlsJson) || [];
            imgs.forEach(function (im, idx) {
              if (!im || !im.id) return;
              count++;
              var label = '[' + src.sourceCode + '] Ảnh #' + (idx + 1) + ' — ' + String(src.title || '').substring(0, 48);
              opts.push('<option value="' + MOD_01_CORE_UTILS.escapeHtmlSafe(im.id + '|' + src.sourceCode + '|' + src.refId) + '">' + MOD_01_CORE_UTILS.escapeHtmlSafe(label) + '</option>');
            });
          } catch (e) {}
        });
        if (count === 0) opts = ['<option value="">(Chưa có ảnh bài viết lưu Drive — hãy tải ảnh từ máy bên dưới)</option>'];
        sel.innerHTML = opts.join('');
      }

      function runGeminiVisionDiagramExtract() {
        var fileInp = document.getElementById('inpTab9VisionFile');
        var driveSel = document.getElementById('selTab9DriveVisionImg');
        var stEl = document.getElementById('tab9VisionStatus');
        var btn = document.getElementById('btnTab9RunVisionExtract');
        var localFile = (fileInp && fileInp.files && fileInp.files[0]) ? fileInp.files[0] : null;
        var driveVal = (driveSel && driveSel.value) ? String(driveSel.value) : '';

        if (!localFile && !driveVal) {
          return MOD_01_CORE_UTILS.AppToast.show('Hãy chọn 1 ảnh từ Drive hoặc tải 1 ảnh sơ đồ từ máy trước!', 'warn');
        }

        if (btn) { btn.disabled = true; btn.textContent = 'Gemini Vision đang đọc sơ đồ...'; }
        if (stEl) stEl.textContent = 'Đang nạp dữ liệu ảnh cho Gemini Vision...';

        var loadImgPromise = localFile
          ? new Promise(function (resolve, reject) {
              var rd = new FileReader();
              rd.onload = function () {
                var dataUrl = String(rd.result || '');
                var m = dataUrl.match(/^data:(image\/[a-z0-9+.-]+);base64,([\s\S]+)$/i);
                if (!m) return reject(new Error('Không đọc được định dạng ảnh.'));
                resolve({ mimeType: m[1], base64: m[2], srcCode: 'VS-' + shortHash4(localFile.name + Date.now()), srcRefId: 'vision_' + Date.now(), srcTitle: 'Ảnh Sơ Đồ: ' + localFile.name });
              };
              rd.onerror = function () { reject(new Error('Lỗi đọc file ảnh.')); };
              rd.readAsDataURL(localFile);
            })
          : (function () {
              var parts = driveVal.split('|');
              var fid = parts[0], scode = parts[1] || ('VS-' + shortHash4(fid)), sref = parts[2] || ('vision_' + fid);
              return MOD_02_STORAGE_ADAPTER.callGasBackend({ action: 'fetchDriveImageBase64', fileId: fid }).then(function (r) {
                if (!r || !r.ok || !r.base64) throw new Error((r && r.error) || 'Cần cập nhật GAS_Social_OCR.gs v4.2.0 để đọc ảnh Drive.');
                return { mimeType: r.mimeType || 'image/jpeg', base64: r.base64, srcCode: scode, srcRefId: sref, srcTitle: 'Sơ đồ Drive (' + (r.fileName || scode) + ')' };
              });
            })();

        loadImgPromise.then(function (imgPack) {
          if (stEl) stEl.textContent = 'Gemini Vision đang bóc tách sơ đồ, chữ & quy trình từ ảnh...';
          var prompt = [
            'Bạn là Chuyên gia Đọc Sơ Đồ Kiến Trúc & Infographic Vibe Code (tiếng Việt thuần sạch).',
            'Hãy đọc TOÀN BỘ chữ, luồng dữ liệu, bảng so sánh, tên công cụ hoặc cảnh báo trong hình ảnh đính kèm và chưng cất thành 2 đến 4 Hạt Tri Thức nguyên tử thực chiến.',
            'CHỈ TRẢ VỀ JSON MẢNG: [{"pillar":"P1_IDEA|P2_ARCH_DB|P3_UX_UI|P4_MODULES|P5_PROMPT|P6_QA_SEC|P7_DEPLOY","type":"RULE|TOOL|ANTIPATTERN|PROMPT","title":"Tiêu đề gọn <=80 ký tự","takeaway":"1-3 câu cốt lõi từ sơ đồ trong ảnh","tags":"Vision, tag2"}]'
          ].join('\n');

          return MOD_03_AI_ADAPTER.callAI({
            tier: 'SMART',
            jsonMode: true,
            maxTokens: 1500,
            inlineData: { mimeType: imgPack.mimeType, data: imgPack.base64 },
            prompt: prompt
          }).then(function (r) {
            var parsed = MOD_03_AI_ADAPTER.parseAiJsonSafe(r.text);
            var arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.atoms) ? parsed.atoms : []);
            if (arr.length === 0) throw new Error('Vision không tách được hạt tri thức nào từ ảnh này.');
            var now = MOD_01_CORE_UTILS.nowIso();
            var recs = arr.slice(0, 5).map(function (it, idx) {
              var pCode = PILLARS.some(function (p) { return p.code === it.pillar; }) ? it.pillar : detectPillarFromText(it.title + ' ' + it.takeaway);
              var aType = ATOM_TYPE_META[it.type] ? it.type : detectAtomTypeFromText(it.title + ' ' + it.takeaway);
              return {
                AtomUUID: 'atom_' + imgPack.srcCode + '_vis_' + Date.now() + '_' + idx,
                WorkspaceId: MOD_00_CONFIG.DEFAULT_WORKSPACE_ID,
                SourceCode: imgPack.srcCode,
                SourceStore: 'vision_image',
                SourceRefId: imgPack.srcRefId,
                SourceType: 'VISION',
                SourceTitle: imgPack.srcTitle,
                SourceUrl: '',
                PillarCode: pCode,
                AtomType: aType,
                AtomTitle: '[Vision] ' + String(it.title || 'Sơ đồ ảnh').substring(0, 105),
                AtomTakeaway: String(it.takeaway || '').substring(0, 550),
                Tags: String(it.tags || 'Vision, Diagram'),
                BattleTested: false,
                ConsensusCount: 1,
                PublishedAt: now.slice(0, 10),
                DistilledBy: 'GEMINI_VISION',
                IsDeleted: false,
                UpdatedAt: now
              };
            });
            return MOD_02_STORAGE_ADAPTER.bulkPut('super_brain_atoms', recs).then(function () {
              if (fileInp) fileInp.value = '';
              if (stEl) stEl.textContent = 'THÀNH CÔNG! Gemini Vision đã rút +' + recs.length + ' Hạt Tri Thức từ ảnh vào Super Brain!';
              MOD_01_CORE_UTILS.AppToast.show('Gemini Vision đã nạp +' + recs.length + ' Hạt Tri Thức từ sơ đồ ảnh!', 'ok');
              reload();
            });
          });
        }).catch(function (err) {
          if (stEl) stEl.textContent = 'Lỗi Vision: ' + err.message;
          MOD_01_CORE_UTILS.AppToast.show('Lỗi Gemini Vision: ' + err.message, 'err');
        }).then(function () {
          if (btn) { btn.disabled = false; btn.textContent = '👁 Đọc Ảnh & Nạp Vào Super Brain'; }
        });
      }

      /* RADAR DONG THUAN DA NGUON (0D) & AI SOI MAU THUAN KIEN THUC */
      function computeConsensusClusters(atoms) {
        var kwRules = [
          { key: 'Vibe Coding & Tách Repo', re: /tách repo|module|monorepo|vibe\s*cod/i },
          { key: 'AI Agent & MCP Server', re: /\bmcp\b|ai agent|multi-?agent|harness/i },
          { key: 'Hạ tầng 0đ (GAS / Vercel / Neon)', re: /apps script|vercel|neon|postgres|indexeddb|0 đồng/i },
          { key: 'Bảo mật Key & Chống Injection', re: /bảo mật|security|api key|injection|aigoat|secret/i },
          { key: 'Tối ưu RAM & Giao diện Mobile', re: /ram|lag|responsive|mobile|ux|ui|lazy/i },
          { key: 'Prompt & Rules (.cursorrules / CLAUDE.md)', re: /claude\.md|cursorrules|prompt|skill|context/i }
        ];
        return kwRules.map(function (kr) {
          var matched = (atoms || []).filter(function (a) { return kr.re.test(String(a.AtomTitle || '') + ' ' + String(a.AtomTakeaway || '') + ' ' + String(a.Tags || '')); });
          var uniqSources = {};
          matched.forEach(function (a) { if (a.SourceCode) uniqSources[a.SourceCode] = true; });
          var codes = Object.keys(uniqSources);
          return { topic: kr.key, atomCount: matched.length, sourceCount: codes.length, codes: codes.slice(0, 6) };
        }).filter(function (c) { return c.sourceCount > 0; }).sort(function (a, b) { return b.sourceCount - a.sourceCount; });
      }

      function renderAiLabSidePanels() {
        populateDriveVisionImageDropdown();
        var box = document.getElementById('tab9ConsensusList');
        if (!box) return;
        var clusters = computeConsensusClusters(state.allAtoms);
        if (clusters.length === 0) {
          box.innerHTML = '<div class="muted" style="font-size:12px;">Chưa đủ dữ liệu để đo độ đồng thuận đa nguồn.</div>';
          return;
        }
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        box.innerHTML = clusters.map(function (cl) {
          var badge = cl.sourceCount >= 2
            ? '<span class="badge badge-green">★ ' + cl.sourceCount + ' nguồn đồng thuận</span>'
            : '<span class="badge">1 nguồn</span>';
          var chips = cl.codes.map(function (c) {
            return '<button type="button" class="t9-cite-chip" data-t9-cons-cite="' + esc(c) + '" style="font-size:10px;padding:1px 5px;">[' + esc(c) + ']</button>';
          }).join(' ');
          return '<div class="t9-consensus-row"><div><strong>' + esc(cl.topic) + '</strong><div style="margin-top:3px;">' + chips + '</div></div>' + badge + '</div>';
        }).join('');
        var cbs = box.querySelectorAll('[data-t9-cons-cite]');
        for (var i = 0; i < cbs.length; i++) {
          cbs[i].onclick = function () { openSourceCitationModal(this.getAttribute('data-t9-cons-cite'), null); };
        }
      }

      function runAiConflictAuditModal() {
        if (state.allAtoms.length < 3) return MOD_01_CORE_UTILS.AppToast.show('Cần ít nhất 3 Hạt Tri Thức để AI soi mâu thuẫn!', 'info');
        MOD_01_CORE_UTILS.AppModal.open({
          title: 'AI Trọng Tài — Soi Mâu Thuẫn & Kiến Thức Lỗi Thời Trong Super Brain',
          bodyHtml: '<div id="t9ConflictOut" class="t9-rag-answer">Đang quét toàn bộ Hạt Tri Thức tìm các khuyến nghị trái ngược nhau hoặc lỗi thời...</div>',
          buttons: [{ label: 'Đóng', cls: 'btn btn-primary', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
        });

        var sample = state.allAtoms.slice(0, 60).map(function (a) {
          return '[' + a.SourceCode + ' | ' + a.PublishedAt + ' | ' + a.PillarCode + '] ' + a.AtomTitle + ': ' + String(a.AtomTakeaway || '').substring(0, 170);
        }).join('\n');

        var prompt = [
          'Bạn là AI Trọng Tài kiểm định nhất quán cho Super Brain. Hãy đọc danh sách Hạt Tri Thức sau và chỉ ra bằng tiếng Việt thuần sạch:',
          '1. CÁC ĐIỂM ĐỒNG THUẬN MẠNH NHẤT (nhiều nguồn cùng khuyên dùng, ghi rõ mã [XX-xxxx]).',
          '2. CÁC ĐIỂM MÂU THUẪN / KHÁC BIỆT NGỮ CẢNH giữa các nguồn (nêu rõ [Nguồn A] nói gì vs [Nguồn B] nói gì, và chốt nên chọn cách nào cho hạ tầng 0đ / máy RAM nhẹ).',
          '3. KHUYẾN NGHỊ NÊN LOẠI BỎ HOẶC CẬP NHẬT nếu có dấu hiệu lỗi thời.',
          '\nDANH SÁCH HẠT:\n' + sample
        ].join('\n');

        MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 1800, prompt: prompt }).then(function (r) {
          var el = document.getElementById('t9ConflictOut');
          if (el) {
            el.innerHTML = renderCitedAnswerHtml(r.text);
            var cs = el.querySelectorAll('[data-t9-rag-cite]');
            for (var i = 0; i < cs.length; i++) cs[i].onclick = function () { openSourceCitationModal(this.getAttribute('data-t9-rag-cite'), null); };
          }
        }).catch(function (err) {
          var el = document.getElementById('t9ConflictOut');
          if (el) el.textContent = 'Lỗi AI: ' + err.message;
        });
      }

      /* === NGAN 5: XUAT CAM NANG SONG .HTML, GOI NOTEBOOKLM .MD, BOM TAB 5/6 & NEON PGVECTOR SQL === */
      function buildLivingPlaybookHtml(pillarFilter) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var latestSop = state.sopVersions[0] || { version: 'AUTO_0D', stages: buildOfflineSopStagesFromAtoms(state.allAtoms) };
        var atomsFiltered = state.allAtoms.filter(function (a) { return pillarFilter === 'ALL' || a.PillarCode === pillarFilter; });
        var stagesFiltered = (latestSop.stages || []).filter(function (s) { return pillarFilter === 'ALL' || s.pillarCode === pillarFilter; });

        var sopHtml = stagesFiltered.map(function (st) {
          if (!st.rules || st.rules.length === 0) return '';
          return '<div class="card"><h2>' + esc(st.pillarLabel) + '</h2><ul>' +
            st.rules.map(function (r) {
              var isRed = r.diffStatus === 'ADDED' || r.diffStatus === 'MODIFIED';
              return '<li style="' + (isRed ? 'color:#dc2626;font-weight:800;' : '') + '">' + esc(r.text) + ' <code>[' + esc((r.citations || []).join(', ')) + ']</code></li>';
            }).join('') + '</ul></div>';
        }).join('\n');

        var atomRows = atomsFiltered.map(function (a, i) {
          return '<tr><td>' + (i + 1) + '</td><td><code>[' + esc(a.SourceCode) + ']</code></td><td>' + esc(a.AtomType) + '</td><td><strong>' + esc(a.AtomTitle) + '</strong><br>' + esc(a.AtomTakeaway) + '</td><td>' + (a.SourceUrl ? ('<a href="' + esc(a.SourceUrl) + '" target="_blank">Gốc ↗</a>') : esc(a.SourceTitle)) + '</td></tr>';
        }).join('\n');

        return [
          '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
          '<title>VAM Super Brain — Cẩm Nang Sống (' + esc(latestSop.version) + ')</title>',
          '<style>body{font-family:system-ui,-apple-system,sans-serif;background:#f8fafc;color:#0f172a;max-width:1060px;margin:0 auto;padding:24px;line-height:1.6;}',
          '.card{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:16px 18px;margin-bottom:14px;}',
          'h1{margin-top:0;font-size:22px;}h2{font-size:16px;color:#1d4ed8;margin-top:0;}',
          'input{width:100%;max-width:460px;padding:9px 12px;border:1.5px solid #2563eb;border-radius:8px;margin-bottom:14px;font-size:14px;}',
          'table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #cbd5e1;}th,td{padding:8px 10px;border-bottom:1px solid #e2e8f0;text-align:left;font-size:13px;vertical-align:top;}th{background:#eff6ff;}',
          '@media print{input{display:none;}body{background:#fff;padding:0;}.card{break-inside:avoid;}}</style></head><body>',
          '<h1>🧠 VAM SUPER BRAIN — CẨM NANG SỐNG VIBE CODE (' + esc(latestSop.version) + ')</h1>',
          '<p>Xuất ngày: ' + esc(MOD_01_CORE_UTILS.nowIso().slice(0, 10)) + ' | Tổng số Hạt Tri Thức: <strong>' + atomsFiltered.length + '</strong></p>',
          '<input type="text" placeholder="Tìm nhanh trong Cẩm Nang Offline..." oninput="var q=this.value.toLowerCase();document.querySelectorAll(\'tbody tr\').forEach(function(tr){tr.style.display=tr.textContent.toLowerCase().indexOf(q)!==-1?\'\':\'none\';});">',
          sopHtml,
          '<h2>Chi Tiết Kho Hạt Tri Thức &amp; Trích Dẫn Nguồn (' + atomsFiltered.length + ')</h2>',
          '<table><thead><tr><th>#</th><th>Mã Nguồn</th><th>Loại</th><th>Nội Dung Hạt Tri Thức</th><th>Link Gốc</th></tr></thead><tbody>',
          atomRows, '</tbody></table></body></html>'
        ].join('\n');
      }

      function buildNotebookLmCleanMarkdown() {
        var latestSop = state.sopVersions[0] || { version: 'AUTO_0D', stages: buildOfflineSopStagesFromAtoms(state.allAtoms) };
        var lines = [
          '# VAM SUPER BRAIN — TÀI LIỆU NGUỒN SIÊU SẠCH CHO NOTEBOOKLM (' + latestSop.version + ')',
          'Ngày xuất: ' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + ' | Tổng Hạt Tri Thức: ' + state.allAtoms.length,
          '',
          '## PHẦN 1: QUY TRÌNH VIBE CODE A–Z (7 CHẶNG)'
        ];
        (latestSop.stages || []).forEach(function (st) {
          if (!st.rules || st.rules.length === 0) return;
          lines.push('', '### ' + st.pillarLabel);
          st.rules.forEach(function (r) {
            lines.push('- ' + r.text + ' [' + (r.citations || []).join(', ') + ']');
          });
        });
        lines.push('', '## PHẦN 2: KHO HẠT TRI THỨC ĐA NGUỒN (ĐÃ KHỬ RÁC 100%)');
        state.allAtoms.forEach(function (a, i) {
          lines.push('', '### ' + (i + 1) + '. [' + a.SourceCode + '] ' + a.AtomTitle + ' (' + a.PillarCode + ' | ' + a.AtomType + ')');
          lines.push(String(a.AtomTakeaway || '').trim());
          lines.push('- Nguồn: ' + a.SourceTitle + (a.SourceUrl ? (' (' + a.SourceUrl + ')') : ''));
        });
        return lines.join('\n');
      }

      function buildNeonSuperBrainPgvectorSql() {
        return [
          '-- ============================================================================',
          '-- VAM STUDIO V4.2.0 — SUPER BRAIN NEON SERVERLESS POSTGRESQL + pgvector',
          '-- San sang scale-up 10.000+ nguon & tim kiem ngu nghia Vector (768 chieu Gemini)',
          '-- ============================================================================',
          'CREATE EXTENSION IF NOT EXISTS vector;',
          '',
          'CREATE TABLE IF NOT EXISTS super_brain_atoms (',
          '  atom_uuid       TEXT PRIMARY KEY,',
          '  workspace_id    TEXT NOT NULL DEFAULT \'ws_it_mmo_default\',',
          '  source_code     TEXT NOT NULL,',
          '  source_store    TEXT,',
          '  source_ref_id   TEXT,',
          '  source_type     TEXT NOT NULL,',
          '  source_title    TEXT,',
          '  source_url      TEXT,',
          '  pillar_code     TEXT NOT NULL,',
          '  atom_type       TEXT NOT NULL,',
          '  atom_title      TEXT NOT NULL,',
          '  atom_takeaway   TEXT NOT NULL,',
          '  tags            TEXT,',
          '  battle_tested   BOOLEAN DEFAULT FALSE,',
          '  published_at    DATE,',
          '  distilled_by    TEXT DEFAULT \'AUTO_0D\',',
          '  embedding       vector(768), -- Gemini text-embedding-004',
          '  updated_at      TIMESTAMPTZ DEFAULT NOW()',
          ');',
          '',
          'CREATE TABLE IF NOT EXISTS super_brain_sop_versions (',
          '  version_code    TEXT PRIMARY KEY,',
          '  workspace_id    TEXT NOT NULL DEFAULT \'ws_it_mmo_default\',',
          '  prev_version    TEXT,',
          '  atom_count      INTEGER DEFAULT 0,',
          '  sop_json        JSONB NOT NULL,',
          '  created_at      TIMESTAMPTZ DEFAULT NOW()',
          ');',
          '',
          'CREATE TABLE IF NOT EXISTS deleted_tombstones (',
          '  fingerprint     TEXT PRIMARY KEY,',
          '  kind            TEXT NOT NULL, -- post_id | content_hash',
          '  deleted_at      TIMESTAMPTZ DEFAULT NOW()',
          ');',
          '',
          'CREATE INDEX IF NOT EXISTS idx_brain_pillar ON super_brain_atoms (workspace_id, pillar_code, atom_type);',
          'CREATE INDEX IF NOT EXISTS idx_brain_ref ON super_brain_atoms (source_ref_id);',
          'CREATE INDEX IF NOT EXISTS idx_brain_vec ON super_brain_atoms USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);'
        ].join('\n');
      }

      function pumpTopAtomsToTab5Mmo() {
        MOD_02_STORAGE_ADAPTER.getAll('mmo_and_assets', false).then(function (rows) {
          var projects = (rows || []).filter(function (r) { return r.RecordType === 'MMO_PROJECT'; });
          if (projects.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Tab 5 chưa có dự án MMO nào — hãy tạo 1 dự án ở Tab 5 trước!', 'warn');
          var targetProj = projects[0];
          var top10 = state.allAtoms.slice(0, 10).map(function (a) {
            return '- [' + a.SourceCode + '] ' + a.AtomTitle + ': ' + String(a.AtomTakeaway || '').replace(/\r?\n/g, ' ').substring(0, 160);
          }).join('\n');
          targetProj.Stage3_PrdAndPrompts = (String(targetProj.Stage3_PrdAndPrompts || '').trim() ? (targetProj.Stage3_PrdAndPrompts + '\n\n') : '') +
            '=== TRI THỨC BƠM TỪ SUPER BRAIN (' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + ') ===\n' + top10;
          targetProj.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
          return MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', targetProj).then(function () {
            if (typeof MOD_08_TAB5_MMO_STUDIO !== 'undefined' && MOD_08_TAB5_MMO_STUDIO.reload) MOD_08_TAB5_MMO_STUDIO.reload();
            MOD_01_CORE_UTILS.AppToast.show('Đã bơm Top 10 Hạt Tri Thức vào dự án "' + targetProj.Title + '" ở Tab 5!', 'ok');
          });
        });
      }

      function pumpPromptAtomsToTab6Vault() {
        var prompts = state.allAtoms.filter(function (a) { return a.AtomType === 'PROMPT' || a.AtomType === 'ANTIPATTERN'; }).slice(0, 10);
        if (prompts.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Chưa có Hạt Prompt hoặc Luật Cấm Kỵ nào để đẩy sang Tab 6!', 'info');
        var recs = prompts.map(function (a) {
          return {
            RecordUUID: 'brain_t6_' + a.AtomUUID,
            RecordType: 'ASSET_ITEM',
            NicheTag: 'SUPER_BRAIN',
            Title: '[' + a.SourceCode + '] ' + String(a.AtomTitle || '').substring(0, 65),
            RawAssetContent: String(a.AtomTakeaway || '') + (a.SourceUrl ? ('\nNguồn: ' + a.SourceUrl) : ''),
            CompletionPercent: 100
          };
        });
        MOD_02_STORAGE_ADAPTER.bulkPut('mmo_and_assets', recs).then(function () {
          if (typeof MOD_09_TAB6_ASSETS_SKILLS !== 'undefined' && MOD_09_TAB6_ASSETS_SKILLS.reload) MOD_09_TAB6_ASSETS_SKILLS.reload();
          MOD_01_CORE_UTILS.AppToast.show('Đã đẩy +' + recs.length + ' Vũ khí Prompt/Luật từ Super Brain sang Kho Vũ Khí (Tab 6)!', 'ok');
        });
      }

      function switchBrainMode(modeKey) {
        state.activeMode = modeKey || 'atoms';
        var modes = ['atoms', 'sop', 'prompt', 'ailab', 'export'];
        var mapEl = { atoms: 'tab9PaneAtoms', sop: 'tab9PaneSop', prompt: 'tab9PanePrompt', ailab: 'tab9PaneAiLab', export: 'tab9PaneExport' };
        var mapBtn = { atoms: 'btnTab9ModeAtoms', sop: 'btnTab9ModeSop', prompt: 'btnTab9ModePrompt', ailab: 'btnTab9ModeAiLab', export: 'btnTab9ModeExport' };
        modes.forEach(function (m) {
          var p = document.getElementById(mapEl[m]);
          var b = document.getElementById(mapBtn[m]);
          if (p) p.style.display = (m === state.activeMode) ? 'block' : 'none';
          if (b) b.classList.toggle('active', m === state.activeMode);
        });
        if (state.activeMode === 'sop') renderSopPane();
        if (state.activeMode === 'ailab') renderAiLabSidePanels();
        if (state.activeMode === 'ailab') renderAiLabSidePanels();
        if (state.activeMode === 'export') {
          var sqlEl = document.getElementById('tab9NeonBrainSqlBox');
          if (sqlEl && !sqlEl.textContent) sqlEl.textContent = buildNeonSuperBrainPgvectorSql();
        }
      }

      function reload() {
        return Promise.all([
          buildUniversalSourceCatalog(),
          MOD_02_STORAGE_ADAPTER.getAll('super_brain_atoms', false),
          loadSopVersionsFromDb()
        ]).then(function (res) {
          state.allAtoms = (res[1] || []).sort(function (a, b) {
            if (Boolean(b.BattleTested) !== Boolean(a.BattleTested)) return b.BattleTested ? 1 : -1;
            return String(b.UpdatedAt || '').localeCompare(String(a.UpdatedAt || ''));
          });
          render();
        });
      }

      function setSearch(q) {
        state.searchQuery = String(q || '').trim().toLowerCase();
        state.page = 1;
        render();
      }

      function render() {
        var setT = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = String(v); };
        var coveredRefs = {};
        var aiDistilledRefs = {};
        state.allAtoms.forEach(function (a) {
          if (a.SourceRefId) coveredRefs[a.SourceRefId] = true;
          if (a.DistilledBy === 'GEMINI_AI' && a.SourceRefId) aiDistilledRefs[a.SourceRefId] = true;
        });
        var pendingSrcCnt = state.sourceCatalog.filter(function (s) { return !coveredRefs[s.refId]; }).length;
        var tombLocal = { ids: [], hashes: [] };
        try { tombLocal = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.TAB9_TOMBSTONES_LOCAL, '{"ids":[],"hashes":[]}')) || tombLocal; } catch (e) {}

        setT('tab9StatSources', state.sourceCatalog.length);
        setT('tab9StatAtoms', state.allAtoms.length);
        setT('tab9StatAiDone', Object.keys(aiDistilledRefs).length);
        setT('tab9StatPending', pendingSrcCnt);
        setT('tab9StatTombstones', (tombLocal.ids || []).length);
        setT('tab9TabAtomsCnt', state.allAtoms.length);
        var latestSop = state.sopVersions[0] || null;
        setT('tab9StatSopVer', latestSop ? latestSop.version : 'Chưa tạo');

        // Cap nhat Dai Nhac Cap Nhat Quy Trinh Thong Minh
        var delta = computeSopDeltaFromAtoms();
        var alertBar = document.getElementById('tab9SopAlertBanner');
        var alertTxt = document.getElementById('tab9SopAlertText');
        if (alertBar && alertTxt) {
          if (delta.needsUpdate) {
            alertBar.classList.add('visible');
            alertTxt.innerHTML = delta.hasSop
              ? ('<strong>🔔 Super Brain có thay đổi so với Quy Trình ' + delta.latestVersion + ':</strong> ' +
                  (delta.addedCount > 0 ? ('<span style="color:#dc2626;font-weight:800;">+' + delta.addedCount + ' kiến thức mới</span> ') : '') +
                  (delta.removedCount > 0 ? ('<span style="color:#b45309;font-weight:800;">(-' + delta.removedCount + ' nguồn đã xóa)</span> ') : '') +
                  '— Bấm tạo lại để xem điểm bổ sung/sửa đổi bằng <strong>CHỮ ĐỎ ĐẬM</strong>!')
              : ('<strong>🔔 Đã có ' + delta.addedCount + ' Hạt Tri Thức sẵn sàng!</strong> Bấm tạo ngay <strong>Quy Trình Vibe Code A–Z (v1.0)</strong> chuẩn nguồn từ Super Brain.');
          } else {
            alertBar.classList.remove('visible');
          }
        }
        if (state.activeMode === 'sop') renderSopPane();

        var navB = document.getElementById('tab9NewAtomsBadge');
        if (navB) {
          navB.textContent = pendingSrcCnt > 0 ? ('+' + pendingSrcCnt) : String(state.allAtoms.length);
          navB.style.display = (pendingSrcCnt > 0 || state.allAtoms.length > 0) ? 'inline-block' : 'none';
        }

        var pBar = document.getElementById('tab9PillarBar');
        if (pBar) {
          var pHtml = '<button type="button" class="t9-pillar-btn ' + (state.activePillar === 'ALL' ? 'active' : '') + '" data-t9-pil="ALL">Tất cả (' + state.allAtoms.length + ')</button>';
          PILLARS.forEach(function (p) {
            var cnt = state.allAtoms.filter(function (a) { return a.PillarCode === p.code; }).length;
            pHtml += '<button type="button" class="t9-pillar-btn ' + (state.activePillar === p.code ? 'active' : '') + '" data-t9-pil="' + p.code + '">' + p.label + ' (' + cnt + ')</button>';
          });
          pBar.innerHTML = pHtml;
          var pBtns = pBar.querySelectorAll('[data-t9-pil]');
          for (var pi = 0; pi < pBtns.length; pi++) {
            pBtns[pi].onclick = function () { state.activePillar = this.getAttribute('data-t9-pil'); state.page = 1; render(); };
          }
        }

        var filtered = state.allAtoms.filter(function (a) {
          if (state.activePillar !== 'ALL' && a.PillarCode !== state.activePillar) return false;
          if (state.activeType !== 'ALL' && a.AtomType !== state.activeType) return false;
          if (state.activeSrcKind !== 'ALL' && a.SourceType !== state.activeSrcKind) return false;
          if (state.searchQuery) {
            var hay = (String(a.AtomTitle || '') + ' ' + String(a.AtomTakeaway || '') + ' ' + String(a.SourceCode || '') + ' ' + String(a.SourceTitle || '') + ' ' + String(a.Tags || '')).toLowerCase();
            if (hay.indexOf(state.searchQuery) === -1) return false;
          }
          return true;
        });

        var totalPages = Math.max(1, Math.ceil(filtered.length / MOD_00_CONFIG.PAGE_SIZE));
        if (state.page > totalPages) state.page = totalPages;
        setT('tab9PageInfo', 'Trang ' + state.page + '/' + totalPages + ' (' + filtered.length + ' hạt)');
        var bPrev = document.getElementById('btnTab9Prev'), bNext = document.getElementById('btnTab9Next');
        if (bPrev) bPrev.disabled = state.page <= 1;
        if (bNext) bNext.disabled = state.page >= totalPages;

        var listEl = document.getElementById('tab9AtomsContainer');
        if (!listEl) return;
        if (filtered.length === 0) {
          listEl.innerHTML = '<div class="state-box"><h4>Super Brain sẵn sàng tiếp nhận tri thức từ toàn App!</h4><p>Bấm nút <strong>Quét &amp; Nạp Tất Cả Nguồn (0đ)</strong> ở phía trên để tự động chưng cất toàn bộ bài Facebook, Reddit, Video, GitHub Repo, AI App và Sách PDF thành các Hạt Tri Thức có mã nguồn bấm kiểm chứng 1-Click.</p></div>';
          return;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var pageItems = filtered.slice((state.page - 1) * MOD_00_CONFIG.PAGE_SIZE, state.page * MOD_00_CONFIG.PAGE_SIZE);

        listEl.innerHTML = pageItems.map(function (a) {
          var tMeta = ATOM_TYPE_META[a.AtomType] || ATOM_TYPE_META.RULE;
          var pilObj = PILLARS.find(function (p) { return p.code === a.PillarCode; }) || PILLARS[0];
          var cardCls = 't9-atom-card type-' + String(a.AtomType || 'RULE').toLowerCase();
          return '<div class="' + cardCls + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;">' +
              '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
                '<button type="button" class="t9-cite-chip" data-t9-cite="' + esc(a.SourceCode) + '" data-t9-atom="' + esc(a.AtomUUID) + '" title="Bấm mở chính xác nguồn gốc &amp; ảnh gốc">[' + esc(a.SourceCode) + '] ↗</button>' +
                '<span class="badge ' + tMeta.cls + '">' + esc(tMeta.label) + '</span>' +
                '<span class="badge">' + esc(pilObj.label) + '</span>' +
                (a.DistilledBy === 'GEMINI_AI' ? '<span class="badge badge-green">AI Chưng Cất</span>' : '<span class="badge">Auto 0đ</span>') +
                (a.BattleTested ? '<span class="badge badge-amber">★ Đã Test Thực Chiến</span>' : '') +
              '</div>' +
              '<div style="display:flex;gap:4px;">' +
                '<button type="button" class="btn" data-t9-star="' + esc(a.AtomUUID) + '" style="padding:2px 7px;font-size:11px;" title="Đánh dấu đã test chạy ngon (ưu tiên cao nhất khi tạo Quy Trình)">' + (a.BattleTested ? '★ Bỏ Sao' : '☆ Đã Test') + '</button>' +
                '<button type="button" class="btn" data-t9-del="' + esc(a.AtomUUID) + '" style="padding:2px 7px;font-size:11px;color:var(--red);">Xóa</button>' +
              '</div>' +
            '</div>' +
            '<div style="font-weight:800;font-size:13.5px;color:var(--text-main);margin-bottom:4px;">' + esc(a.AtomTitle || '') + '</div>' +
            '<div style="font-size:12.5px;color:var(--text-main);white-space:pre-wrap;line-height:1.5;">' + esc(a.AtomTakeaway || '') + '</div>' +
            '<div class="muted" style="font-size:11px;margin-top:5px;">Nguồn: <strong>' + esc(a.SourceTitle || '') + '</strong> • Ngày: ' + esc(String(a.PublishedAt || '').slice(0, 10)) + (a.Tags ? (' • ' + esc(a.Tags)) : '') + '</div>' +
          '</div>';
        }).join('');

        var cBtns = listEl.querySelectorAll('[data-t9-cite]');
        for (var ci = 0; ci < cBtns.length; ci++) {
          cBtns[ci].onclick = function () {
            var code = this.getAttribute('data-t9-cite');
            var aid = this.getAttribute('data-t9-atom');
            var atomObj = state.allAtoms.find(function (x) { return x.AtomUUID === aid; });
            openSourceCitationModal(code, atomObj);
          };
        }
        var sBtns = listEl.querySelectorAll('[data-t9-star]');
        for (var si = 0; si < sBtns.length; si++) {
          sBtns[si].onclick = function () {
            var aid = this.getAttribute('data-t9-star');
            var atomObj = state.allAtoms.find(function (x) { return x.AtomUUID === aid; });
            if (!atomObj) return;
            atomObj.BattleTested = !atomObj.BattleTested;
            atomObj.UpdatedAt = MOD_01_CORE_UTILS.nowIso();
            MOD_02_STORAGE_ADAPTER.put('super_brain_atoms', atomObj).then(reload);
          };
        }
        var dBtns = listEl.querySelectorAll('[data-t9-del]');
        for (var di = 0; di < dBtns.length; di++) {
          dBtns[di].onclick = function () {
            var aid = this.getAttribute('data-t9-del');
            MOD_02_STORAGE_ADAPTER.hardDelete('super_brain_atoms', aid).then(reload);
          };
        }
      }

      function bindControls() {
        var bSync = document.getElementById('btnTab9SyncAllSources');
        if (bSync) bSync.onclick = function () { syncNewSourcesIntoBrainLocal(false); };
        var bAi = document.getElementById('btnTab9AiDistill');
        if (bAi) bAi.onclick = runAiDeepDistillBatch;
        var bSweep = document.getElementById('btnTab9SweepBrain');
        if (bSweep) bSweep.onclick = runBrainIntegritySweep;
        var bBak = document.getElementById('btnTab9BackupBrain');
        if (bBak) bBak.onclick = exportBrainBackupJson;

        var selType = document.getElementById('tab9TypeFilterSel');
        if (selType) selType.onchange = function () { state.activeType = this.value; state.page = 1; render(); };
        var selSrc = document.getElementById('tab9SrcKindFilterSel');
        if (selSrc) selSrc.onchange = function () { state.activeSrcKind = this.value; state.page = 1; render(); };
        var inpQ = document.getElementById('tab9SearchInput');
        if (inpQ) inpQ.oninput = function () { setSearch(this.value); };
        var bPrev = document.getElementById('btnTab9Prev');
        if (bPrev) bPrev.onclick = function () { if (state.page > 1) { state.page--; render(); } };
        var bNext = document.getElementById('btnTab9Next');
        if (bNext) bNext.onclick = function () { state.page++; render(); };

        // Bind 3 Subtabs + SOP Builder + Red Diff + Pre-Build Super Prompt + AI IDE Exports
        ['btnTab9ModeAtoms', 'btnTab9ModeSop', 'btnTab9ModePrompt', 'btnTab9ModeAiLab', 'btnTab9ModeExport'].forEach(function (bid) {
          var el = document.getElementById(bid);
          if (el) el.onclick = function () { switchBrainMode(this.getAttribute('data-t9-mode')); };
        });
        var bAlertAi = document.getElementById('btnTab9AlertRebuildAi');
        if (bAlertAi) bAlertAi.onclick = function () { switchBrainMode('sop'); generateLivingSop(true); };
        var bAlert0d = document.getElementById('btnTab9AlertRebuild0d');
        if (bAlert0d) bAlert0d.onclick = function () { switchBrainMode('sop'); generateLivingSop(false); };
        var bGenAi = document.getElementById('btnTab9GenSopAi');
        if (bGenAi) bGenAi.onclick = function () { generateLivingSop(true); };
        var bGen0d = document.getElementById('btnTab9GenSop0d');
        if (bGen0d) bGen0d.onclick = function () { generateLivingSop(false); };
        var bCmpV = document.getElementById('btnTab9CompareSopVers');
        if (bCmpV) bCmpV.onclick = openSideBySideSopCompareModal;
        var bMarkR = document.getElementById('btnTab9MarkSopReviewed');
        if (bMarkR) bMarkR.onclick = markCurrentSopReviewedAndSaveDrive;
        var chkRed = document.getElementById('chkTab9OnlyRedDiff');
        if (chkRed) chkRed.onchange = function () { state.onlyRedDiff = Boolean(this.checked); renderSopPane(); };
        var selVer = document.getElementById('selTab9SopVersion');
        if (selVer) selVer.onchange = function () { state.selectedSopIdx = Number(this.value) || 0; renderSopPane(); };

        var bBuildSp = document.getElementById('btnTab9BuildSuperPrompt');
        if (bBuildSp) {
          bBuildSp.onclick = function () {
            var txt = buildPreBuildSuperPromptText({
              appName: document.getElementById('inpTab9AppName').value,
              appGoal: document.getElementById('inpTab9AppGoal').value,
              stack: document.getElementById('selTab9TargetStack').value,
              incSop: document.getElementById('chkTab9IncSop').checked,
              incAnti: document.getElementById('chkTab9IncAnti').checked,
              incUx: document.getElementById('chkTab9IncUx').checked,
              incSafety: document.getElementById('chkTab9IncSafety').checked
            });
            var outTa = document.getElementById('tab9SuperPromptOutput');
            if (outTa) outTa.value = txt;
            var metaEl = document.getElementById('tab9PromptMetaInfo');
            if (metaEl) metaEl.textContent = 'Đã sinh Super Prompt chuẩn Super Brain (' + txt.length.toLocaleString() + ' ký tự) — sẵn sàng Copy dán chạy ngay!';
            MOD_01_CORE_UTILS.AppToast.show('Đã sinh xong Pre-Build Super Prompt từ Super Brain!', 'ok');
          };
        }
        var bCpSp = document.getElementById('btnTab9CopySuperPrompt');
        if (bCpSp) bCpSp.onclick = function () {
          var v = (document.getElementById('tab9SuperPromptOutput').value || '').trim();
          if (!v) return MOD_01_CORE_UTILS.AppToast.show('Bấm "Sinh Pre-Build Super Prompt" trước nhé!', 'warn');
          MOD_01_CORE_UTILS.copyPlainText(v, 'Đã Copy Pre-Build Super Prompt!');
        };
        var bOpenGem = document.getElementById('btnTab9OpenGeminiPrompt');
        if (bOpenGem) bOpenGem.onclick = function () {
          var v = (document.getElementById('tab9SuperPromptOutput').value || '').trim();
          if (!v) return MOD_01_CORE_UTILS.AppToast.show('Bấm "Sinh Pre-Build Super Prompt" trước nhé!', 'warn');
          MOD_01_CORE_UTILS.copyPlainText(v, 'Đã Copy Super Prompt! Đang mở Gemini Pro...');
          window.open('https://gemini.google.com/app', '_blank', 'noopener');
        };
        var bSvT6 = document.getElementById('btnTab9SavePromptTab6');
        if (bSvT6) bSvT6.onclick = function () {
          var v = (document.getElementById('tab9SuperPromptOutput').value || '').trim();
          if (!v) return MOD_01_CORE_UTILS.AppToast.show('Chưa có Super Prompt để lưu!', 'warn');
          var nm = (document.getElementById('inpTab9AppName').value || 'Dự Án Mới').trim();
          MOD_02_STORAGE_ADAPTER.put('mmo_and_assets', {
            RecordUUID: MOD_01_CORE_UTILS.generateUUID(),
            RecordType: 'PROMPT_ASSET',
            NicheTag: 'SUPER_BRAIN_PROMPT',
            Title: 'Pre-Build Super Prompt: ' + nm.substring(0, 55),
            RawAssetContent: v,
            CompletionPercent: 100
          }).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã lưu Pre-Build Super Prompt vào Kho Vũ Khí (Tab 6)!', 'ok');
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
          });
        };

        var bBridge = document.getElementById('btnTab9AttachBridgeSources');
        if (bBridge) bBridge.onclick = openAttachBridgeSourcesModal;
        var bAgBat = document.getElementById('btnTab9ExportAntigravityBat');
        if (bAgBat) {
          bAgBat.onclick = function () {
            var batTxt = buildAntigravitySetupBat({
              appName: document.getElementById('inpTab9AppName').value,
              appGoal: document.getElementById('inpTab9AppGoal').value,
              stack: document.getElementById('selTab9TargetStack').value
            });
            downloadPlainFile('SETUP_ANTIGRAVITY_KIT.bat', batTxt);
            MOD_01_CORE_UTILS.AppToast.show('Đã tải SETUP_ANTIGRAVITY_KIT.bat! Chạy đúp trong thư mục dự án để tự dựng .agent/ + GEMINI.md + TASK_SPEC.md!', 'ok');
          };
        }
        var bGemMd = document.getElementById('btnTab9ExportGeminiMd');
        if (bGemMd) bGemMd.onclick = function () { downloadPlainFile('GEMINI.md', buildAntigravityGeminiMd()); MOD_01_CORE_UTILS.AppToast.show('Đã tải GEMINI.md chuẩn Google Antigravity!', 'ok'); };
        var bTaskMd = document.getElementById('btnTab9ExportTaskSpec');
        if (bTaskMd) {
          bTaskMd.onclick = function () {
            var ts = buildAntigravityTaskSpecMd({
              appName: document.getElementById('inpTab9AppName').value,
              appGoal: document.getElementById('inpTab9AppGoal').value,
              stack: document.getElementById('selTab9TargetStack').value
            });
            downloadPlainFile('TASK_SPEC.md', ts);
            MOD_01_CORE_UTILS.AppToast.show('Đã tải TASK_SPEC.md sẵn sàng giao cho Antigravity!', 'ok');
          };
        }
        var bExpCl = document.getElementById('btnTab9ExportClaudeMd');
        if (bExpCl) bExpCl.onclick = function () { downloadPlainFile('CLAUDE.md', buildIdeRulesFileContent('CLAUDE')); MOD_01_CORE_UTILS.AppToast.show('Đã tải CLAUDE.md từ Super Brain!', 'ok'); };
        var bExpCu = document.getElementById('btnTab9ExportCursorRules');
        if (bExpCu) bExpCu.onclick = function () { downloadPlainFile('.cursorrules', buildIdeRulesFileContent('CURSOR')); MOD_01_CORE_UTILS.AppToast.show('Đã tải .cursorrules từ Super Brain!', 'ok'); };
        var bExpAg = document.getElementById('btnTab9ExportAgentsMd');
        if (bExpAg) bExpAg.onclick = function () { downloadPlainFile('AGENTS.md', buildIdeRulesFileContent('AGENTS')); MOD_01_CORE_UTILS.AppToast.show('Đã tải AGENTS.md từ Super Brain!', 'ok'); };
        var bExpCx = document.getElementById('btnTab9ExportContextPack');
        if (bExpCx) bExpCx.onclick = function () {
          var pack = buildIdeRulesFileContent('CONTEXT');
          MOD_01_CORE_UTILS.copyPlainText(pack, 'Đã Copy Context Pack siêu gọn (' + pack.length + ' ký tự) tiết kiệm 70% quota AI IDE!');
          downloadPlainFile('VAM_BRAIN_CONTEXT_PACK.md', pack);
        };

        // Phase 3 bindings: 4 AI Assistants + Vision + Consensus + Exports + Neon SQL
        var aiModeBar = document.getElementById('tab9AiModeBar');
        if (aiModeBar) {
          var mPills = aiModeBar.querySelectorAll('[data-t9-aimode]');
          for (var mp = 0; mp < mPills.length; mp++) {
            mPills[mp].onclick = function () {
              state.activeAiMode = this.getAttribute('data-t9-aimode') || 'RAG';
              for (var k = 0; k < mPills.length; k++) mPills[k].classList.toggle('active', mPills[k] === this);
              var qInp = document.getElementById('inpTab9AiQuery');
              var meta = AI_ASSISTANT_PROMPTS[state.activeAiMode];
              if (qInp && meta) qInp.placeholder = meta.placeholder;
            };
          }
        }
        var bRunAi = document.getElementById('btnTab9RunAiAssistant');
        if (bRunAi) bRunAi.onclick = runAiAssistantQuery;
        var qAiInp = document.getElementById('inpTab9AiQuery');
        if (qAiInp) qAiInp.addEventListener('keydown', function (ev) { if (ev.ctrlKey && ev.key === 'Enter') { ev.preventDefault(); runAiAssistantQuery(); } });
        var bCpAns = document.getElementById('btnTab9CopyAiAnswer');
        if (bCpAns) bCpAns.onclick = function () {
          if (!state.lastAiAnswerText) return MOD_01_CORE_UTILS.AppToast.show('Chưa có câu trả lời để Copy.', 'info');
          MOD_01_CORE_UTILS.copyPlainText(state.lastAiAnswerText, 'Đã Copy câu trả lời Super Brain!');
        };
        var bSvAnsT1 = document.getElementById('btnTab9SaveAiAnswerTab1');
        if (bSvAnsT1) bSvAnsT1.onclick = function () {
          if (!state.lastAiAnswerText) return MOD_01_CORE_UTILS.AppToast.show('Chưa có câu trả lời để lưu sang Tab 1.', 'info');
          var qVal = (document.getElementById('inpTab9AiQuery').value || 'Hỏi Đáp Super Brain').trim();
          var bid = MOD_04_TAB1_KNOWLEDGE.startNewBatchId();
          MOD_04_TAB1_KNOWLEDGE.bulkPutDeduplicatedCards([{
            CardUUID: MOD_01_CORE_UTILS.generateUUID(),
            CategoryCode: 'CAT_01',
            SourceType: 'SUPER_BRAIN_AI',
            SourceTitle: 'Super Brain (' + state.activeAiMode + ')',
            SourceUrl: '',
            ConceptTitle: qVal.substring(0, 88),
            CoreSummary3Bullets: state.lastAiAnswerText.substring(0, 1800),
            PracticeStatus: 'NEW',
            RawSourcePreview: state.lastAiAnswerText
          }], bid).then(function () {
            MOD_04_TAB1_KNOWLEDGE.reload();
            MOD_01_CORE_UTILS.AppToast.show('Đã lưu câu trả lời Super Brain thành Thẻ Học Tab 1!', 'ok');
          });
        };

        var bVis = document.getElementById('btnTab9RunVisionExtract');
        if (bVis) bVis.onclick = runGeminiVisionDiagramExtract;
        var bConf = document.getElementById('btnTab9RunConflictAudit');
        if (bConf) bConf.onclick = runAiConflictAuditModal;

        var bExpHtml = document.getElementById('btnTab9ExportPlaybookHtml');
        if (bExpHtml) bExpHtml.onclick = function () {
          var pf = (document.getElementById('selTab9PlaybookPillar') && document.getElementById('selTab9PlaybookPillar').value) || 'ALL';
          var htmlTxt = buildLivingPlaybookHtml(pf);
          var blob = new Blob([htmlTxt], { type: 'text/html;charset=utf-8' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = 'VAM_SUPER_BRAIN_PLAYBOOK_' + pf + '_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.html';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          URL.revokeObjectURL(url);
          MOD_01_CORE_UTILS.AppToast.show('Đã xuất Cẩm Nang Sống (.HTML Offline & In A4)!', 'ok');
        };
        var bExpNblm = document.getElementById('btnTab9ExportNblmMd');
        if (bExpNblm) bExpNblm.onclick = function () {
          downloadPlainFile('VAM_SUPER_BRAIN_NOTEBOOKLM_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.md', buildNotebookLmCleanMarkdown());
          MOD_01_CORE_UTILS.AppToast.show('Đã tải gói .MD siêu sạch cho NotebookLM!', 'ok');
        };
        var bCpNblm = document.getElementById('btnTab9CopyNblmMd');
        if (bCpNblm) bCpNblm.onclick = function () {
          MOD_01_CORE_UTILS.copyPlainText(buildNotebookLmCleanMarkdown(), 'Đã Copy gói Markdown siêu sạch! Đang mở NotebookLM...');
          window.open('https://notebooklm.google.com/', '_blank', 'noopener');
        };
        var bPump5 = document.getElementById('btnTab9PumpTab5');
        if (bPump5) bPump5.onclick = pumpTopAtomsToTab5Mmo;
        var bPump6 = document.getElementById('btnTab9PumpTab6');
        if (bPump6) bPump6.onclick = pumpPromptAtomsToTab6Vault;

        var bCpSql = document.getElementById('btnTab9CopyNeonBrainSql');
        if (bCpSql) bCpSql.onclick = function () { MOD_01_CORE_UTILS.copyPlainText(buildNeonSuperBrainPgvectorSql(), 'Đã Copy SQL Neon pgvector cho Super Brain!'); };
        var bDlSql = document.getElementById('btnTab9DlNeonBrainSql');
        if (bDlSql) bDlSql.onclick = function () { downloadPlainFile('neon_super_brain_pgvector.sql', buildNeonSuperBrainPgvectorSql()); };

        MOD_01_CORE_UTILS.EventBus.on('DB_CHANGED', function () {
          clearTimeout(state.autoSyncTimer);
          state.autoSyncTimer = setTimeout(function () { syncNewSourcesIntoBrainLocal(true); }, 2500);
        });
      }

      return {
        init: function () { bindControls(); return syncNewSourcesIntoBrainLocal(true); },
        reload: reload,
        setSearch: setSearch,
        syncNewSourcesIntoBrainLocal: syncNewSourcesIntoBrainLocal,
        purgeAtomsBySourceRef: purgeAtomsBySourceRef,
        openSourceCitationModal: openSourceCitationModal,
        detectPillarFromText: detectPillarFromText,
        detectAtomTypeFromText: detectAtomTypeFromText,
        PILLARS: PILLARS,
        computeSemanticRedDiff: computeSemanticRedDiff,
        buildPreBuildSuperPromptText: buildPreBuildSuperPromptText,
        buildIdeRulesFileContent: buildIdeRulesFileContent,
        retrieveTopAtomsForQuery: retrieveTopAtomsForQuery,
        renderCitedAnswerHtml: renderCitedAnswerHtml,
        computeConsensusClusters: computeConsensusClusters,
        buildLivingPlaybookHtml: buildLivingPlaybookHtml,
        buildNotebookLmCleanMarkdown: buildNotebookLmCleanMarkdown,
        buildNeonSuperBrainPgvectorSql: buildNeonSuperBrainPgvectorSql,
        buildAntigravityGeminiMd: buildAntigravityGeminiMd,
        buildAntigravityTaskSpecMd: buildAntigravityTaskSpecMd,
        buildAntigravitySetupBat: buildAntigravitySetupBat
      };
    })();
    /* === MODULE MOD_16_SUPER_BRAIN END === */
