/* =========================================================================
     * === MODULE MOD_19_VIDEO_STUDIO START ===
     * V4.9.0: KHO XU LY DATA VIDEO — BOC SUB TU DONG + TOM TAT SAU CHI TIET MOI 3 PHUT
     *         (ZERO-LOSS: GIU 100% CON SO, VI DU MINH HOA, TRICH DAN, CONG CU, PROMPT)
     *         + XUAT FILE CHI TIET (.MD / .HTML) + DAY THANG VAO SUPER BRAIN (TAB 9)
     * ========================================================================= */
    var MOD_19_VIDEO_STUDIO = (function () {
      var QUEUE_STORAGE_KEY = 'vam_v49_video_processing_queue_ids';
      var SUB_CACHE_PREFIX = 'vam_v49_sub_cache_';

      var state = {
        activeTab8View: 'feed',
        queueIds: [],
        activeVideoId: null,
        videosById: {},
        transcriptStore: {},
        isBusy: false,
        stopBatchReq: false,
        localBridgeReady: false,
        localBridgeHasYtDlp: false,
        livePreviewMdByUuid: {}
      };

      function loadQueueIds() {
        try {
          var arr = JSON.parse(MOD_01_CORE_UTILS.safeStorage.get(QUEUE_STORAGE_KEY, '[]'));
          state.queueIds = Array.isArray(arr) ? arr.filter(Boolean) : [];
        } catch (e) { state.queueIds = []; }
        return state.queueIds;
      }

      function saveQueueIds() {
        var uniq = [];
        state.queueIds.forEach(function (id) {
          if (id && uniq.indexOf(id) === -1) uniq.push(id);
        });
        state.queueIds = uniq;
        MOD_01_CORE_UTILS.safeStorage.set(QUEUE_STORAGE_KEY, JSON.stringify(state.queueIds));
      }

      function formatMmSs(sec) {
        var s = Math.max(0, Math.floor(Number(sec || 0)));
        var h = Math.floor(s / 3600);
        var m = Math.floor((s % 3600) / 60);
        var r = s % 60;
        var p = function (n) { return n < 10 ? ('0' + n) : String(n); };
        return h > 0 ? (h + ':' + p(m) + ':' + p(r)) : (p(m) + ':' + p(r));
      }

      function parseTimestampTokenToSec(tsStr) {
        var clean = String(tsStr || '').replace(/[\[\]\(\)\s]/g, '').replace(',', '.');
        var parts = clean.split(':');
        if (parts.length === 3) {
          return (parseInt(parts[0], 10) || 0) * 3600 + (parseInt(parts[1], 10) || 0) * 60 + Math.floor(parseFloat(parts[2]) || 0);
        }
        if (parts.length === 2) {
          return (parseInt(parts[0], 10) || 0) * 60 + Math.floor(parseFloat(parts[1]) || 0);
        }
        return -1;
      }

      /* BAM SUB (.SRT / .VTT / [MM:SS] / VAN BAN THUAN) THANH TUNG KHOI CHUAN 3 PHUT (180 GIAY) */
      function parseTranscriptInto3MinBlocks(rawInput, fallbackDurSec) {
        var txt = String(rawInput || '').replace(/\r\n/g, '\n').trim();
        if (!txt) return [];

        var segments = [];
        var lines = txt.split('\n');
        var curSec = -1;
        var seenLines = {};

        for (var i = 0; i < lines.length; i++) {
          var ln = lines[i].trim();
          if (!ln || ln === 'WEBVTT' || /^Kind:|^Language:|^NOTE\b/i.test(ln) || /^\d+$/.test(ln)) continue;

          var mArrow = ln.match(/^(\d{1,2}:\d{2}(?::\d{2})?(?:[.,]\d+)?)\s*-->/);
          if (mArrow) {
            curSec = parseTimestampTokenToSec(mArrow[1]);
            continue;
          }

          var mBr = ln.match(/^\[(\d{1,2}:\d{2}(?::\d{2})?)\]\s*(.*)$/);
          if (mBr) {
            curSec = parseTimestampTokenToSec(mBr[1]);
            var rest = mBr[2].replace(/<[^>]+>/g, '').trim();
            if (rest) segments.push({ sec: curSec, text: rest });
            continue;
          }

          var mPre = ln.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s+(.+)$/);
          if (mPre) {
            var sTry = parseTimestampTokenToSec(mPre[1]);
            if (sTry >= 0) {
              curSec = sTry;
              segments.push({ sec: curSec, text: mPre[2].replace(/<[^>]+>/g, '').trim() });
              continue;
            }
          }

          var cleanLn = ln.replace(/<[^>]+>/g, '').trim();
          if (!cleanLn) continue;
          if (curSec >= 0) {
            var dedupKey = Math.floor(curSec / 10) + '|' + cleanLn.toLowerCase();
            if (!seenLines[dedupKey]) {
              seenLines[dedupKey] = true;
              segments.push({ sec: curSec, text: cleanLn });
            }
          }
        }

        if (segments.length >= 2) {
          var bucketMap = {};
          var maxBucket = 0;
          segments.forEach(function (sg) {
            var bIdx = Math.max(0, Math.floor(sg.sec / 180));
            if (bIdx > maxBucket) maxBucket = bIdx;
            if (!bucketMap[bIdx]) bucketMap[bIdx] = [];
            bucketMap[bIdx].push('[' + formatMmSs(sg.sec) + '] ' + sg.text);
          });
          var blocks = [];
          for (var b = 0; b <= maxBucket; b++) {
            if (!bucketMap[b] || bucketMap[b].length === 0) continue;
            var sStart = b * 180;
            var sEnd = (b + 1) * 180;
            blocks.push({
              index: blocks.length + 1,
              startSec: sStart,
              endSec: sEnd,
              label: formatMmSs(sStart) + ' - ' + formatMmSs(sEnd),
              text: bucketMap[b].join('\n')
            });
          }
          if (blocks.length > 0) return blocks;
        }

        var words = txt.split(/\s+/).filter(Boolean);
        if (words.length === 0) return [];
        var estTotalSec = Number(fallbackDurSec || 0) > 180 ? Number(fallbackDurSec) : Math.max(180, Math.ceil(words.length / 140) * 60);
        var numBuckets = Math.max(1, Math.min(45, Math.ceil(estTotalSec / 180)));
        var wordsPerBucket = Math.max(80, Math.ceil(words.length / numBuckets));
        var fallbackBlocks = [];
        for (var k = 0; k < words.length; k += wordsPerBucket) {
          var bIdx2 = fallbackBlocks.length;
          var st2 = bIdx2 * 180;
          var en2 = (bIdx2 + 1) * 180;
          fallbackBlocks.push({
            index: bIdx2 + 1,
            startSec: st2,
            endSec: en2,
            label: formatMmSs(st2) + ' - ' + formatMmSs(en2),
            text: words.slice(k, k + wordsPerBucket).join(' ')
          });
        }
        return fallbackBlocks;
      }

      function setStudioProgress(msg, isErr) {
        var el = document.getElementById('t8sProgressText');
        if (!el) return;
        el.textContent = String(msg || '');
        el.style.color = isErr ? 'var(--red)' : 'var(--text-main)';
      }

      function switchTab8View(viewName) {
        state.activeTab8View = (viewName === 'studio') ? 'studio' : 'feed';
        var pFeed = document.getElementById('tab8PaneFeed');
        var pStu = document.getElementById('tab8PaneStudio');
        var bFeed = document.getElementById('btnTab8ViewFeed');
        var bStu = document.getElementById('btnTab8ViewStudio');
        if (pFeed) pFeed.style.display = state.activeTab8View === 'feed' ? 'block' : 'none';
        if (pStu) pStu.style.display = state.activeTab8View === 'studio' ? 'block' : 'none';
        if (bFeed) bFeed.classList.toggle('active', state.activeTab8View === 'feed');
        if (bStu) bStu.classList.toggle('active', state.activeTab8View === 'studio');
        if (state.activeTab8View === 'studio') reload();
      }

      function addVideosToQueue(videosArr, openStudioNow) {
        loadQueueIds();
        var added = 0;
        (videosArr || []).forEach(function (v) {
          var id = typeof v === 'string' ? v : (v && v.VideoUUID);
          if (!id) return;
          if (state.queueIds.indexOf(id) === -1) {
            state.queueIds.unshift(id);
            added++;
          }
        });
        saveQueueIds();
        if (videosArr && videosArr.length > 0) {
          var firstId = typeof videosArr[0] === 'string' ? videosArr[0] : (videosArr[0] && videosArr[0].VideoUUID);
          if (firstId) state.activeVideoId = firstId;
        }
        updateQueueCounterBadges();
        MOD_01_CORE_UTILS.AppToast.show(
          added > 0
            ? ('Đã đưa +' + added + ' video vào Kho Xử Lý Data (Tổng trong kho: ' + state.queueIds.length + ')!')
            : ('Các video này đã có sẵn trong Kho Xử Lý Data (' + state.queueIds.length + ' video).'),
          'ok'
        );
        if (openStudioNow) switchTab8View('studio');
        else reload();
      }

      function removeFromQueue(videoId) {
        state.queueIds = state.queueIds.filter(function (id) { return id !== videoId; });
        saveQueueIds();
        if (state.activeVideoId === videoId) state.activeVideoId = state.queueIds[0] || null;
        reload();
      }

      function updateQueueCounterBadges() {
        var el = document.getElementById('tab8StudioQueueCount');
        if (el) el.textContent = String(state.queueIds.length);
      }


      function isLocalhostEnv() {
        var h = String(window.location.hostname || '').toLowerCase();
        return h === 'localhost' || h === '127.0.0.1';
      }

      function checkLocalSubBridge() {
        if (!isLocalhostEnv()) {
          state.localBridgeReady = false;
          return Promise.resolve(false);
        }
        return fetch('/api/ping-local', { cache: 'no-store' }).then(function (r) {
          if (!r.ok) return false;
          return r.json().then(function (j) {
            state.localBridgeReady = Boolean(j && j.ok);
            state.localBridgeHasYtDlp = Boolean(j && j.hasYtDlp);
            updateLocalBridgeBadge();
            return state.localBridgeReady;
          });
        }).catch(function () {
          state.localBridgeReady = false;
          updateLocalBridgeBadge();
          return false;
        });
      }

      function updateLocalBridgeBadge() {
        var el = document.getElementById('t8sLocalBridgeBadge');
        if (!el) return;
        if (state.localBridgeReady) {
          el.className = 'ux-kpi-chip';
          el.style.color = '#047857';
          el.style.borderColor = '#34d399';
          el.style.background = '#ecfdf5';
          el.innerHTML = 'Động cơ Bóc Sub Local: <strong>ĐANG BẬT' + (state.localBridgeHasYtDlp ? ' (Direct + yt-dlp)' : ' (Direct IP Nhà)') + '</strong>';
        } else if (isLocalhostEnv()) {
          el.className = 'ux-kpi-chip';
          el.style.color = '#b45309';
          el.style.borderColor = '#fbbf24';
          el.style.background = '#fffbeb';
          el.innerHTML = 'Động cơ Bóc Sub Local: <strong>Chưa bật (tắt cửa sổ đen cũ &amp; mở lại 00_CHAY_TEST_LOCAL.bat V4.9.1)</strong>';
        } else {
          el.className = 'ux-kpi-chip';
          el.innerHTML = 'Động cơ Bóc Sub: <strong>GAS Backend + Colab</strong>';
        }
      }

      function storeAndReturnTranscript(v, rawText, blocksArr, sourceLabel, estDurSec) {
        var blks = (Array.isArray(blocksArr) && blocksArr.length > 0)
          ? blocksArr
          : parseTranscriptInto3MinBlocks(rawText, estDurSec || v.DurationSec);
        if (blks.length === 0) return null;

        var realSec = Number(estDurSec || 0);
        if (realSec > 60 && (Number(v.DurationSec || 0) === 0 || Number(v.DurationSec || 0) > 36000 || String(v.DurationLabel || '') === 'YT')) {
          v.DurationSec = realSec;
          v.DurationLabel = formatMmSs(realSec);
          MOD_02_STORAGE_ADAPTER.put('video_vault', v).catch(function () {});
        }

        var entry = { rawText: rawText, blocks3Min: blks, sourceLabel: sourceLabel };
        state.transcriptStore[v.VideoUUID] = entry;
        try {
          if (rawText.length < 180000) {
            MOD_01_CORE_UTILS.safeStorage.set(SUB_CACHE_PREFIX + v.VideoUUID, rawText);
          }
        } catch (eS) {}
        return { ok: true, entry: entry };
      }

      function fetchSubtitleAutoForVideo(v) {
        if (!v) return Promise.resolve({ ok: false, error: 'Thiếu dữ liệu video.' });
        var existing = state.transcriptStore[v.VideoUUID];
        if (existing && existing.blocks3Min && existing.blocks3Min.length > 0) {
          return Promise.resolve({ ok: true, cached: true, entry: existing });
        }
        try {
          var cachedRaw = MOD_01_CORE_UTILS.safeStorage.get(SUB_CACHE_PREFIX + v.VideoUUID, '');
          if (cachedRaw && cachedRaw.length > 80) {
            var blks = parseTranscriptInto3MinBlocks(cachedRaw, v.DurationSec);
            if (blks.length > 0) {
              var entC = { rawText: cachedRaw, blocks3Min: blks, sourceLabel: 'Cache cục bộ (' + blks.length + ' mốc 3p)' };
              state.transcriptStore[v.VideoUUID] = entC;
              return Promise.resolve({ ok: true, cached: true, entry: entC });
            }
          }
        } catch (e) {}

        var reasons = [];

        var tryLocalBridge = isLocalhostEnv()
          ? fetch('/api/yt-transcript?v=' + encodeURIComponent(v.ExternalId || '') + '&url=' + encodeURIComponent(v.VideoUrl || ''), { cache: 'no-store' })
              .then(function (r) {
                if (!r.ok) {
                  reasons.push('Máy chủ Local đang chạy bản tĩnh cũ (chưa có /api/yt-transcript) — hãy tắt cửa sổ đen cũ và chạy lại 00_CHAY_TEST_LOCAL.bat của bản V4.9.1');
                  return null;
                }
                return r.json();
              })
              .then(function (j) {
                if (j && j.ok && j.transcriptText) {
                  state.localBridgeReady = true;
                  updateLocalBridgeBadge();
                  return storeAndReturnTranscript(v, j.transcriptText, j.blocks3Min, (j.method || 'Local Auto') + ' (' + (j.languageCode || 'sub') + ' | ' + (j.blocks3Min || []).length + ' mốc 3p)', j.estimatedDurationSec);
                }
                if (j && j.error) reasons.push(j.error);
                return null;
              })
              .catch(function () {
                reasons.push('Không kết nối được /api/yt-transcript trên Local');
                return null;
              })
          : Promise.resolve(null);

        return tryLocalBridge.then(function (localOk) {
          if (localOk && localOk.ok) return localOk;

          var gasUrl = String(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.GAS_URL, '') || '').trim();
          if (!gasUrl) {
            return {
              ok: false,
              needManualOrColab: true,
              error: reasons.length > 0 ? reasons.join(' | ') : 'Chưa có máy chủ bóc sub Local V4.9.1 và chưa cài GAS URL.'
            };
          }

          return MOD_02_STORAGE_ADAPTER.callGasBackend({
            action: 'fetchYoutubeTranscriptDeep',
            videoId: v.ExternalId || '',
            videoUrl: v.VideoUrl || ''
          }).then(function (res) {
            if (res && res.ok && res.transcriptText) {
              return storeAndReturnTranscript(v, res.transcriptText, res.blocks3Min, 'Auto GAS (' + (res.languageCode || 'sub') + ' | ' + (res.blocks3Min || []).length + ' mốc 3p)', 0);
            }
            reasons.push('GAS: ' + ((res && res.error) || 'Cần cập nhật Code.gs & GAS_Video_Radar.gs V4.9.1'));
            return { ok: false, needManualOrColab: true, error: reasons.join(' | ') };
          }).catch(function (err) {
            reasons.push('GAS lỗi: ' + err.message);
            return { ok: false, needManualOrColab: true, error: reasons.join(' | ') };
          });
        });
      }

      function run3MinDeepDiveForVideo(v, allowFallbackDesc) {
        if (!v) return Promise.resolve({ ok: false });
        setStudioProgress('Bước 1/3: Đang kiểm tra và bóc phụ đề chuẩn theo từng mốc 3 phút cho "' + v.Title + '"...');

        return fetchSubtitleAutoForVideo(v).then(function (subRes) {
          var blocks = [];
          var sourceNote = '';

          if (subRes && subRes.ok && subRes.entry && subRes.entry.blocks3Min.length > 0) {
            blocks = subRes.entry.blocks3Min;
            sourceNote = subRes.entry.sourceLabel || 'Transcript đầy đủ';
          } else if (allowFallbackDesc && v.DescriptionPreview && v.DescriptionPreview.length >= 120) {
            blocks = [{ index: 1, startSec: 0, endSec: Number(v.DurationSec || 180), label: 'Toàn bộ mô tả video', text: v.DescriptionPreview }];
            sourceNote = 'Mô tả video';
          } else {
            setStudioProgress('Chưa bóc tự động được phụ đề cho "' + v.Title + '": ' + (subRes && subRes.error ? subRes.error : 'Không có sub') + ' -> Hãy dùng nút "Colab Bóc Sub Hàng Loạt" hoặc dán/nạp file Sub bên dưới!', true);
            return { ok: false, needSub: true, error: subRes && subRes.error };
          }

          var chunkBatches = [];
          for (var i = 0; i < blocks.length; i += 5) {
            chunkBatches.push(blocks.slice(i, i + 5));
          }

          var detailedParts = [];
          var batchIdx = 0;

          function processNextChunk() {
            if (batchIdx >= chunkBatches.length) {
              setStudioProgress('Bước 3/3: Đang viết Phần Tổng Kết Toàn Cục và đóng gói Hồ Sơ Chi Tiết cho "' + v.Title + '"...');
              var allDetailTxt = detailedParts.join('\n\n');

              var synthPrompt = [
                'Bạn là Chuyên gia Tổng hợp Tri thức Cấp cao. Dưới đây là bản phân tích chi tiết từng mốc 3 phút của video "' + v.Title + '" (Kênh: ' + (v.ChannelName || 'YouTube') + ').',
                'Hãy viết PHẦN MỞ ĐẦU TỔNG QUAN (trình bày sạch bằng tiếng Việt có dấu, rõ ràng, không viết lan man) gồm đúng 4 mục để người đọc nắm toàn cảnh trong 60 giây trước khi đọc chi tiết từng 3 phút:',
                '1. TÓM LƯỢC GIÁ TRỊ CỐT LÕI (3–5 ý quan trọng nhất của cả video).',
                '2. BẢNG TỔNG HỢP TOÀN BỘ CON SỐ, THÔNG SỐ & CHỈ SỐ QUAN TRỌNG (giữ nguyên 100% số liệu, giá tiền, %, cấu hình xuất hiện trong video).',
                '3. KHO CÔNG CỤ, GITHUB REPO, PROMPT & LỆNH CLI ĐƯỢC NHẮC TỚI (liệt kê đầy đủ tên chính xác).',
                '4. CÁC BẪY THỰC TẾ & QUY TẮC VÀNG RÚT RA (áp dụng ngay vào thực tế).',
                '',
                '=== BẢN PHÂN TÍCH TỪNG 3 PHÚT ===',
                allDetailTxt.substring(0, 24000)
              ].join('\n');

              return MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 3200, timeoutMs: 90000, prompt: synthPrompt }).then(function (sumRes) {
                var execSummary = String((sumRes && sumRes.text) || '').trim();
                var fullDoc = [
                  '# HỒ SƠ PHÂN TÍCH SÂU CHI TIẾT TỪNG 3 PHÚT (KHÔNG CẦN XEM VIDEO)',
                  '- Tiêu đề video: ' + v.Title,
                  '- Kênh: ' + (v.ChannelName || 'YouTube') + ' | Thời lượng: ' + (v.DurationLabel || '') + ' | Ngày đăng: ' + String(v.PublishedAt || '').slice(0, 10),
                  '- Link gốc: ' + v.VideoUrl,
                  '- Nguồn lời thoại: ' + sourceNote + ' (' + blocks.length + ' phân đoạn 3 phút)',
                  '- Ngày tổng hợp: ' + MOD_01_CORE_UTILS.nowIso().slice(0, 16).replace('T', ' '),
                  '',
                  '================================================================',
                  '## PHẦN A: TỔNG QUAN, KHO CON SỐ & VŨ KHÍ TOÀN VIDEO',
                  '================================================================',
                  execSummary,
                  '',
                  '================================================================',
                  '## PHẦN B: PHÂN TÍCH CHI TIẾT TỪNG MỐC 3 PHÚT (BẢO TOÀN 100% THÔNG TIN)',
                  '================================================================',
                  allDetailTxt
                ].join('\n');

                delete state.livePreviewMdByUuid[v.VideoUUID];
                v.DeepDive3MinMd = fullDoc;
                v.DeepDiveStatus = 'DONE';
                v.PipelineStatus = 'EXTRACTED';
                v.UpdatedAt = MOD_01_CORE_UTILS.nowIso();

                return MOD_02_STORAGE_ADAPTER.put('video_vault', v).then(function () {
                  state.videosById[v.VideoUUID] = v;
                  MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
                  setStudioProgress('HOÀN TẤT! Đã tạo Hồ Sơ Chi Tiết từng 3 phút (' + blocks.length + ' mốc | ' + Math.round(fullDoc.length / 1024) + ' KB) cho "' + v.Title + '"! Bấm "2. Đẩy Vào Super Brain" để cập nhật Quy Trình mới.');
                  return { ok: true, markdown: fullDoc, blockCount: blocks.length };
                });
              });
            }

            var curBatch = chunkBatches[batchIdx++];
            var rangeLbl = curBatch[0].label.split('-')[0].trim() + ' -> ' + curBatch[curBatch.length - 1].label.split('-')[1].trim();
            setStudioProgress('Bước 2/3: Đang tóm tắt sâu chi tiết từng 3 phút — Cụm ' + batchIdx + '/' + chunkBatches.length + ' (' + rangeLbl + ') cho "' + v.Title + '"...');

            var batchText = curBatch.map(function (bk) {
              return '--- PHÂN ĐOẠN [' + bk.label + '] ---\n' + bk.text.substring(0, 4200);
            }).join('\n\n');

            var chunkPrompt = [
              'Bạn là Chuyên gia Phẫu thuật Nội dung Video (Lossless Technical Summarizer).',
              'Nhiệm vụ: Đọc kỹ lời thoại của video "' + v.Title + '" trong cụm ' + curBatch.length + ' phân đoạn 3 phút dưới đây và viết bản tóm tắt SÂU, ĐẦY ĐỦ, CHI TIẾT bằng tiếng Việt có dấu sao cho NGƯỜI ĐỌC KHÔNG CẦN XEM VIDEO VẪN HIỂU HẾT 100% VÀ KHÔNG BỎ SÓT BẤT KỲ THÔNG TIN NÀO.',
              '',
              'LUẬT BẢO TOÀN THÔNG TIN BẮT BUỘC (KHÔNG ĐƯỢC VI PHẠM):',
              '1. Bắt buộc tách tiêu đề rõ ràng cho ĐÚNG TỪNG MỐC 3 PHÚT có trong dữ liệu: "### Mốc [MM:SS - MM:SS] — [Chủ đề chính của đoạn này]".',
              '2. Trong MỖI mốc 3 phút, trình bày đủ các ý sau (mục nào thực sự không xuất hiện trong đoạn 3 phút đó thì bỏ qua, tuyệt đối không bịa):',
              '   - Nội dung & Luận điểm cốt lõi: Giải thích rõ cơ chế, từng bước thao tác, lý do tại sao tác giả làm vậy.',
              '   - Con số & Thông số cụ thể: Giữ lại ĐẦY ĐỦ 100% mọi con số, giá tiền, phần trăm, tốc độ, phiên bản, cấu hình, thời gian.',
              '   - Ví dụ minh họa & Case Study: Kể lại đầy đủ ví dụ thực tế, so sánh trước/sau tác giả đưa ra.',
              '   - Trích dẫn đắt giá & Vũ khí: Giữ nguyên văn câu nói đắt giá (quotes), câu lệnh Prompt, tên công cụ, thư viện, GitHub Repo, lệnh CLI.',
              '   - Lưu ý / Bẫy thực tế: Ghi rõ các lỗi hay gặp hoặc cảnh báo của tác giả.',
              '3. Trình bày văn bản sạch sẽ, gãy gọn, dễ đọc; không lặp lời thừa.',
              '',
              '=== LỜI THOẠI GỐC THEO TỪNG MỐC 3 PHÚT ===',
              batchText
            ].join('\n');

            return MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', maxTokens: 4800, timeoutMs: 95000, prompt: chunkPrompt }).then(function (aiRes) {
              detailedParts.push(String((aiRes && aiRes.text) || '').trim());
              state.livePreviewMdByUuid[v.VideoUUID] =
                '[ĐANG PHÂN TÍCH TRỰC TIẾP: Đã hoàn thành Cụm ' + batchIdx + '/' + chunkBatches.length + ' — ' + rangeLbl + '...]

' +
                detailedParts.join('

');
              render();
              return processNextChunk();
            });
          }

          return processNextChunk();
        }).catch(function (err) {
          setStudioProgress('Lỗi xử lý 3 phút cho "' + v.Title + '": ' + err.message, true);
          return { ok: false, error: err.message };
        });
      }

      function pushProcessedVideoToSuperBrain(v, silentMode) {
        if (!v || !v.DeepDive3MinMd) {
          if (!silentMode) MOD_01_CORE_UTILS.AppToast.show('Video này chưa chạy Tóm Tắt Sâu 3 Phút — hãy bấm chạy trước rồi đẩy vào Super Brain!', 'warn');
          return Promise.resolve({ ok: false });
        }
        setStudioProgress('Đang chưng cất Hạt Tri Thức [VD-xxxx] từ bản phân tích 3 phút của "' + v.Title + '" để cập nhật vào Super Brain...');

        var shortCode = (function (s) {
          var h = 2166136261;
          for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
          return 'VD-' + ('0000' + (h % 9999)).slice(-4);
        })(String(v.VideoUUID || v.Title));

        var distillPrompt = [
          'Bạn là Kiến trúc sư Trưởng đang chưng cất bản phân tích sâu từng 3 phút của video "' + v.Title + '" thành 4 đến 7 HẠT TRI THỨC NGUYÊN TỬ để nạp vào bộ nhớ sống Super Brain (dùng để cập nhật Quy Trình Vibe Code A-Z).',
          'YÊU CẦU:',
          '- Mỗi hạt phải cô đọng 1 quy tắc thực chiến, công cụ cụ thể, mẫu Prompt hoặc lỗi cấm kỵ có giá trị cao nhất từ video (giữ nguyên con số, tên công cụ, ví dụ cốt lõi).',
          '- Phân loại chính xác vào 1 trong 7 trụ cột: P1_IDEA, P2_ARCH_DB, P3_UX_UI, P4_MODULES, P5_PROMPT, P6_QA_SEC, P7_DEPLOY.',
          '- Chọn đúng loại: RULE, TOOL, PROMPT, ANTIPATTERN.',
          'CHỈ TRẢ VỀ MẢNG JSON HỢP LỆ (không giải thích thừa):',
          '[{"pillarCode":"P5_PROMPT","atomType":"RULE","title":"Tiêu đề ngắn <= 85 ký tự","takeaway":"Nội dung cụ thể 2-4 câu giữ đủ con số/ví dụ/tên công cụ","tags":"Video, VibeCode"}]',
          '',
          '=== BẢN PHÂN TÍCH SÂU 3 PHÚT CỦA VIDEO ===',
          String(v.DeepDive3MinMd).substring(0, 16000)
        ].join('\n');

        return MOD_03_AI_ADAPTER.callAI({ tier: 'SMART', jsonMode: true, maxTokens: 2800, timeoutMs: 85000, prompt: distillPrompt }).then(function (res) {
          var parsed = MOD_03_AI_ADAPTER.parseAiJsonSafe(res.text);
          var arr = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.atoms) ? parsed.atoms : []);
          var now = MOD_01_CORE_UTILS.nowIso();

          if (arr.length === 0) {
            arr = [{
              pillarCode: 'P5_PROMPT',
              atomType: 'RULE',
              title: '[Video 3p] ' + String(v.Title || '').substring(0, 75),
              takeaway: String(v.DeepDive3MinMd).substring(0, 650),
              tags: 'VIDEO_3MIN, VibeCode'
            }];
          }

          var atoms = arr.slice(0, 8).map(function (it, idx) {
            var pCode = /^P[1-7]_/.test(String(it.pillarCode || '')) ? String(it.pillarCode) : 'P5_PROMPT';
            var aType = /^(RULE|TOOL|PROMPT|ANTIPATTERN)$/.test(String(it.atomType || '').toUpperCase()) ? String(it.atomType).toUpperCase() : 'RULE';
            return {
              AtomUUID: 'atom_' + shortCode + '_' + (idx + 1),
              WorkspaceId: MOD_00_CONFIG.DEFAULT_WORKSPACE_ID,
              SourceCode: shortCode,
              SourceStore: 'video_vault',
              SourceRefId: v.VideoUUID,
              SourceType: 'VIDEO',
              SourceTitle: '[Video 3p] ' + String(v.Title || '').substring(0, 110),
              SourceUrl: String(v.VideoUrl || ''),
              PillarCode: pCode,
              AtomType: aType,
              AtomTitle: String(it.title || v.Title).substring(0, 110),
              AtomTakeaway: String(it.takeaway || '').substring(0, 750),
              Tags: String(it.tags || 'VIDEO_3MIN, VibeCode'),
              BattleTested: true,
              ConsensusCount: 2,
              PublishedAt: String(v.PublishedAt || now).slice(0, 10),
              DistilledBy: 'VIDEO_3MIN_STUDIO',
              IsDeleted: false,
              UpdatedAt: now
            };
          });

          v.SentToBrainFlag = true;
          v.UpdatedAt = now;

          return Promise.all([
            MOD_02_STORAGE_ADAPTER.bulkPut('super_brain_atoms', atoms),
            MOD_02_STORAGE_ADAPTER.put('video_vault', v)
          ]).then(function () {
            state.videosById[v.VideoUUID] = v;
            var gasUrl = String(MOD_01_CORE_UTILS.safeStorage.get(MOD_00_CONFIG.STORAGE_KEYS.GAS_URL, '') || '').trim();
            if (gasUrl) {
              MOD_02_STORAGE_ADAPTER.callGasBackend({
                action: 'syncData',
                mode: 'push',
                stores: ['super_brain_atoms'],
                data: { super_brain_atoms: atoms }
              }).catch(function () {});
            }
            if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.reload) MOD_16_SUPER_BRAIN.reload();
            MOD_01_CORE_UTILS.EventBus.emit('DB_CHANGED');
            setStudioProgress('ĐÃ CẬP NHẬT SUPER BRAIN! Nạp +' + atoms.length + ' Hạt Tri Thức [' + shortCode + '] từ "' + v.Title + '". Hãy bấm nút "3. Mở Super Brain -> Tạo Quy Trình Mới"!');
            if (!silentMode) {
              MOD_01_CORE_UTILS.AppToast.show('Đã nạp +' + atoms.length + ' hạt tri thức [' + shortCode + '] vào Super Brain! Sẵn sàng Tạo Quy Trình Mới.', 'ok');
            }
            return { ok: true, count: atoms.length, code: shortCode };
          });
        }).catch(function (err) {
          setStudioProgress('Lỗi đẩy vào Super Brain: ' + err.message, true);
          return { ok: false, error: err.message };
        });
      }

      function runAutoQueueBatchAll() {
        if (state.isBusy) return;
        var list = getQueueVideoObjects();
        var targets = list.filter(function (v) { return !v.DeepDive3MinMd; });
        if (targets.length === 0) targets = list;
        if (targets.length === 0) {
          return MOD_01_CORE_UTILS.AppToast.show('Kho Xử Lý Data đang trống! Hãy sang Ngăn 1 tick chọn video rồi bấm Đưa Vào Kho Xử Lý.', 'warn');
        }

        state.isBusy = true;
        state.stopBatchReq = false;
        render();

        var doneCnt = 0;
        var failNeedSub = 0;
        var lastFailReason = '';
        var idx = 0;

        function nextVid() {
          if (state.stopBatchReq || idx >= targets.length) {
            state.isBusy = false;
            var msg = 'Hoàn tất chạy lô Kho Xử Lý: Thành công ' + doneCnt + '/' + targets.length + ' video' +
              (failNeedSub > 0 ? (' | ' + failNeedSub + ' video chưa bóc được sub (' + (lastFailReason || 'dùng Colab Batch .ipynb') + ').') : '!');
            setStudioProgress(msg, failNeedSub > 0 && doneCnt === 0);
            MOD_01_CORE_UTILS.AppToast.show(msg, doneCnt > 0 ? 'ok' : 'warn');
            render();
            return;
          }
          var v = targets[idx++];
          state.activeVideoId = v.VideoUUID;
          render();
          run3MinDeepDiveForVideo(v, false).then(function (r) {
            if (r && r.ok) {
              doneCnt++;
              return pushProcessedVideoToSuperBrain(v, true);
            } else {
              failNeedSub++;
              if (r && r.error) lastFailReason = String(r.error);
            }
          }).then(function () {
            render();
            setTimeout(nextVid, 600);
          });
        }
        nextVid();
      }

      function buildColabBatchSubExtractorNotebook(videosArr) {
        var cleanList = (videosArr || []).map(function (v) {
          return {
            uuid: v.VideoUUID,
            id: v.ExternalId || '',
            title: String(v.Title || 'Video').substring(0, 120),
            url: String(v.VideoUrl || '')
          };
        });

        var c1 = [
          '# @title BUOC 1: CAI DAT YT-DLP & FASTER-WHISPER (MIEN PHI 100% TREN GOOGLE COLAB — 0 BYTE O CUNG MAY)',
          '# Bam Ctrl+F9 (hoac Runtime -> Run all). Chay xong Colab se tu tai file VAM_SUBS_BATCH.json ve may de nap thang vao Tab 8!',
          'import os, re, json, glob, shutil, subprocess',
          'from google.colab import files',
          'subprocess.run(["pip", "-q", "install", "-U", "yt-dlp", "faster-whisper"], check=False)',
          'VIDEOS = ' + JSON.stringify(cleanList, null, 2),
          'print("San sang boc sub chuan tung giay cho", len(VIDEOS), "video!")'
        ];

        var c2 = [
          '# @title BUOC 2: BOC SUB + DU PHONG WHISPER GPU -> XUAT FILE VAM_SUBS_BATCH.json NAP NGUOC VAO APP VAM',
          'def clean_vtt_timed(vtt_path):',
          '    out, seen = [], set()',
          '    cur_ts = ""',
          '    with open(vtt_path, "r", encoding="utf-8", errors="ignore") as f:',
          '        for raw in f:',
          '            ln = raw.strip()',
          '            if not ln or ln.startswith(("WEBVTT", "Kind:", "Language:", "NOTE")) or ln.isdigit(): continue',
          '            m = re.match(r"(\\d{2}:\\d{2}:\\d{2})\\.\\d+\\s*-->", ln)',
          '            if m:',
          '                cur_ts = m.group(1)',
          '                if cur_ts.startswith("00:"): cur_ts = cur_ts[3:]',
          '                continue',
          '            t = re.sub(r"<[^>]+>", "", ln).strip()',
          '            if not t or t in seen: continue',
          '            seen.add(t)',
          '            out.append(("[" + cur_ts + "] " + t) if cur_ts else t)',
          '    return "\\n".join(out)',
          '',
          'whisper_model = None',
          'results = {}',
          'os.makedirs("/content/vam_sub_tmp", exist_ok=True)',
          'for idx, v in enumerate(VIDEOS, 1):',
          '    print("[" + str(idx) + "/" + str(len(VIDEOS)) + "] Dang boc sub:", v["title"])',
          '    work = "/content/vam_sub_tmp/j_" + str(idx)',
          '    shutil.rmtree(work, ignore_errors=True)',
          '    os.makedirs(work, exist_ok=True)',
          '    subprocess.run(["yt-dlp", "--skip-download", "--write-subs", "--write-auto-subs", "--sub-lang", "vi,vi-orig,en,en-orig", "--sub-format", "vtt/srt/best", "-o", os.path.join(work, "sub.%(ext)s"), v["url"]], check=False)',
          '    sfiles = sorted(glob.glob(os.path.join(work, "*.vtt")) + glob.glob(os.path.join(work, "*.srt")))',
          '    txt = ""',
          '    if sfiles:',
          '        vi = [s for s in sfiles if ".vi" in os.path.basename(s).lower()]',
          '        txt = clean_vtt_timed(vi[0] if vi else sfiles[0])',
          '        print("  OK Sub san:", len(txt), "ky tu")',
          '    else:',
          '        print("  Khong co sub san -> Tai audio & chay Faster-Whisper...")',
          '        subprocess.run(["yt-dlp", "-f", "bestaudio/best", "-o", os.path.join(work, "aud.%(ext)s"), v["url"]], check=False)',
          '        afiles = glob.glob(os.path.join(work, "aud.*"))',
          '        if afiles:',
          '            if whisper_model is None:',
          '                from faster_whisper import WhisperModel',
          '                import torch',
          '                dev = "cuda" if torch.cuda.is_available() else "cpu"',
          '                whisper_model = WhisperModel("small", device=dev, compute_type="float16" if dev == "cuda" else "int8")',
          '            segs, _ = whisper_model.transcribe(afiles[0], vad_filter=True)',
          '            txt = "\\n".join(["[%02d:%02d] %s" % (int(sg.start // 60), int(sg.start % 60), sg.text.strip()) for sg in segs])',
          '            print("  OK Whisper:", len(txt), "ky tu")',
          '    if txt:',
          '        results[v["uuid"]] = {"title": v["title"], "transcript": txt}',
          '    shutil.rmtree(work, ignore_errors=True)',
          '',
          'out_file = "/content/VAM_SUBS_BATCH.json"',
          'with open(out_file, "w", encoding="utf-8") as f:',
          '    json.dump({"type": "VAM_SUBS_BATCH", "items": results}, f, ensure_ascii=False, indent=2)',
          'print("HOAN TAT! Dang tai file VAM_SUBS_BATCH.json ve may de ban nap vao Kho Xu Ly Tab 8...")',
          'files.download(out_file)'
        ];

        var nb = {
          nbformat: 4,
          nbformat_minor: 0,
          metadata: { colab: { name: 'VAM_BATCH_SUB_EXTRACTOR.ipynb', provenance: [] }, kernelspec: { name: 'python3', display_name: 'Python 3' } },
          cells: [
            { cell_type: 'code', metadata: {}, execution_count: null, outputs: [], source: c1.map(function (l) { return l + '\n'; }) },
            { cell_type: 'code', metadata: {}, execution_count: null, outputs: [], source: c2.map(function (l) { return l + '\n'; }) }
          ]
        };
        return {
          fileName: 'VAM_COLAB_BOC_SUB_HANG_LOAT_' + cleanList.length + 'vid.ipynb',
          content: JSON.stringify(nb, null, 2)
        };
      }

      function buildReadableHtmlFromMarkdown(title, mdText) {
        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        var htmlBody = String(mdText || '').split('\n').map(function (ln) {
          var t = ln.trim();
          if (!t) return '<br>';
          if (/^###\s+/.test(t)) return '<h3 style="color:#1e40af;margin:18px 0 6px 0;border-bottom:1px solid #bfdbfe;padding-bottom:4px;">' + esc(t.replace(/^###\s+/, '')) + '</h3>';
          if (/^##\s+/.test(t)) return '<h2 style="color:#0f172a;margin:22px 0 8px 0;background:#eff6ff;padding:8px 12px;border-left:4px solid #2563eb;border-radius:4px;">' + esc(t.replace(/^##\s+/, '')) + '</h2>';
          if (/^#\s+/.test(t)) return '<h1 style="color:#0f172a;margin:0 0 12px 0;">' + esc(t.replace(/^#\s+/, '')) + '</h1>';
          if (/^[-*]\s+/.test(t)) return '<div style="margin:4px 0 4px 14px;">• ' + esc(t.replace(/^[-*]\s+/, '')) + '</div>';
          return '<p style="margin:5px 0;">' + esc(t) + '</p>';
        }).join('\n');

        return '<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>' + esc(title) + '</title>' +
          '<style>body{font-family:system-ui,-apple-system,sans-serif;max-width:960px;margin:0 auto;padding:24px;line-height:1.65;color:#1e293b;background:#ffffff;}@media print{body{padding:10px;}}</style>' +
          '</head><body>' + htmlBody + '</body></html>';
      }

      function triggerFileDownload(fileName, content, mimeType) {
        var blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      function getQueueVideoObjects() {
        loadQueueIds();
        var list = [];
        state.queueIds.forEach(function (id) {
          if (state.videosById[id]) list.push(state.videosById[id]);
        });
        return list;
      }

      function reload() {
        loadQueueIds();
        return MOD_02_STORAGE_ADAPTER.getAll('video_vault', false).then(function (rows) {
          var map = {};
          (rows || []).forEach(function (v) {
            if (v && v.VideoUUID) {
              if (typeof MOD_14_TAB8_VIDEO_RADAR !== 'undefined' && MOD_14_TAB8_VIDEO_RADAR.sanitizeDurationLabel) {
                v.DurationLabel = MOD_14_TAB8_VIDEO_RADAR.sanitizeDurationLabel(v.DurationLabel, v.DurationSec);
              }
              map[v.VideoUUID] = v;
            }
          });
          state.videosById = map;
          state.queueIds = state.queueIds.filter(function (id) { return Boolean(map[id]); });
          saveQueueIds();
          updateQueueCounterBadges();
          if (state.activeTab8View === 'studio') render();
        });
      }

      function render() {
        updateQueueCounterBadges();
        updateLocalBridgeBadge();
        var listBox = document.getElementById('t8sQueueListContainer');
        var detailBox = document.getElementById('t8sDetailWorkspace');
        if (!listBox || !detailBox) return;

        var queueObjs = getQueueVideoObjects();
        var doneCount = queueObjs.filter(function (v) { return Boolean(v.DeepDive3MinMd); }).length;
        var brainCount = queueObjs.filter(function (v) { return Boolean(v.SentToBrainFlag); }).length;

        var setT = function (id, val) { var el = document.getElementById(id); if (el) el.textContent = String(val); };
        setT('t8sStatQueueTotal', queueObjs.length);
        setT('t8sStatDone', doneCount);
        setT('t8sStatBrain', brainCount);

        var bRunAll = document.getElementById('btnT8sRunAutoAll');
        var bStopAll = document.getElementById('btnT8sStopAutoAll');
        if (bRunAll) bRunAll.style.display = state.isBusy ? 'none' : 'inline-flex';
        if (bStopAll) bStopAll.style.display = state.isBusy ? 'inline-flex' : 'none';

        if (queueObjs.length === 0) {
          listBox.innerHTML =
            '<div class="state-box">' +
              '<h4>Kho Xử Lý Data Video đang trống</h4>' +
              '<p>Chuyển về Ngăn 1 (Danh Sách Video Đã Hút), tick chọn các video bạn muốn khai thác (hoặc bấm Chọn Tất Cả) rồi bấm <strong>+ Đưa Vào Kho Xử Lý Data</strong>.</p>' +
              '<button type="button" class="btn btn-primary" id="btnT8sBackToFeed">Quay lại Danh Sách Video</button>' +
            '</div>';
          detailBox.innerHTML =
            '<div class="state-box">' +
              '<h4>Quy trình 3 bước không cần xem video</h4>' +
              '<p>1. Chọn video đưa vào Kho Xử Lý -&gt; 2. Bấm Bóc Sub &amp; Tóm Tắt Sâu Chi Tiết Từng Mốc 3 Phút (giữ 100% con số, ví dụ, trích dẫn) -&gt; 3. Bấm Đẩy Vào Super Brain rồi sang Tab 9 bấm Tạo Quy Trình Mới!</p>' +
            '</div>';
          var bBack = document.getElementById('btnT8sBackToFeed');
          if (bBack) bBack.onclick = function () { switchTab8View('feed'); };
          return;
        }

        if (!state.activeVideoId || !state.videosById[state.activeVideoId] || state.queueIds.indexOf(state.activeVideoId) === -1) {
          state.activeVideoId = queueObjs[0].VideoUUID;
        }

        var esc = MOD_01_CORE_UTILS.escapeHtmlSafe;
        listBox.innerHTML = queueObjs.map(function (v, idx) {
          var isSel = v.VideoUUID === state.activeVideoId;
          var hasDone = Boolean(v.DeepDive3MinMd);
          var hasSub = Boolean(state.transcriptStore[v.VideoUUID] && state.transcriptStore[v.VideoUUID].blocks3Min.length > 0);
          var stBadge = v.SentToBrainFlag
            ? '<span class="badge badge-green">Đã vào Super Brain</span>'
            : (hasDone ? '<span class="badge badge-blue">Đã xong 3 phút</span>' : (hasSub ? '<span class="badge badge-amber">Đã có Sub</span>' : '<span class="badge">Chờ bóc Sub</span>'));

          return '<div class="list-item ' + (isSel ? 'selected' : '') + '" data-t8s-id="' + esc(v.VideoUUID) + '" style="margin-bottom:6px;cursor:pointer;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px;">' +
              '<div><strong>#' + (idx + 1) + '</strong> ' + stBadge + ' <span class="badge">' + esc(v.DurationLabel || '00:00') + '</span></div>' +
              '<button type="button" class="btn" data-t8s-rem="' + esc(v.VideoUUID) + '" style="padding:1px 6px;font-size:10.5px;color:var(--red);" title="Gỡ khỏi Kho Xử Lý">Gỡ</button>' +
            '</div>' +
            '<div style="font-size:12.5px;font-weight:700;line-height:1.35;">' + esc(v.Title) + '</div>' +
            '<div class="muted" style="font-size:11px;margin-top:2px;">' + esc(v.ChannelName || 'YouTube') + '</div>' +
          '</div>';
        }).join('');

        var rowEls = listBox.querySelectorAll('[data-t8s-id]');
        for (var r = 0; r < rowEls.length; r++) {
          rowEls[r].onclick = function () {
            state.activeVideoId = this.getAttribute('data-t8s-id');
            render();
          };
        }
        var remEls = listBox.querySelectorAll('[data-t8s-rem]');
        for (var d = 0; d < remEls.length; d++) {
          remEls[d].onclick = function (ev) {
            ev.stopPropagation();
            removeFromQueue(this.getAttribute('data-t8s-rem'));
          };
        }

        var active = state.videosById[state.activeVideoId];
        var subEntry = state.transcriptStore[active.VideoUUID] || null;
        var blocksCount = subEntry ? subEntry.blocks3Min.length : 0;

        detailBox.innerHTML =
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--border);">' +
            '<div style="flex:1;min-width:220px;">' +
              '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:4px;">' +
                '<span class="badge badge-blue">' + esc(active.Platform || 'YOUTUBE') + '</span>' +
                '<span class="badge">' + esc(active.DurationLabel || '00:00') + '</span>' +
                (blocksCount > 0 ? ('<span class="badge badge-green">Đã có Sub: ' + blocksCount + ' mốc 3 phút</span>') : '<span class="badge badge-amber">Chưa nạp Sub</span>') +
                (active.SentToBrainFlag ? '<span class="badge badge-green">Đã cập nhật Super Brain</span>' : '') +
              '</div>' +
              '<a href="' + esc(active.VideoUrl) + '" target="_blank" rel="noopener" style="font-size:15px;font-weight:800;color:var(--primary);text-decoration:none;">' + esc(active.Title) + ' ↗</a>' +
            '</div>' +
          '</div>' +

          '<div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px;">' +
            '<button type="button" class="btn btn-primary" id="btnT8sRunOne3Min" style="background:#7c3aed;border-color:#7c3aed;font-weight:800;padding:8px 13px;"' + (state.isBusy ? ' disabled' : '') + '>1. Bóc Sub &amp; Tóm Tắt Sâu Mỗi 3 Phút</button>' +
            '<button type="button" class="btn btn-green" id="btnT8sPushOneBrain" style="font-weight:800;padding:8px 13px;"' + (!active.DeepDive3MinMd || state.isBusy ? ' disabled' : '') + '>2. Đẩy Vào Super Brain (Cập Nhật Kiến Thức)</button>' +
            '<button type="button" class="btn btn-primary" id="btnT8sGoRebuildPlaybook" style="padding:8px 12px;font-weight:700;">3. Mở Super Brain -&gt; Tạo Quy Trình Mới</button>' +
          '</div>' +

          (function () {
            if (typeof MOD_22_CROSSTAB_BRIDGE === 'undefined' || !MOD_22_CROSSTAB_BRIDGE.extractResourcesFromVideoDeepDive) return '';
            var ext = MOD_22_CROSSTAB_BRIDGE.extractResourcesFromVideoDeepDive(active, subEntry ? subEntry.rawText : '');
            if (ext.githubRepos.length === 0 && ext.webApps.length === 0 && ext.toolMentions.length === 0) return '';
            return '<div style="margin-bottom:10px;padding:9px 11px;background:#f0fdf4;border:1.5px solid #86efac;border-radius:8px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;">' +
                '<strong style="font-size:12.5px;color:#065f46;">Đồ Nghề &amp; Tài Nguyên Bóc Tự Động Từ Video (' + ext.githubRepos.length + ' Repo | ' + ext.webApps.length + ' Web App)</strong>' +
                '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
                  (ext.githubRepos.length > 0 ? '<button type="button" class="btn btn-green" id="btnT8sPushExtRepos" style="padding:3px 9px;font-size:11.5px;font-weight:700;">Đẩy ' + ext.githubRepos.length + ' Repo -&gt; Tab 3</button>' : '') +
                  (ext.webApps.length > 0 ? '<button type="button" class="btn btn-primary" id="btnT8sPushExtApps" style="padding:3px 9px;font-size:11.5px;font-weight:700;">Đẩy ' + ext.webApps.length + ' App -&gt; Tab 7</button>' : '') +
                '</div>' +
              '</div>' +
              (ext.toolMentions.length > 0 ? ('<div style="font-size:11.5px;margin-bottom:4px;"><strong>Công cụ nhắc tới:</strong> ' + ext.toolMentions.map(function (t) { return '<span class="badge badge-blue">' + esc(t) + '</span>'; }).join(' ') + '</div>') : '') +
              (ext.githubRepos.length > 0 ? ('<div style="font-size:11.5px;margin-bottom:3px;"><strong>GitHub Repo:</strong> ' + ext.githubRepos.slice(0, 8).map(function (k) { return '<code>' + esc(k) + '</code>'; }).join(', ') + '</div>') : '') +
              (ext.webApps.length > 0 ? ('<div style="font-size:11.5px;"><strong>Web App / Tool:</strong> ' + ext.webApps.slice(0, 8).map(function (w) { return '<a href="' + esc(w.url) + '" target="_blank" rel="noopener">' + esc(w.name) + '</a>'; }).join(', ') + '</div>') : '') +
            '</div>';
          })() +

          '<details style="margin-bottom:10px;padding:8px 10px;background:#f8fafc;border:1px dashed #94a3b8;border-radius:7px;"' + (blocksCount === 0 && !active.DeepDive3MinMd ? ' open' : '') + '>' +
            '<summary style="cursor:pointer;font-weight:700;font-size:12px;color:var(--primary);">Nạp / Dán Phụ Đề Thủ Công (.SRT / .VTT / .TXT / .MD) — Tự băm chuẩn từng 3 phút</summary>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:7px 0;">' +
              '<label class="btn" style="padding:3px 9px;font-size:11.5px;cursor:pointer;">Chọn File Sub (.srt/.vtt/.txt/.md)<input type="file" id="t8sOneSubFileInp" accept=".srt,.vtt,.txt,.md" style="display:none;"></label>' +
              '<button type="button" class="btn btn-primary" id="btnT8sApplyPastedSub" style="padding:3px 9px;font-size:11.5px;">Băm Thành Các Mốc 3 Phút</button>' +
              '<span class="muted" style="font-size:11px;">(Tự động bỏ qua bước này nếu GAS đã bóc được sub hoặc bạn đã nạp file JSON từ Colab)</span>' +
            '</div>' +
            '<textarea id="t8sOneSubPasteArea" class="text-area" rows="4" style="font-size:11.5px;" placeholder="Dán toàn bộ phụ đề có hoặc không có mốc thời gian [MM:SS] vào đây rồi bấm Băm Thành Các Mốc 3 Phút...">' + esc(subEntry ? subEntry.rawText.substring(0, 40000) : '') + '</textarea>' +
          '</details>' +

          ((active.DeepDive3MinMd || state.livePreviewMdByUuid[active.VideoUUID])
            ? ('<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">' +
                '<strong style="font-size:13px;color:#065f46;">Hồ Sơ Nội Dung Chi Tiết Từng 3 Phút (' + Math.round(String(active.DeepDive3MinMd || state.livePreviewMdByUuid[active.VideoUUID] || '').length / 1024) + ' KB — Đọc hiểu 100% không cần xem video)</strong>' +
                '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
                  '<button type="button" class="btn btn-primary" id="btnT8sCopyOneMd" style="padding:4px 9px;font-size:11.5px;">Copy Toàn Bộ</button>' +
                  '<button type="button" class="btn btn-green" id="btnT8sDlOneMd" style="padding:4px 9px;font-size:11.5px;">Tải File .MD</button>' +
                  '<button type="button" class="btn" id="btnT8sDlOneHtml" style="padding:4px 9px;font-size:11.5px;">Tải Bản Đọc Đẹp (.HTML / In A4)</button>' +
                '</div>' +
              '</div>' +
              '<div class="code-box" style="max-height:480px;font-size:12.5px;line-height:1.6;white-space:pre-wrap;font-family:var(--font-sans);">' + esc(active.DeepDive3MinMd || state.livePreviewMdByUuid[active.VideoUUID] || '') + '</div>')
            : '<div class="state-box" style="margin-top:8px;">' +
                '<p>Bấm nút <strong>1. Bóc Sub &amp; Tóm Tắt Sâu Mỗi 3 Phút</strong> để AI đọc toàn bộ lời thoại và viết ra hồ sơ chi tiết từng khung 3 phút (giữ nguyên mọi con số, ví dụ minh họa, trích dẫn, công cụ và prompt).</p>' +
              '</div>');

        var bRun1 = document.getElementById('btnT8sRunOne3Min');
        if (bRun1) {
          bRun1.onclick = function () {
            if (state.isBusy) return;
            state.isBusy = true;
            render();
            run3MinDeepDiveForVideo(active, false).then(function () {
              state.isBusy = false;
              render();
            });
          };
        }
        var bPush1 = document.getElementById('btnT8sPushOneBrain');
        if (bPush1) {
          bPush1.onclick = function () {
            if (state.isBusy) return;
            state.isBusy = true;
            render();
            pushProcessedVideoToSuperBrain(active, false).then(function () {
              state.isBusy = false;
              render();
            });
          };
        }
        var bPushRep = document.getElementById('btnT8sPushExtRepos');
        if (bPushRep) {
          bPushRep.onclick = function () {
            var ext = MOD_22_CROSSTAB_BRIDGE.extractResourcesFromVideoDeepDive(active, subEntry ? subEntry.rawText : '');
            MOD_22_CROSSTAB_BRIDGE.pushExtractedVideoReposToTab3(active, ext.githubRepos);
          };
        }
        var bPushApp = document.getElementById('btnT8sPushExtApps');
        if (bPushApp) {
          bPushApp.onclick = function () {
            var ext = MOD_22_CROSSTAB_BRIDGE.extractResourcesFromVideoDeepDive(active, subEntry ? subEntry.rawText : '');
            MOD_22_CROSSTAB_BRIDGE.pushExtractedVideoAppsToTab7(active, ext.webApps);
          };
        }
        var bGoSb = document.getElementById('btnT8sGoRebuildPlaybook');
        if (bGoSb) {
          bGoSb.onclick = function () {
            VAM_APP.switchTab('tab9');
            if (typeof MOD_16_SUPER_BRAIN !== 'undefined' && MOD_16_SUPER_BRAIN.switchBrainMode) {
              MOD_16_SUPER_BRAIN.switchBrainMode('sop');
            }
          };
        }
        var bApplySub = document.getElementById('btnT8sApplyPastedSub');
        if (bApplySub) {
          bApplySub.onclick = function () {
            var raw = String((document.getElementById('t8sOneSubPasteArea') && document.getElementById('t8sOneSubPasteArea').value) || '').trim();
            if (!raw) return MOD_01_CORE_UTILS.AppToast.show('Chưa dán phụ đề vào ô!', 'warn');
            var blks = parseTranscriptInto3MinBlocks(raw, active.DurationSec);
            state.transcriptStore[active.VideoUUID] = { rawText: raw, blocks3Min: blks, sourceLabel: 'Nạp thủ công (' + blks.length + ' mốc 3p)' };
            try { if (raw.length < 180000) MOD_01_CORE_UTILS.safeStorage.set(SUB_CACHE_PREFIX + active.VideoUUID, raw); } catch (e) {}
            MOD_01_CORE_UTILS.AppToast.show('Đã băm phụ đề thành ' + blks.length + ' mốc 3 phút! Bấm "1. Bóc Sub & Tóm Tắt Sâu Mỗi 3 Phút" để chạy AI ngay.', 'ok');
            render();
          };
        }
        var fSub = document.getElementById('t8sOneSubFileInp');
        if (fSub) {
          fSub.onchange = function (ev) {
            var f = ev.target.files && ev.target.files[0];
            if (!f) return;
            var rd = new FileReader();
            rd.onload = function () {
              var txt = String(rd.result || '').trim();
              var blks = parseTranscriptInto3MinBlocks(txt, active.DurationSec);
              state.transcriptStore[active.VideoUUID] = { rawText: txt, blocks3Min: blks, sourceLabel: 'File ' + f.name + ' (' + blks.length + ' mốc 3p)' };
              try { if (txt.length < 180000) MOD_01_CORE_UTILS.safeStorage.set(SUB_CACHE_PREFIX + active.VideoUUID, txt); } catch (e) {}
              MOD_01_CORE_UTILS.AppToast.show('Đã nạp file ' + f.name + ' (' + blks.length + ' mốc 3 phút)!', 'ok');
              render();
            };
            rd.readAsText(f, 'UTF-8');
          };
        }
        var bCp1 = document.getElementById('btnT8sCopyOneMd');
        if (bCp1) bCp1.onclick = function () { MOD_01_CORE_UTILS.copyPlainText(active.DeepDive3MinMd, 'Đã Copy toàn bộ Hồ Sơ Chi Tiết 3 phút!'); };
        var bDlMd = document.getElementById('btnT8sDlOneMd');
        if (bDlMd) {
          bDlMd.onclick = function () {
            var fn = 'VAM_DEEPDIVE_3MIN_' + String(active.Title || 'video').replace(/[^0-9A-Za-z_\-]/g, '_').substring(0, 45) + '.md';
            triggerFileDownload(fn, active.DeepDive3MinMd, 'text/markdown;charset=utf-8');
          };
        }
        var bDlHtml = document.getElementById('btnT8sDlOneHtml');
        if (bDlHtml) {
          bDlHtml.onclick = function () {
            var fn = 'VAM_DEEPDIVE_3MIN_' + String(active.Title || 'video').replace(/[^0-9A-Za-z_\-]/g, '_').substring(0, 45) + '.html';
            triggerFileDownload(fn, buildReadableHtmlFromMarkdown(active.Title, active.DeepDive3MinMd), 'text/html;charset=utf-8');
          };
        }
      }

      function bindControls() {
        var bFeed = document.getElementById('btnTab8ViewFeed');
        var bStu = document.getElementById('btnTab8ViewStudio');
        if (bFeed) bFeed.onclick = function () { switchTab8View('feed'); };
        if (bStu) bStu.onclick = function () { switchTab8View('studio'); };

        var bRunAll = document.getElementById('btnT8sRunAutoAll');
        if (bRunAll) bRunAll.onclick = runAutoQueueBatchAll;
        var bStopAll = document.getElementById('btnT8sStopAutoAll');
        if (bStopAll) {
          bStopAll.onclick = function () {
            state.stopBatchReq = true;
            setStudioProgress('Đang dừng chạy lô sau video hiện tại...', true);
          };
        }

        var bPushAllBrain = document.getElementById('btnT8sPushAllBrain');
        if (bPushAllBrain) {
          bPushAllBrain.onclick = function () {
            if (state.isBusy) return;
            var ready = getQueueVideoObjects().filter(function (v) { return Boolean(v.DeepDive3MinMd) && !v.SentToBrainFlag; });
            if (ready.length === 0) ready = getQueueVideoObjects().filter(function (v) { return Boolean(v.DeepDive3MinMd); });
            if (ready.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Chưa có video nào hoàn tất Tóm Tắt 3 Phút để đẩy vào Super Brain!', 'warn');
            state.isBusy = true;
            render();
            var idx = 0, totalAtoms = 0;
            function nextP() {
              if (idx >= ready.length) {
                state.isBusy = false;
                MOD_01_CORE_UTILS.AppToast.show('Đã cập nhật +' + totalAtoms + ' hạt tri thức từ ' + ready.length + ' video vào Super Brain! Chuyển sang Tab 9 bấm Tạo Quy Trình Mới.', 'ok');
                render();
                return;
              }
              pushProcessedVideoToSuperBrain(ready[idx++], true).then(function (r) {
                if (r && r.ok) totalAtoms += Number(r.count || 0);
                setTimeout(nextP, 400);
              });
            }
            nextP();
          };
        }

        var bColabSub = document.getElementById('btnT8sDlColabBatchSub');
        if (bColabSub) {
          bColabSub.onclick = function () {
            var list = getQueueVideoObjects();
            if (list.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Kho Xử Lý đang trống!', 'warn');
            var nb = buildColabBatchSubExtractorNotebook(list);
            triggerFileDownload(nb.fileName, nb.content, 'application/json;charset=utf-8');
            MOD_01_CORE_UTILS.AppToast.show('Đã tải ' + nb.fileName + '! Thả vào Google Colab nhấn Ctrl+F9 -> nhận file VAM_SUBS_BATCH.json rồi bấm "Nạp JSON Sub Colab" ngay bên cạnh.', 'ok');
            window.open('https://colab.research.google.com/#create=true', '_blank', 'noopener');
          };
        }

        var inpJsonSub = document.getElementById('t8sImportColabSubJson');
        if (inpJsonSub) {
          inpJsonSub.onchange = function (ev) {
            var f = ev.target.files && ev.target.files[0];
            if (!f) return;
            var rd = new FileReader();
            rd.onload = function () {
              try {
                var parsed = JSON.parse(String(rd.result || '{}'));
                var items = (parsed && parsed.items) ? parsed.items : parsed;
                var loadedCnt = 0;
                Object.keys(items || {}).forEach(function (uuid) {
                  var row = items[uuid];
                  var txt = typeof row === 'string' ? row : String((row && row.transcript) || '');
                  if (!txt) return;
                  var vObj = state.videosById[uuid];
                  var blks = parseTranscriptInto3MinBlocks(txt, vObj ? vObj.DurationSec : 0);
                  if (blks.length > 0) {
                    state.transcriptStore[uuid] = { rawText: txt, blocks3Min: blks, sourceLabel: 'Colab Batch (' + blks.length + ' mốc 3p)' };
                    try { if (txt.length < 180000) MOD_01_CORE_UTILS.safeStorage.set(SUB_CACHE_PREFIX + uuid, txt); } catch (e) {}
                    loadedCnt++;
                  }
                });
                MOD_01_CORE_UTILS.AppToast.show('Đã nạp thành công lời thoại từng giây cho ' + loadedCnt + ' video! Bấm "Chạy Auto Tất Cả" ngay!', 'ok');
                render();
              } catch (err) {
                MOD_01_CORE_UTILS.AppToast.show('File JSON không hợp lệ: ' + err.message, 'err');
              }
            };
            rd.readAsText(f, 'UTF-8');
          };
        }

        var bExportAll = document.getElementById('btnT8sExportAllMergedMd');
        if (bExportAll) {
          bExportAll.onclick = function () {
            var doneList = getQueueVideoObjects().filter(function (v) { return Boolean(v.DeepDive3MinMd); });
            if (doneList.length === 0) return MOD_01_CORE_UTILS.AppToast.show('Chưa có video nào hoàn tất phân tích 3 phút để xuất gộp!', 'warn');
            var merged = '# TỔNG HỢP HỒ SƠ PHÂN TÍCH SÂU TỪNG 3 PHÚT (' + doneList.length + ' VIDEO)\n- Ngày xuất: ' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '\n\n' +
              doneList.map(function (v) { return v.DeepDive3MinMd; }).join('\n\n================================================================\n\n');
            triggerFileDownload('VAM_TONG_HOP_3PHUT_' + doneList.length + 'vid_' + MOD_01_CORE_UTILS.nowIso().slice(0, 10) + '.md', merged, 'text/markdown;charset=utf-8');
            MOD_01_CORE_UTILS.AppToast.show('Đã xuất gộp ' + doneList.length + ' hồ sơ chi tiết 3 phút ra 1 file .MD!', 'ok');
          };
        }

        var bClearQ = document.getElementById('btnT8sClearQueue');
        if (bClearQ) {
          bClearQ.onclick = function () {
            if (state.queueIds.length === 0) return;
            MOD_01_CORE_UTILS.AppModal.confirm('Dọn Kho Xử Lý', 'Gỡ toàn bộ ' + state.queueIds.length + ' video khỏi danh sách Kho Xử Lý? (Video gốc và bản phân tích đã lưu trong Tab 8 vẫn còn nguyên).', function () {
              state.queueIds = [];
              saveQueueIds();
              render();
            });
          };
        }
      }

      return {
        init: function () { bindControls(); checkLocalSubBridge(); return reload(); },
        checkLocalSubBridge: checkLocalSubBridge,
        reload: reload,
        switchTab8View: switchTab8View,
        addVideosToQueue: addVideosToQueue,
        parseTranscriptInto3MinBlocks: parseTranscriptInto3MinBlocks,
        buildColabBatchSubExtractorNotebook: buildColabBatchSubExtractorNotebook,
        buildReadableHtmlFromMarkdown: buildReadableHtmlFromMarkdown
      };
    })();
    /* === MODULE MOD_19_VIDEO_STUDIO END === */
