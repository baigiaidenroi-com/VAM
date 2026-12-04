/* =========================================================================
     * === MODULE MOD_22_CROSSTAB_BRIDGE START ===
     * V5.2.0 GIAI DOAN 3 — LIEN THONG XUYEN TAB & LAM SACH DU LIEU DAU VAO
     * 1. Day Toan Bo Link GitHub Tu Bai Facebook (Tab 2) -> Kho Dai Vang Tab 3 (facebook_curated + Consensus)
     * 2. Boc Tu Dong Repo & Cong Cu AI Tu Loi Thoai / Ho So Video 3 Phut -> Day Tab 3 & Tab 7 (1-Click)
     * 3. Ban Do Lien Ket Cheo & Don Trung Xuyen Tab (Cross-Tab Entity Linker: FB + Video + Repo + App + Brain)
     * 4. Lich Su Tien Hoa Kho Tri Thuc Hang Tuan (Weekly Knowledge Changelog)
     * 5. Khung Keo Tha Nap Hang Loat File Markdown/Text (.md/.txt) Thang Vao Super Brain ([MD-xxxx])
     * ========================================================================= */
    var MOD_22_CROSSTAB_BRIDGE = (function () {
      var CHANGELOG_META_KEY = 'tab9_weekly_knowledge_changelog_v1';
      var MD_DOCS_META_KEY = 'tab9_imported_markdown_docs_v1';

      var ENTITY_PATTERNS = [
        { key: 'claude_code',  label: 'Claude Code',     re: /\bclaude\s*code\b|claude\.md/i },
        { key: 'cursor_ide',   label: 'Cursor IDE',      re: /\bcursor\b|cursorrules/i },
        { key: 'antigravity',  label: 'Antigravity IDE', re: /\bantigravity\b|\.agent\/skills/i },
        { key: 'mcp_protocol', label: 'MCP Server',      re: /\bmcp\b|model\s*context\s*protocol/i },
        { key: 'gemini_api',   label: 'Gemini API',      re: /\bgemini\b|gemini\.md/i },
        { key: 'notebooklm',   label: 'NotebookLM',      re: /\bnotebooklm\b/i },
        { key: 'n8n_auto',     label: 'n8n Automation',  re: /\bn8n\b/i },
        { key: 'firecrawl',    label: 'Firecrawl',       re: /\bfirecrawl\b/i },
        { key: 'yt_dlp',       label: 'yt-dlp',          re: /\byt-dlp\b/i },
        { key: 'whisper_ai',   label: 'Whisper / STT',   re: /\b(?:faster-?)?whisper\b/i },
        { key: 'supabase',     label: 'Supabase',        re: /\bsupabase\b/i },
        { key: 'neon_pg',      label: 'Neon Postgres',   re: /\bneon\b|pgvector/i },
        { key: 'pocketbase',   label: 'PocketBase',      re: /\bpocketbase\b/i },
        { key: 'vercel',       label: 'Vercel',          re: /\bvercel\b/i },
        { key: 'apps_script',  label: 'Apps Script GAS', re: /apps\s*script|\bgas\b/i },
        { key: 'playwright',   label: 'Playwright',      re: /\bplaywright\b/i },
        { key: 'remotion',     label: 'Remotion Video',  re: /\bremotion\b/i },
        { key: 'ollama',       label: 'Ollama Local',    re: /\bollama\b/i },
        { key: 'openrouter',   label: 'OpenRouter',      re: /\bopenrouter\b/i },
        { key: 'docker',       label: 'Docker / Container', re: /\bdocker\b|\bkiri\b/i },
        { key: 'cloudflare',   label: 'Cloudflare',      re: /\bcloudflare\b/i },
        { key: 'langgraph',    label: 'LangGraph / CrewAI', re: /\blanggraph\b|\bcrewai\b|\bautogen\b/i },
        { key: 'tailwind',     label: 'Tailwind CSS',    re: /\btailwind\b/i },
        { key: 'tampermonkey', label: 'Tampermonkey',    re: /\btampermonkey\b|userscript/i },
        { key: 'codex_cli',    label: 'OpenAI Codex',    re: /\bcodex\b/i },
        { key: 'windsurf',     label: 'Windsurf / Cline', re: /\bwindsurf\b|\bcline\b|\broo\s*code\b/i }
      ];

      var state = {
        entityIndex: [],
        entitySearch: '',
        onlyMultiTabEntities: true,
        changelogList: [],
        importedMdDocs: {},
        video3MinList: [],
        isBusyMd: false,
        lastSyncStatsText: ''
      };

      function shortHash4(str) {
        var s = String(str || '');
        var h = 2166136261;
        for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
        return ('0000' + (h % 9999)).slice(-4);
      }

      function getIsoWeekKey(dateObj) {
        var d = dateObj ? new Date(dateObj.getTime()) : new Date();
        d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
        var week1 = new Date(d.getFullYear(), 0, 4);
        var wn = 1 + Math.round(((d.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7);
        return d.getFullYear() + '-W' + (wn < 10 ? ('0' + wn) : String(wn));
      }

      function deobfuscateQuick(txt) {
        return String(txt || '')
          .replace(/\bgithub\s*(?:\[\.\s*\]|\(\.\s*\)|\[dot\])\s*com/gi, 'github.com')
          .replace(/\bhxxps?:\/\//gi, 'https://');
      }

      function extractCleanGithubKeysFromText(rawText) {
        var norm = deobfuscateQuick(rawText);
        var re = /(?:https?:\/\/)?(?:www\.)?github\.com\/([A-Za-z0-9_.-]{1,60}\/[A-Za-z0-9_.-]{1,100})/gi;
        var out = [];
        var seen = {};
        var badOwners = { features:1, topics:1, explore:1, marketplace:1, pricing:1, login:1, signup:1, settings:1, notifications:1, issues:1, pulls:1, trending:1, sponsors:1, orgs:1, about:1, search:1, collections:1 };
        var m;
        while ((m = re.exec(norm)) !== null) {
          var rawPair = String(m[1] || '').replace(/\.git$/i, '').replace(/[),.;:!?'"\]]+$/, '');
          var parts = rawPair.split('/');
          if (parts.length !== 2) continue;
          var owner = parts[0].toLowerCase();
          var repo = parts[1].replace(/[#?].*$/, '');
          if (!owner || !repo || badOwners[owner] || repo.length < 2) continue;
          var key = (owner + '/' + repo).toLowerCase();
          if (!seen[key]) { seen[key] = true; out.push(key); }
        }
        return out;
      }

      /* === 1. CHUYEN TU DONG ALL LINK GITHUB TU FACEBOOK (TAB 2) -> KHO DAI VANG TAB 3 === */
      function syncFacebookGithubLinksToRepoRadar(silent) {
        if (typeof MOD_17_REPO_RADAR === 'undefined' || !MOD_17_REPO_RADAR.mergeRadarRecordsLocal) {
          if (!silent) MOD_01_CORE_UTILS.AppToast.show('Chưa nạp module Kho Đãi Vàng (Tab 3).', 'warn');
          return Promise.resolve({ ok: false });
        }
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('social_quarantine', false).catch(function () { return []; })
        ]).then(function (res) {
          var cards = res[0] || [];
          var quars = res[1] || [];
          var byRepo = {};

          function scanRecord(txt, title, sourceName) {
            var keys = extractCleanGithubKeysFromText(txt);
            keys.forEach(function (k) {
              if (!byRepo[k]) {
                byRepo[k] = {
                  RepoKey: k,
                  RepoUrl: 'https://github.com/' + k,
                  SourcesJson: JSON.stringify(['facebook_curated']),
                  CategoryVi: 'Từ bài Facebook (' + String(sourceName || 'Social Radar').substring(0, 32) + ')',
                  Description: String(title || '').substring(0, 260),
                  ViReviewNote: 'Phát hiện từ bài Facebook: ' + String(title || '').substring(0, 220)
                };
              }
            });
          }

          cards.forEach(function (c) {
            var st = String(c.SourceType || '').toUpperCase();
            if (st && st.indexOf('FACEBOOK') === -1 && st.indexOf('SOCIAL') === -1 && st.indexOf('THREADS') === -1 && !/facebook\.com/i.test(String(c.SourceUrl || ''))) return;
            scanRecord((c.ConceptTitle || '') + '\n' + (c.RawSourcePreview || '') + '\n' + (c.CoreSummary3Bullets || '') + '\n' + (c.SourceUrl || ''), c.ConceptTitle, c.SourceTitle);
          });
          quars.forEach(function (q) {
            if (String(q.QuarantineBin || '') === 'PURE_SPAM') return;
            scanRecord((q.PostPreview || '') + '\n' + (q.DetectedToolOrRepoNames || '') + '\n' + (q.PostUrl || ''), String(q.PostPreview || '').split('\n')[0], q.SourceName);
          });

          var incoming = Object.keys(byRepo).map(function (k) { return byRepo[k]; });
          if (incoming.length === 0) {
            if (!silent) MOD_01_CORE_UTILS.AppToast.show('Chưa tìm thấy đường dẫn GitHub nào trong các bài Facebook hiện có.', 'info');
            return { ok: true, found: 0, added: 0, consensusHits: 0 };
          }

          var hasGas = Boolean(String(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.GAS_URL, '') || '').trim());
          return MOD_17_REPO_RADAR.mergeRadarRecordsLocal(incoming, hasGas).then(function (mRes) {
            var added = (mRes && mRes.addedCnt) || 0;
            var updated = (mRes && mRes.updatedCnt) || 0;
            var hits = (mRes && mRes.consensusHits) || 0;
            state.lastSyncStatsText = 'Đã quét ' + incoming.length + ' Repo GitHub từ Facebook -> Thêm mới +' + added + ' | Cập nhật đồng thuận: ' + updated + ' | Trùng TopRepo/PhanDongGiang (>=2 nguồn): ' + hits + '!';
            if (!silent) MOD_01_CORE_UTILS.AppToast.show(state.lastSyncStatsText, 'ok');
            if (MOD_17_REPO_RADAR.reload) MOD_17_REPO_RADAR.reload();
            return { ok: true, found: incoming.length, added: added, updated: updated, consensusHits: hits };
          });
        });
      }

      /* === 2. TU DONG BOC LINK REPO & CONG CU AI TU LOI THOAI / HO SO VIDEO 3 PHUT (TAB 8) === */
      function extractResourcesFromVideoDeepDive(videoObj, rawTranscriptText) {
        var combined = [
          (videoObj && videoObj.Title) || '',
          (videoObj && videoObj.DescriptionPreview) || '',
          (videoObj && videoObj.DeepDive3MinMd) || '',
          String(rawTranscriptText || '')
        ].join('\n');

        var ghRepos = extractCleanGithubKeysFromText(combined);

        var urlRe = /https?:\/\/[^\s"'<>\]\)]+/gi;
        var webApps = [];
        var seenDom = {};
        var skipHosts = /youtube\.com|youtu\.be|github\.com|facebook\.com|fb\.com|twitter\.com|x\.com|instagram\.com|tiktok\.com|linkedin\.com|google\.com\/search|drive\.google\.com|bit\.ly|t\.me|discord\.gg/i;
        var m;
        while ((m = urlRe.exec(deobfuscateQuick(combined))) !== null) {
          var cleanU = m[0].replace(/[),.;:!?'"\]]+$/, '');
          try {
            var u = new URL(cleanU);
            if (skipHosts.test(u.hostname + u.pathname)) continue;
            var dom = u.hostname.replace(/^www\./i, '').toLowerCase();
            if (!dom || dom.indexOf('.') === -1 || seenDom[dom]) continue;
            seenDom[dom] = true;
            webApps.push({ name: dom, url: u.origin + (u.pathname.length > 1 && u.pathname.length < 40 ? u.pathname : '') });
          } catch (e) {}
        }

        var toolMentions = [];
        ENTITY_PATTERNS.forEach(function (ep) {
          if (ep.re.test(combined)) toolMentions.push(ep.label);
        });

        return {
          githubRepos: ghRepos.slice(0, 25),
          webApps: webApps.slice(0, 20),
          toolMentions: toolMentions.slice(0, 15)
        };
      }

      function pushExtractedVideoReposToTab3(videoObj, repoKeys) {
        var keys = Array.isArray(repoKeys) ? repoKeys : [];
        if (keys.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Không có link GitHub Repo nào để đẩy sang Tab 3.', 'info');
        if (typeof MOD_17_REPO_RADAR === 'undefined' || !MOD_17_REPO_RADAR.mergeRadarRecordsLocal) {
          return MOD_01_CORE_UTILS.AppToast.show('Module Kho Đãi Vàng Tab 3 chưa sẵn sàng.', 'warn');
        }
        var incoming = keys.map(function (k) {
          return {
            RepoKey: k,
            RepoUrl: 'https://github.com/' + k,
            SourcesJson: JSON.stringify(['video_3min_extracted']),
            CategoryVi: 'Bóc từ Video 3p (' + String((videoObj && videoObj.ChannelName) || 'YouTube').substring(0, 28) + ')',
            Description: 'Nhắc tới trong video: ' + String((videoObj && videoObj.Title) || '').substring(0, 200),
            ViReviewNote: 'Tự động bóc từ lời thoại/tóm tắt 3 phút: ' + String((videoObj && videoObj.VideoUrl) || '')
          };
        });
        var hasGas = Boolean(String(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.GAS_URL, '') || '').trim());
        return MOD_17_REPO_RADAR.mergeRadarRecordsLocal(incoming, hasGas).then(function (r) {
          MOD_01_CORE_UTILS.AppToast.show('Đã đẩy ' + keys.length + ' Repo từ Video sang Kho Đãi Vàng Tab 3 (+' + ((r && r.addedCnt) || 0) + ' mới, ' + ((r && r.consensusHits) || 0) + ' đồng thuận)!', 'ok');
          if (MOD_17_REPO_RADAR.reload) MOD_17_REPO_RADAR.reload();
        });
      }

      function pushExtractedVideoAppsToTab7(videoObj, webAppsArr) {
        var list = Array.isArray(webAppsArr) ? webAppsArr : [];
        if (list.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Không có link Web App/Tool nào để đẩy sang Tab 7.', 'info');
        return MOD_02_STORAGE_ADAPTER.getAll('ai_apps', true).then(function (existing) {
          var seenDom = {};
          (existing || []).forEach(function (a) { if (a && a.DomainKey) seenDom[String(a.DomainKey).toLowerCase()] = true; });
          var now = MOD_01_CORE_UTILS.nowIso();
          var toPut = [];
          list.forEach(function (w) {
            var dom = String(w.name || '').toLowerCase();
            if (!dom || seenDom[dom]) return;
            seenDom[dom] = true;
            toPut.push({
              AppUUID: MOD_01_CORE_UTILS.generateUUID(),
              AppName: dom,
              AppUrl: w.url,
              DomainKey: dom,
              CategoryGroup: 'AI Dev & Vibe Code Tools',
              CloneFeasibility: 'YELLOW',
              FeasibilityScore: 70,
              IsVibeCoded: false,
              PricingTeardown: 'Bóc tự động từ Video 3 phút — bấm Deep AI ở Tab 7 để mổ giá & tính năng.',
              PainPoint1Line: 'Xuất hiện trong video: ' + String((videoObj && videoObj.Title) || '').substring(0, 120),
              CorePros: 'Được chuyên gia giới thiệu trực tiếp trong video thực chiến.',
              CoreCons: 'Cần soi thêm bằng Tab 7 X-Ray.',
              HowToUse3Steps: 'Mở link gốc -> Kiểm tra bản Free -> Thử áp dụng vào dự án.',
              ExpansionAngle: 'Tích hợp vào bộ công cụ Vibe Code cá nhân.',
              Clone0DongScore: 70,
              PipelineStatus: 'INBOX',
              AliveStatus: 'UNKNOWN',
              LastCheckedAt: now,
              XRayDnaSummary: '',
              CloneDeployUrl: '',
              IsSavedVault: false,
              IsStarred: false,
              UserNote: 'Nguồn Video: ' + String((videoObj && videoObj.VideoUrl) || ''),
              SourceOrigin: 'VIDEO_3MIN_STUDIO',
              IsDeleted: false,
              CreatedAt: now,
              UpdatedAt: now
            });
          });
          if (toPut.length === 0) {
            return MOD_01_CORE_UTILS.AppToast.show('Toàn bộ ' + list.length + ' Web App này đã có sẵn trong Kho AI App (Tab 7)!', 'info');
          }
          return MOD_02_STORAGE_ADAPTER.bulkPut('ai_apps', toPut).then(function () {
            MOD_01_CORE_UTILS.AppToast.show('Đã đẩy +' + toPut.length + ' công cụ/Web App mới từ Video sang Kho AI App (Tab 7)!', 'ok');
            if (typeof MOD_13_TAB7_AI_APP_LAB !== 'undefined' && MOD_13_TAB7_AI_APP_LAB.reload) MOD_13_TAB7_AI_APP_LAB.reload();
          });
        });
      }

      /* === 3. CO CHE LIEN KET CHEO & DON TRUNG XUYEN TAB (CROSS-TAB ENTITY LINKER) === */
      function buildCrossTabEntityIndex() {
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('repo_vault', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('repo_radar_pool', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('ai_apps', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('video_vault', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('super_brain_atoms', false).catch(function () { return []; })
        ]).then(function (res) {
          var cards = res[0] || [];
          var repos = res[1] || [];
          var radar = res[2] || [];
          var apps = res[3] || [];
          var videos = res[4] || [];
          var atoms = res[5] || [];

          state.video3MinList = videos.filter(function (v) { return Boolean(v && v.DeepDive3MinMd); });

          var map = {};
          function ensureEnt(key, label, kind) {
            if (!map[key]) {
              map[key] = { key: key, label: label, kind: kind, fb: [], repos: [], apps: [], videos: [], atoms: [] };
            }
            return map[key];
          }
          function pushUnique(arr, item, idField) {
            if (arr.length >= 15) return;
            if (!arr.some(function (x) { return x[idField] === item[idField]; })) arr.push(item);
          }
          function matchTextToEntities(txt, bucketName, itemObj, idField) {
            var s = String(txt || '');
            if (!s) return;
            // 1. Khop 26 cong cu Vibe Code pho bien
            ENTITY_PATTERNS.forEach(function (ep) {
              if (ep.re.test(s)) {
                var ent = ensureEnt('tool_' + ep.key, ep.label, 'TOOL');
                pushUnique(ent[bucketName], itemObj, idField);
              }
            });
            // 2. Khop chinh xac tung GitHub Repo (owner/repo)
            var gKeys = extractCleanGithubKeysFromText(s);
            gKeys.forEach(function (gk) {
              var entR = ensureEnt('repo_' + gk, gk, 'GITHUB_REPO');
              pushUnique(entR[bucketName], itemObj, idField);
            });
          }

          cards.forEach(function (c) {
            matchTextToEntities((c.ConceptTitle || '') + ' ' + String(c.RawSourcePreview || c.CoreSummary3Bullets || '').substring(0, 1200), 'fb', {
              id: c.CardUUID, title: c.ConceptTitle || 'Bài viết', url: c.SourceUrl || ''
            }, 'id');
          });
          repos.forEach(function (r) {
            matchTextToEntities((r.RepoFullName || '') + ' ' + (r.RepoUrl || '') + ' ' + (r.CanDoSummary || ''), 'repos', {
              id: r.RepoUUID, title: r.RepoFullName || 'Repo', url: r.RepoUrl || ''
            }, 'id');
          });
          radar.forEach(function (rd) {
            matchTextToEntities((rd.RepoKey || '') + ' ' + (rd.RepoUrl || '') + ' ' + (rd.Description || ''), 'repos', {
              id: 'rd_' + rd.RepoKey, title: rd.RepoKey, url: rd.RepoUrl || ('https://github.com/' + rd.RepoKey)
            }, 'id');
          });
          apps.forEach(function (ap) {
            matchTextToEntities((ap.AppName || '') + ' ' + (ap.AppUrl || '') + ' ' + (ap.PainPoint1Line || ''), 'apps', {
              id: ap.AppUUID, title: ap.AppName || ap.DomainKey, url: ap.AppUrl || ''
            }, 'id');
          });
          videos.forEach(function (v) {
            matchTextToEntities((v.Title || '') + ' ' + (v.TechStackTags || '') + ' ' + String(v.DeepDive3MinMd || v.DescriptionPreview || '').substring(0, 1400), 'videos', {
              id: v.VideoUUID, title: v.Title || 'Video', url: v.VideoUrl || '', has3Min: Boolean(v.DeepDive3MinMd)
            }, 'id');
          });
          atoms.forEach(function (a) {
            matchTextToEntities((a.AtomTitle || '') + ' ' + (a.AtomTakeaway || '') + ' ' + (a.SourceUrl || ''), 'atoms', {
              id: a.AtomUUID, code: a.SourceCode, title: a.AtomTitle || ''
            }, 'id');
          });

          var list = Object.keys(map).map(function (k) {
            var e = map[k];
            var tabSpan = (e.fb.length > 0 ? 1 : 0) + (e.repos.length > 0 ? 1 : 0) + (e.apps.length > 0 ? 1 : 0) + (e.videos.length > 0 ? 1 : 0) + (e.atoms.length > 0 ? 1 : 0);
            var totalHits = e.fb.length + e.repos.length + e.apps.length + e.videos.length + e.atoms.length;
            e.tabSpan = tabSpan;
            e.totalHits = totalHits;
            return e;
          });

          list.sort(function (a, b) {
            if (b.tabSpan !== a.tabSpan) return b.tabSpan - a.tabSpan;
            return b.totalHits - a.totalHits;
          });

          state.entityIndex = list;
          return list;
        });
      }

      /* === 4. LICH SU TIEN HOA KHO TRI THUC HANG TUAN (WEEKLY KNOWLEDGE CHANGELOG) === */
      function loadChangelogFromDb() {
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getByKey('app_meta', CHANGELOG_META_KEY).catch(function () { return null; }),
          MOD_02_STORAGE_ADAPTER.getByKey('app_meta', MD_DOCS_META_KEY).catch(function () { return null; })
        ]).then(function (res) {
          if (res[0] && Array.isArray(res[0].entries)) state.changelogList = res[0].entries;
          if (res[1] && res[1].docs && typeof res[1].docs === 'object') state.importedMdDocs = res[1].docs;
          return state.changelogList;
        });
      }

      function captureWeeklyKnowledgeSnapshot(manualTrigger) {
        return Promise.all([
          MOD_02_STORAGE_ADAPTER.getAll('knowledge_cards', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('video_vault', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('repo_radar_pool', false).catch(function () { return []; }),
          MOD_02_STORAGE_ADAPTER.getAll('super_brain_atoms', false).catch(function () { return []; })
        ]).then(function (res) {
          var cards = res[0] || [];
          var videos = res[1] || [];
          var radar = res[2] || [];
          var atoms = res[3] || [];

          var aiPure = atoms.filter(function (a) {
            return a && (a.DistilledBy === 'GEMINI_AI' || a.DistilledBy === 'VIDEO_3MIN_STUDIO' || a.DistilledBy === 'EXPERT_SURGERY' || a.DistilledBy === 'PERSONAL_WAR_STORY');
          }).length;
          var vibeCore = atoms.filter(function (a) {
            if (!a) return false;
            if (typeof MOD_20_BRAIN_PRO !== 'undefined') {
              return (a.TopicClass || MOD_20_BRAIN_PRO.classifyTopicGatekeeper(a.AtomTitle, a.AtomTakeaway, a.Tags, a.SourceType)) === 'VIBE_CORE';
            }
            return true;
          }).length;
          var vid3Min = videos.filter(function (v) { return Boolean(v && v.DeepDive3MinMd); }).length;

          // Dem top 5 cong cu noi bat hien tai
          var topTools = (state.entityIndex || []).filter(function (e) { return e.kind === 'TOOL'; }).slice(0, 5).map(function (e) {
            return e.label + ' (' + e.totalHits + ')';
          });

          var weekKey = getIsoWeekKey();
          var snapObj = {
            weekKey: weekKey,
            capturedAt: MOD_01_CORE_UTILS.nowIso(),
            cardsCount: cards.length,
            videosCount: videos.length,
            video3MinCount: vid3Min,
            radarRepoCount: radar.length,
            atomsCount: atoms.length,
            vibeCoreCount: vibeCore,
            aiPureCount: aiPure,
            topTools: topTools
          };

          var existingIdx = state.changelogList.findIndex(function (x) { return x.weekKey === weekKey; });
          if (existingIdx !== -1) state.changelogList[existingIdx] = snapObj;
          else state.changelogList.unshift(snapObj);
          state.changelogList = state.changelogList.slice(0, 24);

          return MOD_02_STORAGE_ADAPTER.put('app_meta', {
            MetaKey: CHANGELOG_META_KEY,
            entries: state.changelogList,
            UpdatedAt: MOD_01_CORE_UTILS.nowIso()
          }).then(function () {
            if (manualTrigger) {
              MOD_01_CORE_UTILS.AppToast.show('Đã chụp mốc Lịch Sử Tiến Hóa Tuần ' + weekKey + ' (' + atoms.length + ' hạt | ' + aiPure + ' AI Tinh Khiết)!', 'ok');
              render();
            }
            return snapObj;
          });
        });
      }

      function computeChangelogDelta(curSnap, prevSnap) {
        if (!curSnap) return null;
        if (!prevSnap) {
          return {
            weekKey: curSnap.weekKey,
            hasPrev: false,
            dCards: curSnap.cardsCount,
            dVideos: curSnap.videosCount,
            dVid3Min: curSnap.video3MinCount,
            dRadar: curSnap.radarRepoCount,
            dAtoms: curSnap.atomsCount,
            dAiPure: curSnap.aiPureCount
          };
        }
        return {
          weekKey: curSnap.weekKey,
          prevWeekKey: prevSnap.weekKey,
          hasPrev: true,
          dCards: curSnap.cardsCount - prevSnap.cardsCount,
          dVideos: curSnap.videosCount - prevSnap.videosCount,
          dVid3Min: curSnap.video3MinCount - prevSnap.video3MinCount,
          dRadar: curSnap.radarRepoCount - prevSnap.radarRepoCount,
          dAtoms: curSnap.atomsCount - prevSnap.atomsCount,
          dAiPure: curSnap.aiPureCount - prevSnap.aiPureCount
        };
      }

      /* === 5. KHUNG KEO THA NAP HANG LOAT FILE MARKDOWN / TXT THANG VAO SUPER BRAIN ([MD-xxxx]) === */
      function parseMarkdownDocIntoAtoms0d(fileName, rawContent) {
        var cleanName = String(fileName || 'Document.md').replace(/\.[^.]+$/, '').trim();
        var body = String(rawContent || '').replace(/\r\n/g, '\n').trim();
        if (!body) return [];

        var code = 'MD-' + shortHash4(fileName + '_' + body.length);
        var now = MOD_01_CORE_UTILS.nowIso();

        // Tach theo cac tieu de ## hoac ###
        var sections = body.split(/\n(?=#{1,3}\s+)/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length >= 30; });
        if (sections.length === 0) sections = [body];

        var atoms = [];
        sections.slice(0, 12).forEach(function (sec, idx) {
          var lines = sec.split('\n');
          var heading = lines[0].replace(/^#+\s*/, '').trim();
          var content = lines.slice(1).join('\n').trim() || sec;
          if (!heading || heading.length < 4) heading = cleanName + ' — Phần ' + (idx + 1);

          var pillar = (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.detectPillarFromText)
            ? MOD_16_SUPER_BRAIN.detectPillarFromText(heading + ' ' + content.substring(0, 400))
            : 'P4_MODULES';
          var aType = (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.detectAtomTypeFromText)
            ? MOD_16_SUPER_BRAIN.detectAtomTypeFromText(heading + ' ' + content.substring(0, 400))
            : 'RULE';

          atoms.push({
            AtomUUID: 'atom_' + code + '_' + (idx + 1),
            WorkspaceId: MOD_00_CONFIG.DEFAULT_WORKSPACE_ID,
            SourceCode: code,
            SourceStore: 'markdown_import',
            SourceRefId: code,
            SourceType: 'MARKDOWN_DOC',
            SourceTitle: '[Tài liệu .MD] ' + fileName,
            SourceUrl: '',
            PillarCode: pillar,
            AtomType: aType,
            AtomTitle: ('[' + cleanName.substring(0, 22) + '] ' + heading).substring(0, 115),
            AtomTakeaway: content.replace(/\n{2,}/g, '\n').substring(0, 720),
            Tags: 'MARKDOWN_DOC, VIBE_CORE, ' + cleanName.substring(0, 24),
            TopicClass: 'VIBE_CORE',
            ActionScore: 8,
            BattleTested: /claude\.md|agents\.md|gemini\.md|rules/i.test(fileName),
            ConsensusCount: 1,
            PublishedAt: now.slice(0, 10),
            DistilledBy: 'MARKDOWN_IMPORT',
            IsDeleted: false,
            UpdatedAt: now
          });
        });

        state.importedMdDocs[code] = {
          sourceCode: code,
          title: '[Tài liệu .MD] ' + fileName,
          rawText: body.substring(0, 30000),
          importedAt: now
        };
        return atoms;
      }

      function importMarkdownFilesList(fileListObj, useAiDistill) {
        if (!fileListObj || fileListObj.length === 0 || state.isBusyMd) return;
        var filesArr = [];
        for (var i = 0; i < fileListObj.length && i < 20; i++) filesArr.push(fileListObj[i]);

        state.isBusyMd = true;
        var stEl = document.getElementById('t9BridgeMdStatus');
        if (stEl) stEl.textContent = 'Đang đọc ' + filesArr.length + ' tài liệu kỹ thuật (.md/.txt)...';

        var loadedDocs = [];
        function readNext(idx) {
          if (idx >= filesArr.length) {
            return processLoadedDocs();
          }
          var f = filesArr[idx];
          var rd = new FileReader();
          rd.onload = function () {
            loadedDocs.push({ name: f.name, text: String(rd.result || '') });
            readNext(idx + 1);
          };
          rd.onerror = function () { readNext(idx + 1); };
          rd.readAsText(f, 'UTF-8');
        }

        function processLoadedDocs() {
          if (!useAiDistill) {
            var allNew = [];
            loadedDocs.forEach(function (d) { allNew = allNew.concat(parseMarkdownDocIntoAtoms0d(d.name, d.text)); });
            return finalizeImport(allNew);
          }

          var aiAtoms = [];
          var dIdx = 0;
          function distillNext() {
            if (dIdx >= loadedDocs.length) return finalizeImport(aiAtoms);
            var doc = loadedDocs[dIdx++];
            var code = 'MD-' + shortHash4(doc.name + '_' + doc.text.length);
            var now = MOD_01_CORE_UTILS.nowIso();
            state.importedMdDocs[code] = { sourceCode: code, title: '[Tài liệu .MD] ' + doc.name, rawText: doc.text.substring(0, 30000), importedAt: now };

            if (stEl) stEl.textContent = 'AI đang chưng cất tài liệu ' + dIdx + '/' + loadedDocs.length + ': ' + doc.name + '...';
            var pr = [
              'Bạn là Kiến trúc sư Phần mềm đang chưng cất tài liệu kỹ thuật "' + doc.name + '" (Mã: [' + code + ']) thành 3 đến 6 Hạt Tri Thức tinh khiết bằng tiếng Việt có dấu.',
              'CHỈ TRẢ VỀ MẢNG JSON: [{"pillar":"P1_IDEA|P2_ARCH_DB|P3_UX_UI|P4_MODULES|P5_PROMPT|P6_QA_SEC|P7_DEPLOY","type":"RULE|TOOL|ANTIPATTERN|PROMPT","actionScore":9,"title":"Tiêu đề gọn <=85 ký tự","takeaway":"2-4 câu kỹ thuật sắc nét làm được ngay","tags":"tag1, tag2"}]',
              '',
              doc.text.substring(0, 12000)
            ].join('\n');

            MOD_03_AI_ADAPTER.callAI({ tier: 'FAST', jsonMode: true, maxTokens: 2600, timeoutMs: 75000, prompt: pr }).then(function (r) {
              var parsed = MOD_03_AI_ADAPTER.parseAiJsonSafe(r.text);
              var arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.atoms) ? parsed.atoms : []);
              if (arr.length === 0) {
                aiAtoms = aiAtoms.concat(parseMarkdownDocIntoAtoms0d(doc.name, doc.text));
              } else {
                arr.slice(0, 8).forEach(function (it, k) {
                  var pCode = /^P[1-7]_/.test(String(it.pillar || '')) ? String(it.pillar) : 'P4_MODULES';
                  var aType = /^(RULE|TOOL|ANTIPATTERN|PROMPT)$/.test(String(it.type || '').toUpperCase()) ? String(it.type).toUpperCase() : 'RULE';
                  aiAtoms.push({
                    AtomUUID: 'atom_' + code + '_ai_' + (k + 1),
                    WorkspaceId: MOD_00_CONFIG.DEFAULT_WORKSPACE_ID,
                    SourceCode: code,
                    SourceStore: 'markdown_import',
                    SourceRefId: code,
                    SourceType: 'MARKDOWN_DOC',
                    SourceTitle: '[Tài liệu .MD] ' + doc.name,
                    SourceUrl: '',
                    PillarCode: pCode,
                    AtomType: aType,
                    AtomTitle: String(it.title || doc.name).substring(0, 115),
                    AtomTakeaway: String(it.takeaway || '').substring(0, 720),
                    Tags: String(it.tags || 'MARKDOWN_DOC') + ', VIBE_CORE',
                    TopicClass: 'VIBE_CORE',
                    ActionScore: Math.max(1, Math.min(10, Number(it.actionScore || 9))),
                    BattleTested: /claude\.md|agents\.md|gemini\.md|rules/i.test(doc.name),
                    ConsensusCount: 1,
                    PublishedAt: now.slice(0, 10),
                    DistilledBy: 'GEMINI_AI',
                    IsDeleted: false,
                    UpdatedAt: now
                  });
                });
              }
              setTimeout(distillNext, 500);
            }).catch(function () {
              aiAtoms = aiAtoms.concat(parseMarkdownDocIntoAtoms0d(doc.name, doc.text));
              setTimeout(distillNext, 500);
            });
          }
          distillNext();
        }

        function finalizeImport(atomsArr) {
          state.isBusyMd = false;
          if (!atomsArr || atomsArr.length === 0) {
            if (stEl) stEl.textContent = 'Không đọc được nội dung hợp lệ từ các file vừa chọn.';
            return;
          }
          Promise.all([
            MOD_02_STORAGE_ADAPTER.bulkPut('super_brain_atoms', atomsArr),
            MOD_02_STORAGE_ADAPTER.put('app_meta', { MetaKey: MD_DOCS_META_KEY, docs: state.importedMdDocs, UpdatedAt: MOD_01_CORE_UTILS.nowIso() })
          ]).then(function () {
            var msg = 'Đã nạp thành công ' + loadedDocs.length + ' tài liệu .MD -> tạo +' + atomsArr.length + ' Hạt Tri Thức [MD-xxxx] vào Super Brain!';
            if (stEl) stEl.textContent = msg;
            MOD_01_CORE_UTILS.AppToast.show(msg, 'ok');
            if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.reload) {
              MOD_16_SUPER_BRAIN.reload().then(function () { refreshAndRender(); });
            } else {
              refreshAndRender();
            }
          });
        }

        readNext(0);
      }

      function getImportedMdDocByCode(code) {
        return state.importedMdDocs[String(code || '').toUpperCase()] || null;
      }

      /* === RENDER NGAN 9 TAB 9 (LIEN THONG XUYEN TAB + CHANGELOG + NAP MARKDOWN) === */
      function render() {
        var root = document.getElementById('tab9PaneCrossBridge');
        if (!root) return;
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;

        // 1. Render Video 3-Min Ready Banner inside Cross-Bridge
        var vidBox = document.getElementById('t9BridgeVid3MinBox');
        if (vidBox) {
          var vList = state.video3MinList || [];
          var setT = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = String(v); };
          setT('t9BridgeVid3MinCnt', vList.length);
          if (vList.length === 0) {
            vidBox.innerHTML = '<span class="muted" style="font-size:12px;">Chưa có video nào hoàn tất phân tích 3 phút ở Tab 8. Sang Tab 8 -> Kho Xử Lý Data chạy 1 video rồi quay lại đây!</span>';
          } else {
            vidBox.innerHTML = vList.slice(0, 8).map(function (v) {
              var res = extractResourcesFromVideoDeepDive(v, '');
              return '<div style="padding:7px 9px;border:1px solid var(--border);border-radius:7px;margin-bottom:6px;background:var(--vam-bg-canvas);">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
                  '<strong style="font-size:12.5px;">' + esc(v.Title) + '</strong>' +
                  '<div style="display:flex;gap:4px;">' +
                    '<span class="badge ' + (v.SentToBrainFlag ? 'badge-green' : 'badge-amber') + '">' + (v.SentToBrainFlag ? 'Đã vào Brain' : 'Chưa đẩy Brain') + '</span>' +
                    '<span class="badge badge-blue">' + res.githubRepos.length + ' Repo | ' + res.webApps.length + ' App</span>' +
                  '</div>' +
                '</div>' +
              '</div>';
            }).join('');
          }
        }

        // 2. Render Cross-Tab Entity Linker Table
        var entBox = document.getElementById('t9BridgeEntityList');
        if (entBox) {
          var q = state.entitySearch.toLowerCase();
          var filtered = (state.entityIndex || []).filter(function (e) {
            if (state.onlyMultiTabEntities && e.tabSpan < 2) return false;
            if (q && e.label.toLowerCase().indexOf(q) === -1) return false;
            return true;
          });
          var multiCnt = (state.entityIndex || []).filter(function (e) { return e.tabSpan >= 2; }).length;
          var cntEl = document.getElementById('tab9CrossEntCnt');
          if (cntEl) cntEl.textContent = String(multiCnt);

          if (filtered.length === 0) {
            entBox.innerHTML = '<div class="state-box"><p>Không tìm thấy công cụ/Repo khớp bộ lọc. Hãy bỏ tick "Chỉ hiện thực thể xuất hiện >= 2 Tab" hoặc bấm Quét Lại Liên Kết Xuyên Tab.</p></div>';
          } else {
            entBox.innerHTML = filtered.slice(0, 40).map(function (e, idx) {
              return '<div class="card" style="padding:9px 11px;margin-bottom:7px;border-left:4px solid ' + (e.tabSpan >= 3 ? '#7c3aed' : '#2563eb') + ';">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;">' +
                  '<div>' +
                    '<strong style="font-size:13.5px;color:var(--primary);">' + esc(e.label) + '</strong> ' +
                    '<span class="badge">' + (e.kind === 'GITHUB_REPO' ? 'GitHub Repo' : 'Công Cụ') + '</span> ' +
                    '<span class="badge badge-amber">Liên thông ' + e.tabSpan + ' Tab (' + e.totalHits + ' mục)</span>' +
                  '</div>' +
                  '<button type="button" class="btn" data-t9br-open="' + idx + '" style="padding:3px 9px;font-size:11.5px;font-weight:700;">Xem Đủ Nguồn Chéo</button>' +
                '</div>' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap;font-size:11.5px;">' +
                  (e.fb.length ? ('<span class="badge badge-blue">Facebook: ' + e.fb.length + '</span>') : '') +
                  (e.repos.length ? ('<span class="badge badge-green">Repo Tab 3: ' + e.repos.length + '</span>') : '') +
                  (e.videos.length ? ('<span class="badge badge-red">Video Tab 8: ' + e.videos.length + '</span>') : '') +
                  (e.apps.length ? ('<span class="badge">AI App Tab 7: ' + e.apps.length + '</span>') : '') +
                  (e.atoms.length ? ('<span class="badge badge-amber">Super Brain: ' + e.atoms.length + '</span>') : '') +
                '</div>' +
              '</div>';
            }).join('');

            var openBtns = entBox.querySelectorAll('[data-t9br-open]');
            for (var b = 0; b < openBtns.length; b++) {
              openBtns[b].onclick = function () {
                var ent = filtered[Number(this.getAttribute('data-t9br-open'))];
                if (!ent) return;
                var secHtml = function (title, items, isAtom) {
                  if (!items || items.length === 0) return '';
                  return '<div style="margin-bottom:10px;"><strong style="font-size:12.5px;color:var(--primary);">' + esc(title) + ' (' + items.length + ')</strong><ul style="margin:4px 0 0 18px;font-size:12px;line-height:1.5;">' +
                    items.map(function (it) {
                      if (isAtom) return '<li><code>[' + esc(it.code) + ']</code> ' + esc(it.title) + '</li>';
                      return '<li>' + (it.url ? ('<a href="' + esc(it.url) + '" target="_blank" rel="noopener">' + esc(it.title) + ' ↗</a>') : esc(it.title)) + (it.has3Min ? ' <span class="badge badge-green">Đã có 3p</span>' : '') + '</li>';
                    }).join('') +
                  '</ul></div>';
                };
                MOD_01_CORE_UTILS.AppModal.open({
                  title: 'Hồ Sơ Xuyên Tab: ' + ent.label + ' (' + ent.tabSpan + ' Tab)',
                  bodyHtml:
                    secHtml('Bài Facebook & Thẻ Học (Tab 1/2)', ent.fb, false) +
                    secHtml('Mã Nguồn GitHub & Kho Đãi Vàng (Tab 3)', ent.repos, false) +
                    secHtml('Video YouTube / 3 Phút (Tab 8)', ent.videos, false) +
                    secHtml('Kho AI App (Tab 7)', ent.apps, false) +
                    secHtml('Hạt Tri Thức Super Brain (Tab 9)', ent.atoms, true),
                  buttons: [{ label: 'Đóng', cls: 'btn btn-primary', onClick: function () { MOD_01_CORE_UTILS.AppModal.close(); } }]
                });
              };
            }
          }
        }

        // 3. Render Weekly Knowledge Changelog
        var logBox = document.getElementById('t9BridgeChangelogBox');
        if (logBox) {
          var logs = state.changelogList || [];
          if (logs.length === 0) {
            logBox.innerHTML = '<span class="muted" style="font-size:12px;">Chưa có mốc tuần nào — bấm "Chụp Mốc Tuần Này" để bắt đầu theo dõi tiến hóa kho tri thức!</span>';
          } else {
            var fmtDelta = function (n) { return n > 0 ? ('<span style="color:#047857;font-weight:800;">+' + n + '</span>') : (n < 0 ? ('<span style="color:#dc2626;">' + n + '</span>') : '0'); };
            logBox.innerHTML = logs.slice(0, 6).map(function (cur, idx) {
              var prev = logs[idx + 1] || null;
              var d = computeChangelogDelta(cur, prev);
              return '<div style="padding:7px 9px;border:1px solid var(--border);border-radius:7px;margin-bottom:6px;background:var(--vam-bg-canvas);font-size:12px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">' +
                  '<strong>Tuần ' + esc(cur.weekKey) + '</strong>' +
                  '<span class="muted">' + esc(String(cur.capturedAt || '').slice(0, 10)) + '</span>' +
                '</div>' +
                '<div>Hạt Brain: <strong>' + cur.atomsCount + '</strong> (' + fmtDelta(d.dAtoms) + ') | AI Tinh Khiết: <strong>' + cur.aiPureCount + '</strong> (' + fmtDelta(d.dAiPure) + ') | Video 3p: <strong>' + cur.video3MinCount + '</strong> (' + fmtDelta(d.dVid3Min) + ') | Repo Đãi Vàng: <strong>' + cur.radarRepoCount + '</strong> (' + fmtDelta(d.dRadar) + ')</div>' +
                (cur.topTools && cur.topTools.length ? ('<div class="muted" style="margin-top:2px;">Công cụ nổi bật: ' + esc(cur.topTools.join(', ')) + '</div>') : '') +
              '</div>';
            }).join('');
          }
        }
      }

      function refreshAndRender() {
        return Promise.all([
          buildCrossTabEntityIndex(),
          loadChangelogFromDb()
        ]).then(function () {
          // Tu dong chup moc tuan hien tai neu chua co
          var curWk = getIsoWeekKey();
          if (!state.changelogList.some(function (x) { return x.weekKey === curWk; })) {
            return captureWeeklyKnowledgeSnapshot(false).then(render);
          }
          render();
        });
      }

      function bindControls() {
        var bSyncGh = document.getElementById('btnT9BridgeSyncFbGh');
        if (bSyncGh) bSyncGh.onclick = function () { syncFacebookGithubLinksToRepoRadar(false).then(refreshAndRender); };

        var bRefEnt = document.getElementById('btnT9BridgeRefreshEnt');
        if (bRefEnt) bRefEnt.onclick = function () { refreshAndRender().then(function () { MOD_01_CORE_UTILS.AppToast.show('Đã cập nhật Bản Đồ Liên Kết Xuyên Tab!', 'ok'); }); };

        var inpSearch = document.getElementById('t9BridgeEntSearch');
        if (inpSearch) inpSearch.oninput = function () { state.entitySearch = this.value || ''; render(); };

        var chkMulti = document.getElementById('chkT9BridgeOnlyMulti');
        if (chkMulti) chkMulti.onchange = function () { state.onlyMultiTabEntities = Boolean(this.checked); render(); };

        var bSnapWk = document.getElementById('btnT9BridgeSnapWeek');
        if (bSnapWk) bSnapWk.onclick = function () { captureWeeklyKnowledgeSnapshot(true); };

        var bGoVid3 = document.getElementById('btnT9BridgeFilterVid3Atoms');
        if (bGoVid3) {
          bGoVid3.onclick = function () {
            if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.switchBrainMode) {
              var chk = document.getElementById('chkTab9OnlyVid3Min');
              if (chk) { chk.checked = true; chk.dispatchEvent(new Event('change')); }
              MOD_16_SUPER_BRAIN.switchBrainMode('atoms');
            }
          };
        }

        // Markdown Dropzone & File Input
        var dz = document.getElementById('t9BridgeMdDropzone');
        var fInp = document.getElementById('t9BridgeMdFileInp');
        var chkAiMd = document.getElementById('chkT9BridgeMdUseAi');
        if (fInp) {
          fInp.onchange = function (ev) {
            if (ev.target.files && ev.target.files.length > 0) {
              importMarkdownFilesList(ev.target.files, Boolean(chkAiMd && chkAiMd.checked));
              ev.target.value = '';
            }
          };
        }
        if (dz) {
          dz.ondragover = function (ev) { ev.preventDefault(); dz.style.borderColor = '#7c3aed'; dz.style.background = '#f3e8ff'; };
          dz.ondragleave = function () { dz.style.borderColor = '#94a3b8'; dz.style.background = '#f8fafc'; };
          dz.ondrop = function (ev) {
            ev.preventDefault();
            dz.style.borderColor = '#94a3b8'; dz.style.background = '#f8fafc';
            if (ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files.length > 0) {
              importMarkdownFilesList(ev.dataTransfer.files, Boolean(chkAiMd && chkAiMd.checked));
            }
          };
        }
      }

      return {
        init: function () { bindControls(); return refreshAndRender(); },
        render: render,
        refreshAndRender: refreshAndRender,
        syncFacebookGithubLinksToRepoRadar: syncFacebookGithubLinksToRepoRadar,
        extractResourcesFromVideoDeepDive: extractResourcesFromVideoDeepDive,
        pushExtractedVideoReposToTab3: pushExtractedVideoReposToTab3,
        pushExtractedVideoAppsToTab7: pushExtractedVideoAppsToTab7,
        buildCrossTabEntityIndex: buildCrossTabEntityIndex,
        captureWeeklyKnowledgeSnapshot: captureWeeklyKnowledgeSnapshot,
        computeChangelogDelta: computeChangelogDelta,
        parseMarkdownDocIntoAtoms0d: parseMarkdownDocIntoAtoms0d,
        getImportedMdDocByCode: getImportedMdDocByCode
      };
    })();
    /* === MODULE MOD_22_CROSSTAB_BRIDGE END === */
