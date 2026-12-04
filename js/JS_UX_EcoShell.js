/* =========================================================================
     * === MODULE MOD_23_UX_ECOSHELL START ===
     * V5.4.0 (GD4): DON GON GIAO DIEN, CHONG NGOP & TOI UU RAM LAPTOP CORE i3
     * ========================================================================= */
    var MOD_23_UX_ECOSHELL = (function () {
      var KEY_FOCUS_MODE = 'vam_v53_focus_mode';
      var KEY_ECO_OVERRIDE = 'vam_v53_eco_manual_override';
      var KEY_LAST_BACKUP_TS = 'vam_v53_last_backup_ts';
      var KEY_LAST_BACKUP_CNT = 'vam_v53_last_backup_cnt';
      var KEY_BACKUP_SNOOZE_UNTIL = 'vam_v53_backup_snooze_until';
      var EXPECTED_SERVER_VER = '5.4.0';

      var FOCUS_MODES = {
        all: { label: 'Toàn Bộ', tabs: ['tabHome', 'tab2', 'tab8', 'tab3', 'tab7', 'tab9', 'tab1', 'tab6', 'tab4', 'tab5'] },
        harvest: { label: 'Thu Hoạch', tabs: ['tabHome', 'tab2', 'tab8'] },
        vibecode: { label: 'Vibe Code', tabs: ['tabHome', 'tab9', 'tab3', 'tab1', 'tab6'] }
      };

      var state = {
        focusMode: 'all',
        autoEcoTriggered: false,
        totalRecordsCount: 0,
        searchTimer: null,
        searchPopupOpen: false,
        lastSearchResults: null
      };

      function isLocalhostHost() {
        var h = String(window.location.hostname || '').toLowerCase();
        return h === 'localhost' || h === '127.0.0.1';
      }

      function applyFocusMode(modeKey, silent) {
        var m = FOCUS_MODES[modeKey] ? modeKey : 'all';
        state.focusMode = m;
        MOD_01_CORE_UTILS.safeStorage.set(KEY_FOCUS_MODE, m);

        var allowed = FOCUS_MODES[m].tabs;
        var navItems = document.querySelectorAll('#vamSidebar .vam-sb-item[data-tab]');
        for (var i = 0; i < navItems.length; i++) {
          var t = navItems[i].getAttribute('data-tab');
          navItems[i].style.display = (allowed.indexOf(t) !== -1) ? '' : 'none';
        }
        var groupLbls = document.querySelectorAll('#vamSidebar .vam-sb-group-lbl');
        for (var g = 0; g < groupLbls.length; g++) {
          var lbl = groupLbls[g];
          var sib = lbl.nextElementSibling;
          var anyVisible = false;
          while (sib && !sib.classList.contains('vam-sb-group-lbl')) {
            if (sib.style.display !== 'none') { anyVisible = true; break; }
            sib = sib.nextElementSibling;
          }
          lbl.style.display = anyVisible ? '' : 'none';
        }
        var modeBtns = document.querySelectorAll('[data-vam-focus-mode]');
        for (var b = 0; b < modeBtns.length; b++) {
          modeBtns[b].classList.toggle('active', modeBtns[b].getAttribute('data-vam-focus-mode') === m);
        }
        if (!silent) MOD_01_CORE_UTILS.AppToast.show('Chế độ Tập Trung: ' + FOCUS_MODES[m].label + ' (' + allowed.length + ' khu vực)', 'info');
      }

      function refreshHomeCommandBoard() {
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('social_quarantine', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('video_vault', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('super_brain_atoms', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('repo_vault', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('repo_radar_pool', false).catch(function () { return []; })
        ]).then(function (res) {
          var quars = res[0] || [], videos = res[1] || [], atoms = res[2] || [];
          var cards = res[3] || [], repos = res[4] || [], radar = res[5] || [];
          var totalRecs = quars.length + videos.length + atoms.length + cards.length + repos.length + radar.length;
          state.totalRecordsCount = totalRecs;

          var fbNew = quars.filter(function (q) { return String(q.ReviewStatus || 'PENDING') === 'PENDING' && String(q.QuarantineBin || '') !== 'PURE_SPAM'; }).length;
          var vidNew = videos.filter(function (v) {
            if (typeof MOD_14_TAB8_VIDEO_RADAR !== 'undefined' && MOD_14_TAB8_VIDEO_RADAR.isVideoBrandNew) return MOD_14_TAB8_VIDEO_RADAR.isVideoBrandNew(v);
            return String(v.PipelineStatus || 'NEW') === 'NEW';
          }).length;

          var aiDoneCount = 0, vibePendingCount = 0;
          atoms.forEach(function (a) {
            var isAi = (a.DistilledBy === 'GEMINI_AI' || a.DistilledBy === 'EXPERT_SURGERY' || a.DistilledBy === 'VIDEO_3MIN_STUDIO' || a.DistilledBy === 'PERSONAL_WAR_STORY');
            if (isAi) aiDoneCount++;
            else {
              var isCore = (typeof MOD_20_BRAIN_PRO !== 'undefined')
                ? ((a.TopicClass || MOD_20_BRAIN_PRO.classifyTopicGatekeeper(a.AtomTitle, a.AtomTakeaway, a.Tags, a.SourceType)) === 'VIBE_CORE')
                : true;
              if (isCore) vibePendingCount++;
            }
          });
          var vid3MinDone = videos.filter(function (v) { return Boolean(v && v.DeepDive3MinMd); }).length;

          var setT = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = String(val); };
          setT('homeCmdNewInboxCnt', fbNew + vidNew);
          setT('homeCmdNewInboxSub', fbNew + ' bài FB chờ duyệt | ' + vidNew + ' video NEW (' + vid3MinDone + ' video đã có 3p)');
          setT('homeCmdPendingAiCnt', vibePendingCount);
          setT('homeCmdPendingAiSub', 'Đã chưng cất AI tinh khiết: ' + aiDoneCount + ' / ' + atoms.length + ' hạt');
          setT('homeCmdTotalBrainCnt', atoms.length);
          setT('homeCmdTotalBrainSub', 'Sẵn sàng mở Sổ Tay 8 Chương & Xưởng Thực Chiến GD5');

          evaluateAutoEcoMode(totalRecs);
          evaluateBackupReminder(totalRecs);
        });
      }

      function evaluateAutoEcoMode(totalRecords) {
        var manualOverride = MOD_01_CORE_UTILS.safeStorage.get(KEY_ECO_OVERRIDE, '');
        if (totalRecords > 500 && manualOverride !== 'off') {
          state.autoEcoTriggered = true;
          MOD_00_CONFIG.PAGE_SIZE = 15;
          document.body.classList.add('vam-eco-mode');
          MOD_01_CORE_UTILS.safeStorage.set(MOD_00_CONFIG.STORAGE_KEYS.UI_ECO_MODE, '1');
          var bEco = document.getElementById('btnTopEcoToggle');
          if (bEco) bEco.textContent = 'Siêu Nhẹ RAM (Auto Eco >500): BẬT';
          return true;
        }
        return false;
      }

      function openSlideOverReader(opts) {
        var drawer = document.getElementById('vamSlideReaderDrawer');
        var backdrop = document.getElementById('vamSlideReaderBackdrop');
        if (!drawer || !backdrop) return;
        var ttlEl = document.getElementById('vamSlideReaderTitle');
        var metaEl = document.getElementById('vamSlideReaderMeta');
        var bodyEl = document.getElementById('vamSlideReaderBody');
        var linkEl = document.getElementById('btnSlideReaderOpenUrl');
        var cpEl = document.getElementById('btnSlideReaderCopy');
        var jumpEl = document.getElementById('btnSlideReaderJumpTab');

        var plainText = String((opts && opts.text) || '');
        var url = String((opts && opts.url) || '');
        if (ttlEl) ttlEl.textContent = String((opts && opts.title) || 'Đọc Nhanh');
        if (metaEl) metaEl.textContent = String((opts && opts.meta) || '');
        if (bodyEl) {
          if (opts && opts.bodyHtml) bodyEl.innerHTML = opts.bodyHtml;
          else bodyEl.textContent = plainText;
        }
        if (linkEl) {
          if (url) { linkEl.style.display = 'inline-flex'; linkEl.href = url; }
          else { linkEl.style.display = 'none'; }
        }
        if (cpEl) cpEl.onclick = function () { MOD_01_CORE_UTILS.copyPlainText(plainText || (bodyEl ? bodyEl.innerText : ''), 'Đã Copy nội dung!'); };
        if (jumpEl) {
          if (opts && typeof opts.onJump === 'function') {
            jumpEl.style.display = 'inline-flex';
            jumpEl.textContent = opts.jumpLabel || 'Mở Trong Tab Gốc';
            jumpEl.onclick = function () { closeSlideOverReader(); opts.onJump(); };
          } else {
            jumpEl.style.display = 'none';
          }
        }
        backdrop.classList.add('open');
        drawer.classList.add('open');
      }

      function closeSlideOverReader() {
        var drawer = document.getElementById('vamSlideReaderDrawer');
        var backdrop = document.getElementById('vamSlideReaderBackdrop');
        if (drawer) drawer.classList.remove('open');
        if (backdrop) backdrop.classList.remove('open');
      }

      function runGroupedGlobalSearch(queryRaw) {
        var q = String(queryRaw || '').trim().toLowerCase();
        if (q.length < 2) return Promise.resolve({ query: q, brain: [], social: [], videos: [], repos: [], total: 0 });

        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('super_brain_atoms', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('video_vault', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('repo_vault', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('repo_radar_pool', false).catch(function () { return []; })
        ]).then(function (res) {
          var atoms = res[0] || [], cards = res[1] || [], videos = res[2] || [], repos = res[3] || [], radar = res[4] || [];
          var mBrain = atoms.filter(function (a) {
            return ((a.AtomTitle || '') + ' ' + (a.AtomTakeaway || '') + ' ' + (a.SourceCode || '') + ' ' + (a.Tags || '')).toLowerCase().indexOf(q) !== -1;
          }).slice(0, 6).map(function (a) {
            return { id: a.AtomUUID, code: a.SourceCode, title: a.AtomTitle || '', snippet: String(a.AtomTakeaway || '').substring(0, 140), fullText: a.AtomTakeaway || '', url: a.SourceUrl || '' };
          });
          var mSocial = cards.filter(function (c) {
            return ((c.ConceptTitle || '') + ' ' + (c.CoreSummary3Bullets || '') + ' ' + (c.RawSourcePreview || '')).toLowerCase().indexOf(q) !== -1;
          }).slice(0, 6).map(function (c) {
            return { id: c.CardUUID, title: c.ConceptTitle || 'Bài viết', snippet: String(c.CoreSummary3Bullets || c.RawSourcePreview || '').substring(0, 140), fullText: String(c.RawSourcePreview || c.CoreSummary3Bullets || ''), url: c.SourceUrl || '' };
          });
          var mVideos = videos.filter(function (v) {
            return ((v.Title || '') + ' ' + (v.ChannelName || '') + ' ' + (v.DeepDive3MinMd || '') + ' ' + (v.DescriptionPreview || '')).toLowerCase().indexOf(q) !== -1;
          }).slice(0, 6).map(function (v) {
            return { id: v.VideoUUID, title: v.Title || 'Video', has3Min: Boolean(v.DeepDive3MinMd), snippet: String(v.DeepDive3MinMd || v.DescriptionPreview || '').substring(0, 140), fullText: String(v.DeepDive3MinMd || v.DescriptionPreview || ''), url: v.VideoUrl || '' };
          });
          var seenRepo = {}, mRepos = [];
          repos.forEach(function (r) {
            if (mRepos.length >= 6) return;
            if (((r.RepoFullName || '') + ' ' + (r.CanDoSummary || '')).toLowerCase().indexOf(q) !== -1) {
              var k = String(r.RepoFullName || '').toLowerCase();
              if (!seenRepo[k]) { seenRepo[k] = true; mRepos.push({ id: r.RepoUUID, title: r.RepoFullName, snippet: String(r.CanDoSummary || '').substring(0, 140), fullText: String(r.CanDoSummary || ''), url: r.RepoUrl || '' }); }
            }
          });
          radar.forEach(function (rd) {
            if (mRepos.length >= 6) return;
            if (((rd.RepoKey || '') + ' ' + (rd.Description || '') + ' ' + (rd.CategoryVi || '')).toLowerCase().indexOf(q) !== -1) {
              var k = String(rd.RepoKey || '').toLowerCase();
              if (!seenRepo[k]) { seenRepo[k] = true; mRepos.push({ id: rd.RepoKey, title: rd.RepoKey, snippet: String(rd.Description || rd.CategoryVi || '').substring(0, 140), fullText: String(rd.Description || rd.ViReviewNote || ''), url: rd.RepoUrl || ('https://github.com/' + rd.RepoKey) }); }
            }
          });
          var out = { query: q, brain: mBrain, social: mSocial, videos: mVideos, repos: mRepos, total: mBrain.length + mSocial.length + mVideos.length + mRepos.length };
          state.lastSearchResults = out;
          return out;
        });
      }

      function renderGlobalSearchPopup(resObj) {
        var pop = document.getElementById('vamGlobalSearchPopover');
        if (!pop) return;
        if (!resObj || !resObj.query || resObj.query.length < 2) { pop.classList.remove('open'); state.searchPopupOpen = false; return; }
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        if (resObj.total === 0) {
          pop.innerHTML = '<div style="padding:12px;font-size:12.5px;color:var(--text-sub);">Không tìm thấy kết quả cho "<strong>' + esc(resObj.query) + '</strong>".</div>';
          pop.classList.add('open'); state.searchPopupOpen = true; return;
        }
        function buildGrp(key, label, items, badgeCls) {
          if (!items || items.length === 0) return '';
          return '<div class="vam-gsp-group"><div class="vam-gsp-head">' + esc(label) + ' (' + items.length + ')</div>' +
            items.map(function (it, idx) {
              return '<button type="button" class="vam-gsp-row" data-gsp-grp="' + key + '" data-gsp-idx="' + idx + '">' +
                '<div style="display:flex;gap:5px;align-items:center;">' +
                  (it.code ? ('<span class="badge ' + badgeCls + '" style="font-size:10px;">[' + esc(it.code) + ']</span>') : '') +
                  (it.has3Min ? '<span class="badge badge-green" style="font-size:10px;">3 phút</span>' : '') +
                  '<strong style="font-size:12.5px;color:var(--text-main);">' + esc(it.title) + '</strong>' +
                '</div><div class="muted" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(it.snippet) + '</div></button>';
            }).join('') + '</div>';
        }
        pop.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border-bottom:1px solid var(--border);font-size:11.5px;">' +
            '<span>Tìm thấy <strong>' + resObj.total + '</strong> kết quả phân nhóm cho "<strong>' + esc(resObj.query) + '</strong>"</span>' +
            '<button type="button" class="btn" id="btnCloseGspPop" style="padding:1px 7px;font-size:11px;">Đóng (Esc)</button>' +
          '</div>' +
          buildGrp('brain', 'Quy Tắc Super Brain (Tab 9)', resObj.brain, 'badge-blue') +
          buildGrp('social', 'Bài Facebook & Thẻ Học (Tab 1 / 2)', resObj.social, 'badge-green') +
          buildGrp('videos', 'Video YouTube & Phân Tích 3 Phút (Tab 8)', resObj.videos, 'badge-red') +
          buildGrp('repos', 'GitHub Repo & Kho Đãi Vàng (Tab 3)', resObj.repos, 'badge-amber');
        pop.classList.add('open'); state.searchPopupOpen = true;
        var bCl = document.getElementById('btnCloseGspPop');
        if (bCl) bCl.onclick = function () { pop.classList.remove('open'); state.searchPopupOpen = false; };
        var rows = pop.querySelectorAll('[data-gsp-grp]');
        for (var i = 0; i < rows.length; i++) {
          rows[i].onclick = function () {
            var grp = this.getAttribute('data-gsp-grp'), idx = Number(this.getAttribute('data-gsp-idx'));
            var item = (resObj[grp] || [])[idx];
            if (!item) return;
            pop.classList.remove('open'); state.searchPopupOpen = false;
            var jumpMap = { brain: { tab: 'tab9', label: 'Mở Tab 9' }, social: { tab: 'tab2', label: 'Mở Tab 2' }, videos: { tab: 'tab8', label: 'Mở Tab 8' }, repos: { tab: 'tab3', label: 'Mở Tab 3' } };
            var jm = jumpMap[grp] || { tab: 'tab1', label: 'Mở Tab Gốc' };
            openSlideOverReader({
              title: (item.code ? ('[' + item.code + '] ') : '') + item.title,
              meta: 'Tìm kiếm toàn cục Ctrl+K | Nhóm: ' + grp.toUpperCase(),
              text: item.fullText || item.snippet,
              url: item.url,
              jumpLabel: jm.label,
              onJump: function () { VAM_APP.switchTab(jm.tab); }
            });
          };
        }
      }

      function setLightUi(dotId, colorName, tipText) {
        var el = document.getElementById(dotId);
        if (!el) return;
        el.className = 'vam-st-dot dot-' + colorName;
        if (el.parentElement) el.parentElement.title = tipText;
      }

      function showLocalPortVersionWarning(msg) {
        var bar = document.getElementById('vamLocalPortWarnBanner');
        var txt = document.getElementById('vamLocalPortWarnText');
        if (!bar || !txt) return;
        txt.textContent = msg;
        bar.style.display = 'flex';
      }

      function refreshThreeStatusLightsAndVersionGuard() {
        var keysRaw = String(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.GEMINI_KEYS, '') || '');
        var keyList = keysRaw.split(/[\r\n,;]+/).map(function (k) { return k.trim(); }).filter(function (k) { return k.length >= 20; });
        setLightUi('vamLightKeys', keyList.length > 0 ? 'green' : 'red', keyList.length > 0 ? ('Gemini Keys: ' + keyList.length + ' Key sẵn sàng') : 'Gemini Keys: Chưa nạp Key');

        var gasUrl = String(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.GAS_URL, '') || '').trim();
        setLightUi('vamLightGas', gasUrl ? 'green' : 'amber', gasUrl ? 'Cloud GAS/Sheets: Đã kết nối' : 'Cloud GAS/Sheets: Đang chạy cách ly Local');

        if (!isLocalhostHost()) {
          setLightUi('vamLightLocal', 'green', 'Đang chạy trên Cloud (Vercel/Web)');
          return Promise.resolve();
        }
        return fetch('/api/ping-local', { cache: 'no-store' }).then(function (r) {
          if (!r.ok) {
            setLightUi('vamLightLocal', 'amber', 'Local Server bản cũ');
            showLocalPortVersionWarning('Cổng 8080 đang chạy server bản cũ (chưa có cổng bóc sub). Hãy tắt cửa sổ đen cũ rồi nhấp đúp 00_CHAY_TEST_LOCAL.bat của bản V5.4.0!');
            return;
          }
          return r.json().then(function (j) {
            var sVer = String((j && j.serverVersion) || '');
            if (j && j.ok) {
              setLightUi('vamLightLocal', 'green', 'Local Sub Engine: Đang chạy (' + (sVer || 'V5') + ')');
              if (sVer && sVer !== EXPECTED_SERVER_VER) {
                showLocalPortVersionWarning('Cảnh báo lệch phiên bản cổng 8080: Cửa sổ đen đang chạy server bản ' + sVer + ' trong khi giao diện là bản ' + EXPECTED_SERVER_VER + '. Hãy tắt cửa sổ đen cũ và chạy lại 00_CHAY_TEST_LOCAL.bat mới nhất!');
              }
            } else {
              setLightUi('vamLightLocal', 'red', 'Local Sub Engine không phản hồi');
            }
          });
        }).catch(function () {
          setLightUi('vamLightLocal', 'amber', 'Không phát hiện 00_VAM_LOCAL_SERVER.py trên cổng 8080');
        });
      }

      function recordBackupCompletedNow() {
        MOD_01_CORE_UTILS.safeStorage.set(KEY_LAST_BACKUP_TS, String(Date.now()));
        MOD_01_CORE_UTILS.safeStorage.set(KEY_LAST_BACKUP_CNT, String(state.totalRecordsCount || 0));
        var bar = document.getElementById('vamBackupReminderBanner');
        if (bar) bar.style.display = 'none';
      }

      function evaluateBackupReminder(currentTotalRecords) {
        var bar = document.getElementById('vamBackupReminderBanner');
        var txt = document.getElementById('vamBackupReminderText');
        if (!bar || !txt) return false;
        var now = Date.now();
        var snoozeUntil = Number(MOD_01_CORE_UTILS.safeStorage.get(KEY_BACKUP_SNOOZE_UNTIL, '0') || 0);
        if (snoozeUntil > now) { bar.style.display = 'none'; return false; }

        var lastTs = Number(MOD_01_CORE_UTILS.safeStorage.get(KEY_LAST_BACKUP_TS, '0') || 0);
        var lastCnt = Number(MOD_01_CORE_UTILS.safeStorage.get(KEY_LAST_BACKUP_CNT, '0') || 0);
        var daysSince = lastTs > 0 ? Math.floor((now - lastTs) / 86400000) : 99;
        var addedSince = Math.max(0, Number(currentTotalRecords || 0) - lastCnt);

        if (currentTotalRecords >= 50 && (daysSince >= 7 || addedSince >= 100)) {
          var reason = lastTs === 0
            ? ('Kho dữ liệu đạt ' + currentTotalRecords + ' bản ghi và chưa có lần sao lưu JSON nào.')
            : ('Đã ' + daysSince + ' ngày kể từ lần sao lưu cuối (+' + addedSince + ' bản ghi mới).');
          txt.textContent = 'Nhắc sao lưu an toàn: ' + reason + ' Hãy tải 1 bản Backup JSON về máy!';
          bar.style.display = 'flex';
          return true;
        }
        bar.style.display = 'none';
        return false;
      }

      function bindToolbarDropdown(toggleBtnId, menuId) {
        var btn = document.getElementById(toggleBtnId), menu = document.getElementById(menuId);
        if (!btn || !menu) return;
        btn.onclick = function (ev) { ev.stopPropagation(); menu.classList.toggle('open'); };
        document.addEventListener('click', function (ev) {
          if (menu.classList.contains('open') && !menu.contains(ev.target) && ev.target !== btn) menu.classList.remove('open');
        });
      }

      function bindControls() {
        var modeBtns = document.querySelectorAll('[data-vam-focus-mode]');
        for (var i = 0; i < modeBtns.length; i++) modeBtns[i].onclick = function () { applyFocusMode(this.getAttribute('data-vam-focus-mode'), false); };

        var bH1 = document.getElementById('btnHomeCmdGoInbox');
        if (bH1) bH1.onclick = function () { VAM_APP.switchTab('tab2'); };
        var bH1v = document.getElementById('btnHomeCmdGoVidNew');
        if (bH1v) bH1v.onclick = function () { VAM_APP.switchTab('tab8'); };
        var bH2 = document.getElementById('btnHomeCmdGoDistill');
        if (bH2) bH2.onclick = function () { VAM_APP.switchTab('tab9'); if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.switchBrainMode) MOD_16_SUPER_BRAIN.switchBrainMode('brainpro'); };
        var bH3 = document.getElementById('btnHomeCmdGoPlaybook');
        if (bH3) bH3.onclick = function () { VAM_APP.switchTab('tab9'); if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.switchBrainMode) MOD_16_SUPER_BRAIN.switchBrainMode('sop'); };

        bindToolbarDropdown('btnTab2MoreTools', 'tab2MoreToolsMenu');
        bindToolbarDropdown('btnTab3MoreTools', 'tab3MoreToolsMenu');
        bindToolbarDropdown('btnTab8MoreTools', 'tab8MoreToolsMenu');

        var bCloseSr = document.getElementById('btnCloseSlideReader'), srBack = document.getElementById('vamSlideReaderBackdrop');
        if (bCloseSr) bCloseSr.onclick = closeSlideOverReader;
        if (srBack) srBack.onclick = closeSlideOverReader;
        document.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape') {
            closeSlideOverReader();
            var pop = document.getElementById('vamGlobalSearchPopover');
            if (pop) pop.classList.remove('open');
          }
        });

        document.addEventListener('click', function (ev) {
          var btnAtom = ev.target && ev.target.closest ? ev.target.closest('[data-vam-slide-atom]') : null;
          if (btnAtom) {
            ev.stopPropagation();
            MOD_02_STORAGE_ADAPTER.getByKey('super_brain_atoms', btnAtom.getAttribute('data-vam-slide-atom')).then(function (a) {
              if (!a) return;
              openSlideOverReader({
                title: '[' + (a.SourceCode || 'ATOM') + '] ' + (a.AtomTitle || ''),
                meta: 'Super Brain | ' + (a.PillarCode || '') + ' | ' + (a.AtomType || ''),
                text: String(a.AtomTakeaway || '') + '\n\n---\nNguồn: ' + (a.SourceTitle || '') + '\nTags: ' + (a.Tags || ''),
                url: a.SourceUrl || ''
              });
            });
            return;
          }
          var btnCard = ev.target && ev.target.closest ? ev.target.closest('[data-vam-slide-card]') : null;
          if (btnCard) {
            ev.stopPropagation();
            MOD_02_STORAGE_ADAPTER.getByKey('knowledge_cards', btnCard.getAttribute('data-vam-slide-card')).then(function (c) {
              if (!c) return;
              openSlideOverReader({
                title: c.ConceptTitle || 'Bài viết Facebook',
                meta: 'Nguồn: ' + (c.SourceTitle || 'Social Radar') + ' | Ngày: ' + String(c.PostPublishedAt || c.CreatedAt || '').slice(0, 10),
                text: String(c.RawSourcePreview || c.CoreSummary3Bullets || ''),
                url: c.SourceUrl || ''
              });
            });
            return;
          }
          var btnQuar = ev.target && ev.target.closest ? ev.target.closest('[data-vam-slide-quar]') : null;
          if (btnQuar) {
            ev.stopPropagation();
            MOD_02_STORAGE_ADAPTER.getByKey('social_quarantine', btnQuar.getAttribute('data-vam-slide-quar')).then(function (q) {
              if (!q) return;
              openSlideOverReader({
                title: (q.SourceName || 'Social') + ' — Khu Cách Ly',
                meta: 'Nguồn: ' + (q.SourceName || '') + ' | Lý do: ' + (q.FilterReason || ''),
                text: String(q.PostPreview || ''),
                url: q.PostUrl || ''
              });
            });
          }
        });

        var gInp = document.getElementById('globalSearchInput');
        if (gInp) {
          gInp.addEventListener('input', function () {
            var val = this.value || '';
            if (state.searchTimer) clearTimeout(state.searchTimer);
            if (val.trim().length < 2 || /^https?:\/\//i.test(val.trim())) {
              var pop = document.getElementById('vamGlobalSearchPopover');
              if (pop) pop.classList.remove('open');
              return;
            }
            state.searchTimer = setTimeout(function () { runGroupedGlobalSearch(val).then(renderGlobalSearchPopup); }, 220);
          });
          document.addEventListener('click', function (ev) {
            var pop = document.getElementById('vamGlobalSearchPopover');
            if (pop && pop.classList.contains('open') && !pop.contains(ev.target) && ev.target !== gInp) pop.classList.remove('open');
          });
        }

        var bEco = document.getElementById('btnTopEcoToggle');
        if (bEco) {
          bEco.addEventListener('click', function () {
            setTimeout(function () {
              var isOn = document.body.classList.contains('vam-eco-mode');
              MOD_01_CORE_UTILS.safeStorage.set(KEY_ECO_OVERRIDE, isOn ? 'on' : 'off');
              MOD_00_CONFIG.PAGE_SIZE = isOn ? 15 : 20;
            }, 60);
          });
        }

        var bBakNow = document.getElementById('btnBackupRemNow');
        if (bBakNow) bBakNow.onclick = function () { var eb = document.getElementById('btnExportJson'); if (eb) eb.click(); recordBackupCompletedNow(); };
        var bBakSnooze = document.getElementById('btnBackupRemSnooze');
        if (bBakSnooze) bBakSnooze.onclick = function () {
          MOD_01_CORE_UTILS.safeStorage.set(KEY_BACKUP_SNOOZE_UNTIL, String(Date.now() + 3 * 86400000));
          var bar = document.getElementById('vamBackupReminderBanner');
          if (bar) bar.style.display = 'none';
        };
        var origExpBtn = document.getElementById('btnExportJson');
        if (origExpBtn) origExpBtn.addEventListener('click', recordBackupCompletedNow);

        var bCloseWarn = document.getElementById('btnCloseLocalPortWarn');
        if (bCloseWarn) bCloseWarn.onclick = function () { var bar = document.getElementById('vamLocalPortWarnBanner'); if (bar) bar.style.display = 'none'; };

        MOD_01_CORE_UTILS.EventBus.on('DB_CHANGED', function () {
          refreshHomeCommandBoard();
          refreshThreeStatusLightsAndVersionGuard();
        });
      }

      return {
        init: function () {
          bindControls();
          applyFocusMode(MOD_01_CORE_UTILS.safeStorage.get(KEY_FOCUS_MODE, 'all'), true);
          return Promise.all([refreshHomeCommandBoard(), refreshThreeStatusLightsAndVersionGuard()]);
        },
        applyFocusMode: applyFocusMode,
        refreshHomeCommandBoard: refreshHomeCommandBoard,
        openSlideOverReader: openSlideOverReader,
        closeSlideOverReader: closeSlideOverReader,
        runGroupedGlobalSearch: runGroupedGlobalSearch,
        evaluateAutoEcoMode: evaluateAutoEcoMode,
        evaluateBackupReminder: evaluateBackupReminder,
        refreshThreeStatusLightsAndVersionGuard: refreshThreeStatusLightsAndVersionGuard,
        FOCUS_MODES: FOCUS_MODES
      };
    })();
    /* === MODULE MOD_23_UX_ECOSHELL END === */
