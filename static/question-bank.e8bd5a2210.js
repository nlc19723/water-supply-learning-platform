/* ==================================================================
 * 练习题全库引擎 v2.27.2
 * 独立于 app.js 闭包，接管「练习题全库」四个面板：顺序练习/模拟考试/错题本/成绩看板。
 * 依赖：window.QUESTION_BANK（curriculum 构建产物）、window.MAT_DATA（材料库，可选）。
 * 数据：全部本地 localStorage，不计分不排名（阶段三声明保留）。
 * v2.27.2：localStorage key 由「绑定题目数」改为固定 qb_v1；加题不再重置本机进度。
 * ================================================================== */
(function () {
  'use strict';
  var QB = (window.QUESTION_BANK || []).slice();          // 随堂题主体（数量随构建变化）
  var LS_KEY = 'qb_v1';                                   // 固定键：与题目数解耦，加题/删题都不换键
  var LS_MIGRATED = 'qb_v1_migrated_v1';                  // 一次性迁移幂等标记
  var LEGACY_PREFIX = 'qb_v1_';                           // 旧键前缀 qb_v1_<quizCount>
  var boardOrder = ['XG', 'CL', 'GW', 'AZ'];

  // ---------- 工具 ----------
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { var x = a.slice(); for (var i = x.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)); var t = x[i]; x[i] = x[j]; x[j] = t; } return x; }
  function load() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch (e) { return {}; } }
  function save(d) { try { localStorage.setItem(LS_KEY, JSON.stringify(d)); } catch (e) {} }
  function store() { var d = load(); d.progress = d.progress || {}; d.wrong = d.wrong || {};
    d.history = d.history || []; d.feedback = d.feedback || []; return d; }

  /* v2.27.2 一次性数据迁移：把旧 qb_v1_<quizCount> 的数据按题目 ID 无损并入固定键 qb_v1。
   * 迁移条件：打过标记则跳过（幂等）；无旧键则只打标记。合并规则：
   *   progress/wrong 以题目 ID 为键，冲突时取更新时间较新者、错误次数累加；
   *   history/feedback 为数组，按 (id+time) 去重后追加，上限沿袭 500 条。
   * 迁移失败不影响主流程（try/catch 吞掉），下次加载重试。 */
  function migrateLegacy() {
    try {
      if (localStorage.getItem(LS_MIGRATED) === '1') return;
      var legacy = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(LEGACY_PREFIX) === 0 && /^qb_v1_\d+$/.test(k)) legacy.push(k);
      }
      if (!legacy.length) { localStorage.setItem(LS_MIGRATED, '1'); return; }
      // 从旧到新排序，保证高 quizCount（更近的数据）后合并、覆盖低版本
      legacy.sort(function (a, b) {
        return parseInt(a.slice(LEGACY_PREFIX.length), 10) - parseInt(b.slice(LEGACY_PREFIX.length), 10);
      });
      var cur = load();
      cur.progress = cur.progress || {}; cur.wrong = cur.wrong || {};
      cur.history = Array.isArray(cur.history) ? cur.history : [];
      cur.feedback = Array.isArray(cur.feedback) ? cur.feedback : [];
      legacy.forEach(function (k) {
        var d = null;
        try { d = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) {}
        if (!d || typeof d !== 'object') return;
        // progress: 题目 ID -> 状态，取更新时间新者
        if (d.progress && typeof d.progress === 'object') {
          Object.keys(d.progress).forEach(function (id) {
            var o = cur.progress[id], n = d.progress[id];
            if (!o || (n && (n.t || 0) >= (o.t || 0))) cur.progress[id] = n;
          });
        }
        // wrong: 题目 ID -> {n,last,qid}，次数累加、时间取新
        if (d.wrong && typeof d.wrong === 'object') {
          Object.keys(d.wrong).forEach(function (id) {
            var o = cur.wrong[id], n = d.wrong[id];
            if (!o || !n) { if (n) cur.wrong[id] = n; return; }
            cur.wrong[id] = { n: (o.n || 0) + (n.n || 0),
              last: (n.last || '') > (o.last || '') ? n.last : o.last, qid: id };
          });
        }
        // history / feedback: 按 id+time 去重追加
        var hsig = {}; cur.history.forEach(function (h) { hsig[(h.id || '') + '|' + h.t] = 1; });
        (Array.isArray(d.history) ? d.history : []).forEach(function (h) {
          var key = (h.id || '') + '|' + h.t; if (!hsig[key]) { hsig[key] = 1; cur.history.push(h); }
        });
        var fsig = {}; cur.feedback.forEach(function (f) { fsig[(f.id || '') + '|' + f.t] = 1; });
        (Array.isArray(d.feedback) ? d.feedback : []).forEach(function (f) {
          var key = (f.id || '') + '|' + f.t; if (!fsig[key]) { fsig[key] = 1; cur.feedback.push(f); }
        });
      });
      if (cur.history.length > 500) cur.history = cur.history.slice(-500);
      save(cur);
      legacy.forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} });
      localStorage.setItem(LS_MIGRATED, '1');
    } catch (e) { /* 迁移失败不阻断主流程，下次加载再试 */ }
  }
  function isMulti(q) { return q.type === '多选'; }
  function normalizeAnswer(q) { return (q.answer || []).slice().sort().join(','); }

  // ---------- 状态 ----------
  var state = { tab: 'quiz', filtered: QB.slice(), qi: 0, score: 0, picked: [],
    locked: false, exam: null, wrongMode: false };

  // ---------- 筛选器 ----------
  function uniqueBy(arr, fn) { var seen = {}, out = []; arr.forEach(function (x) {
    var k = fn(x); if (k && !seen[k]) { seen[k] = 1; out.push(k); } }); return out; }
  function buildFilters() {
    var boards = boardOrder.map(function (b) {
      var q = QB.find(function (x) { return x.board === b; }); return q ? [b, q.boardName] : null;
    }).filter(Boolean);
    // v2.27.1：QB 已按课程编号升序，uniqueBy 按首次出现顺序即为课程顺序，勿再用字符串 sort
    // （否则 C10/C100/C11 会乱序）。课程下拉保持与顺序练习一致的课程次序。
    var courses = uniqueBy(QB, function (q) { return q.courseId; });
    var types = uniqueBy(QB, function (q) { return q.type; });
    var topics = uniqueBy(QB, function (q) { return q.topic; }).sort();
    return { boards: boards, courses: courses, types: types, topics: topics };
  }
  function filterBarHTML(f) {
    function opts(list, valKey, labelFn, all) {
      return '<option value="">' + all + '</option>' + list.map(function (x) {
        // 修复：valKey 可能是数字索引 0（板块取 board code），不能用 truthy 判断；
        // 仅 null/undefined 表示「取 x 本身」。原写法 valKey=0 会退化成 v=x（整个数组），
        // 导致 option value="XG,新手入门" 与 q.board="XG" 永不相等，筛选后 0 题。
        var v = (valKey === null || valKey === undefined) ? x : x[valKey];
        var t = labelFn ? labelFn(x) : x;
        return '<option value="' + esc(v) + '">' + esc(t) + '</option>'; }).join('');
    }
    return '<div class="qb-filters" id="qbFilters">' +
      '<label>板块<select id="qbFboard">' + opts(f.boards, 0, function (x) { return x[1]; }, '全部板块') + '</select></label>' +
      '<label>课程<select id="qbFcourse">' + opts(f.courses, null, null, '全部课程') + '</select></label>' +
      '<label>题型<select id="qbFtype">' + opts(f.types, null, null, '全部题型') + '</select></label>' +
      '<label>知识点<select id="qbFtopic">' + opts(f.topics, null, function (t) { return t.length > 18 ? t.slice(0, 18) + '…' : t; }, '全部知识点') + '</select></label>' +
      '</div>';
  }
  function applyFilter() {
    var b = $('#qbFboard').value, c = $('#qbFcourse').value,
      t = $('#qbFtype').value, tp = $('#qbFtopic').value;
    state.filtered = QB.filter(function (q) {
      return (!b || q.board === b) && (!c || q.courseId === c) &&
        (!t || q.type === t) && (!tp || q.topic === tp);
    });
    state.qi = 0; state.score = 0; state.picked = []; state.locked = false;
    renderQuiz();
  }

  // ---------- 顺序练习 ----------
  function currentQuestion() {
    if (state.wrongMode) return state.filtered[state.qi];
    return state.filtered[state.qi];
  }
  function renderQuiz() {
    var box = $('#p-quiz'); if (!box) return;
    var f = buildFilters();
    var list = state.filtered;
    var head = filterBarHTML(f) +
      '<div class="qb-count">当前题库 <b>' + list.length + '</b> 题' +
      (list.length !== QB.length ? '（已从 ' + QB.length + ' 题中筛选）' : '') + '</div>';
    if (!list.length) {
      box.innerHTML = head + '<div class="empty"><div class="e-ic">◌</div>没有符合条件的题目，请调整筛选条件</div>';
      return;
    }
    if (state.qi >= list.length) {
      var pct = Math.round(state.score / list.length * 100);
      box.innerHTML = head + '<div class="quiz"><div class="score">' +
        '<div class="big">' + state.score + ' / ' + list.length + '</div>' +
        '<div class="st">正确率 ' + pct + '% · ' +
        (pct === 100 ? '全部正确，掌握扎实' : pct >= 60 ? '及格，继续巩固薄弱点' : '需重练，建议回到课程复习') +
        '</div></div><div class="qb-actions" style="justify-content:center">' +
        '<button class="btn primary" id="qbAgain">再来一组</button>' +
        '<button class="btn" id="qbWrongReview">复习本组错题</button></div></div>';
      $('#qbAgain').onclick = function () { state.qi = 0; state.score = 0; state.picked = []; state.locked = false; renderQuiz(); };
      $('#qbWrongReview').onclick = function () { openWrong(); };
      bindFilters(); return;
    }
    var q = list[state.qi];
    var multi = isMulti(q);
    var keys = ['A', 'B', 'C', 'D'].filter(function (k) { return (q.options[k] || '').trim(); });
    var order = keys;  // 选项按 A→B→C→D 原始顺序展示，不再打乱（全库统一）
    var meta = [q.boardName, q.courseId, q.topic].filter(Boolean).join(' · ');
    var rel = window.MAT_DATA && window.MAT_DATA.some(function (m) {
      return q.topic && (q.topic.indexOf(m.name) >= 0 || m.name.indexOf(q.topic) >= 0); });
    box.innerHTML = head +
      '<div class="quiz">' +
      '<div class="qbar"><span class="qnum">第 <b>' + (state.qi + 1) + '</b> / ' + list.length + ' 题</span>' +
      '<span class="qk">' + esc(q.boardName || '') + (multi ? ' · 多选' : '') + '</span></div>' +
      '<div class="qtext"><span class="qtype">' + esc(q.type) + '</span>' + esc(q.stem) + '</div>' +
      '<div class="qmeta">' + esc(meta) + '</div>' +
      '<div id="qbOpts" role="' + (multi ? 'group' : 'radiogroup') + '" aria-label="答案选项">' +
      order.map(function (k) {
        return '<div class="opt' + (multi ? ' multi' : '') + '" role="' + (multi ? 'checkbox' : 'radio') +
          '" tabindex="0" aria-checked="false" data-k="' + k + '"><span class="mk">' +
          k + '</span><span>' + esc(q.options[k]) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="qfoot"><span class="qhint" id="qbHint">' +
      (multi ? '可多选，选完点「确认」' : '请选择答案') + '</span>' +
      (multi ? '<button class="btn primary" id="qbConfirm" disabled aria-disabled="true">确认</button>'
        : '<button class="btn primary" id="qbNext" disabled aria-disabled="true">下一题</button>') + '</div>' +
      '<div class="qexplain" id="qbExplain" style="display:none"></div>' +
      '<div class="qb-actions"><button class="btn" id="qbFeedback">反馈纠错</button>' +
      '<button class="btn" id="qbSkip">跳过</button></div>' +
      '</div>';
    state.picked = []; state.locked = false;
    bindOptions(q, keys, order, multi);
    bindFilters();
    $('#qbSkip').onclick = function () { state.qi++; renderQuiz(); };
    $('#qbFeedback').onclick = function () { feedbackPrompt(q); };
  }

  function bindOptions(q, keys, order, multi) {
    var box = $('#qbOpts');
    var choose = function (el) {
      if (state.locked) return;
      var k = el.dataset.k;
      if (multi) {
        var i = state.picked.indexOf(k);
        if (i >= 0) { state.picked.splice(i, 1); el.classList.remove('sel'); el.setAttribute('aria-checked', 'false'); }
        else { state.picked.push(k); el.classList.add('sel'); el.setAttribute('aria-checked', 'true'); }
        var cf = $('#qbConfirm'); if (cf) { cf.disabled = false; cf.removeAttribute('aria-disabled'); }
      } else {
        state.picked = [k];
        $$('.opt', box).forEach(function (x) { x.classList.remove('sel'); x.setAttribute('aria-checked', 'false'); });
        el.classList.add('sel'); el.setAttribute('aria-checked', 'true');
        judge(q, keys);
      }
    };
    $$('.opt', box).forEach(function (o) {
      o.addEventListener('click', function () { choose(o); });
      o.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(o); }
      });
    });
    if (multi) $('#qbConfirm').onclick = function () { if (state.picked.length) judge(q, keys); };
  }

  function judge(q, keys) {
    if (state.locked) return;
    state.locked = true;
    var picked = state.picked.slice().sort().join(',');
    var correct = normalizeAnswer(q);
    var ok = picked === correct;
    $$('#qbOpts .opt').forEach(function (x) {
      var k = x.dataset.k;
      x.setAttribute('aria-checked', (state.picked.indexOf(k) >= 0) ? 'true' : 'false');
      if (q.answer.indexOf(k) >= 0) x.classList.add('correct');
      else if (state.picked.indexOf(k) >= 0) x.classList.add('wrong');
      x.style.pointerEvents = 'none';
    });
    $('#qbHint').textContent = ok ? '✓ 答对了' : '✗ 正确答案：' + q.answer.slice().sort().join('、');
    $('#qbExplain').style.display = '';
    $('#qbExplain').innerHTML = '<b>解析：</b>' + esc(q.explain);
    if (ok) state.score++; else recordWrong(q);
    // 下一步按钮
    var nextId = $('#qbNext') ? 'qbNext' : 'qbConfirm';
    var btn = $('#' + nextId);
    if (btn) { btn.textContent = (state.qi + 1 >= state.filtered.length) ? '查看结果' : '下一题';
      btn.disabled = false; btn.removeAttribute('aria-disabled');
      btn.onclick = function () { state.qi++; renderQuiz(); }; }
    recordHistory(q, ok);
  }

  function bindFilters() {
    ['qbFboard', 'qbFcourse', 'qbFtype', 'qbFtopic'].forEach(function (id) {
      var el = $('#' + id); if (el) el.onchange = applyFilter;
    });
  }

  // ---------- 本地记录 ----------
  function recordWrong(q) {
    var d = store(); var w = d.wrong[q.id] || { n: 0, last: '' };
    w.n++; w.last = new Date().toISOString(); w.qid = q.id; d.wrong[q.id] = w; save(d);
  }
  function recordHistory(q, ok) {
    var d = store();
    d.history.push({ id: q.id, ok: !!ok, t: Date.now(), board: q.board });
    if (d.history.length > 500) d.history = d.history.slice(-500);
    save(d);
  }
  function feedbackPrompt(q) {
    var reason = window.prompt('反馈这道题的问题（题干/答案/解析）。留空取消：', '');
    if (!reason || !reason.trim()) return;
    var d = store(); d.feedback.push({ id: q.id, reason: reason.trim(), t: Date.now() }); save(d);
    if (window.showToast) window.showToast('已记录反馈（仅保存在本机）');
    else alert('已记录反馈（仅保存在本机）');
  }

  // ---------- 模拟考试 ----------
  // M2：计时器生命周期。切离考试 Tab 暂停、切回恢复，避免后台偷时间与重复叠加。
  function pauseExamTimer() {
    var ex = state.exam;
    if (ex && ex.timer) { clearInterval(ex.timer); ex.timer = null; }
  }
  function resumeExamTimer() {
    var ex = state.exam;
    if (!ex || ex.timer || ex.seconds <= 0) return;   // 已结束/已交卷不再计时
    ex.timer = setInterval(function () {
      if (!state.exam) return;                        // 防御：考试已结束但回调排队
      state.exam.seconds--;
      var el = $('#qbTimer');
      if (el) { el.textContent = fmtTime(state.exam.seconds); if (state.exam.seconds < 300) el.classList.add('low'); }
      if (state.exam.seconds <= 0) finishExam();
    }, 1000);
  }
  function startExam() {
    pauseExamTimer();   // 清理上一次残留计时器，避免「再考一次」时重复叠加
    // 组卷：按题型配比，单选10/多选5/辨析3/排序2（不足则补足）
    var byType = {};
    QB.forEach(function (q) { (byType[q.type] = byType[q.type] || []).push(q); });
    var ratio = [['单选', 10], ['多选', 5], ['辨析题', 3], ['排序题', 2]];
    var picked = [];
    ratio.forEach(function (r) { picked = picked.concat(shuffle(byType[r[0]] || []).slice(0, r[1])); });
    if (picked.length < 20) picked = shuffle(QB).slice(0, 20);
    picked = shuffle(picked);
    state.exam = { list: picked, idx: 0, answers: {}, seconds: 30 * 60, timer: null };
    renderExam();
    resumeExamTimer();
  }
  function fmtTime(s) { var m = Math.floor(s / 60), ss = s % 60;
    return String(m).padStart(2, '0') + ':' + String(ss).padStart(2, '0'); }
  function renderExam() {
    var box = $('#p-exam'); var ex = state.exam; if (!box || !ex) return;
    if (ex.idx >= ex.list.length) { finishExam(); return; }
    var q = ex.list[ex.idx], multi = isMulti(q);
    var keys = ['A', 'B', 'C', 'D'].filter(function (k) { return (q.options[k] || '').trim(); });
    var order = keys;  // 选项按 A→B→C→D 原始顺序展示，不再打乱（全库统一）
    box.innerHTML = '<div class="quiz">' +
      '<div class="exam-head"><div><b>模拟考试 · 第 ' + (ex.idx + 1) + ' / ' + ex.list.length + ' 题</b>' +
      '<div class="qmeta">不计分、不排名，仅本机练习</div></div>' +
      '<div class="exam-timer" id="qbTimer">' + fmtTime(ex.seconds) + '</div></div>' +
      '<div class="qtext"><span class="qtype">' + esc(q.type) + '</span>' + esc(q.stem) + '</div>' +
      '<div id="examOpts" role="' + (multi ? 'group' : 'radiogroup') + '">' +
      order.map(function (k) {
        return '<div class="opt' + (multi ? ' multi' : '') + '" role="' + (multi ? 'checkbox' : 'radio') +
          '" tabindex="0" data-k="' + k + '"><span class="mk">' + k +
          '</span><span>' + esc(q.options[k]) + '</span></div>'; }).join('') + '</div>' +
      '<div class="qb-actions"><button class="btn primary" id="examNext">' +
      (ex.idx + 1 >= ex.list.length ? '交卷' : '下一题') + '</button>' +
      '<button class="btn" id="examSubmit">提前交卷</button></div></div>';
    var sel = ex.answers[q.id] || [];
    $$('#examOpts .opt').forEach(function (o) {
      if (sel.indexOf(o.dataset.k) >= 0) { o.classList.add('sel'); o.setAttribute('aria-checked', 'true'); }
      o.onclick = function () {
        var k = o.dataset.k;
        if (multi) { var i = sel.indexOf(k); if (i >= 0) { sel.splice(i, 1); o.classList.remove('sel'); }
          else { sel.push(k); o.classList.add('sel'); } }
        else { sel = [k]; $$('#examOpts .opt').forEach(function (x) { x.classList.remove('sel'); }); o.classList.add('sel'); }
        ex.answers[q.id] = sel.slice();
      };
    });
    $('#examNext').onclick = function () { ex.idx++; renderExam(); };
    $('#examSubmit').onclick = function () { finishExam(); };
  }
  function finishExam() {
    var ex = state.exam; if (!ex) return;
    if (ex.timer) { clearInterval(ex.timer); ex.timer = null; }
    var correct = 0;
    ex.list.forEach(function (q) {
      var got = (ex.answers[q.id] || []).slice().sort().join(',');
      if (got === normalizeAnswer(q)) correct++; else recordWrong(q);
    });
    var score = Math.round(correct / ex.list.length * 100);
    var d = store();
    d.history.push({ id: 'EXAM', ok: correct === ex.list.length, correct: correct,
      total: ex.list.length, score: score, t: Date.now() }); save(d);
    var box = $('#p-exam');
    box.innerHTML = '<div class="quiz"><div class="score"><div class="big">' + correct + ' / ' + ex.list.length +
      '</div><div class="st">正确率 ' + score + '% · 本次成绩仅保存在本机，不计入正式考核</div></div>' +
      '<div class="stat-grid"><div class="stat-card"><div class="n">' + correct + '</div><div class="t">答对</div></div>' +
      '<div class="stat-card"><div class="n">' + (ex.list.length - correct) + '</div><div class="t">答错（已入错题本）</div></div></div>' +
      '<div class="qb-actions" style="justify-content:center">' +
      '<button class="btn primary" id="examAgain">再考一次</button></div>' +
      '<div class="qexplain" style="margin-top:16px"><b>逐题解析：</b><br>' +
      ex.list.map(function (q, i) {
        var got = (ex.answers[q.id] || []).slice().sort().join(',');
        var ok = got === normalizeAnswer(q);
        return (i + 1) + '. ' + (ok ? '✓' : '✗') + ' ' + esc(q.stem.slice(0, 40)) + '…<br>' +
          '<span style="color:var(--s-ink-2,#64748B)">正确答案 ' + esc(q.answer.join('、')) + '：' + esc(q.explain.slice(0, 120)) + '</span>';
      }).join('<br>') + '</div></div>';
    $('#examAgain').onclick = startExam;
    state.exam = null;
  }

  // ---------- 错题本 ----------
  function openWrong() {
    var d = store();
    var ids = Object.keys(d.wrong);
    var list = ids.map(function (id) { return QB.find(function (q) { return q.id === id; }); }).filter(Boolean);
    state.filtered = list; state.qi = 0; state.score = 0; state.picked = []; state.locked = false;
    state.wrongMode = true;
    switchTab('wrong'); renderWrong();
  }
  function renderWrong() {
    var box = $('#p-wrong'); if (!box) return;
    var d = store(), ids = Object.keys(d.wrong);
    var list = ids.map(function (id) { return QB.find(function (q) { return q.id === id; }); }).filter(Boolean);
    if (!list.length) {
      box.innerHTML = '<div class="quiz"><div class="empty"><div class="e-ic">✓</div>' +
        '<b>暂无错题</b><div style="margin-top:6px">顺序练习或模拟考试答错后，会自动归集到这里</div></div></div>';
      return;
    }
    if (!state.wrongMode) {
      box.innerHTML = '<div class="quiz"><div class="qb-count">共 <b>' + list.length + '</b> 道错题（本地归集）</div>' +
        '<div class="qmeta">答错次数越高越应优先复习。重练答对后可移除。</div>' +
        '<div class="qb-actions" style="margin-top:14px"><button class="btn primary" id="wrongStart">开始重练</button>' +
        '<button class="btn" id="wrongClear">清空错题本</button></div></div>';
      $('#wrongStart').onclick = function () {
        state.filtered = list.slice(); state.qi = 0; state.score = 0; state.picked = [];
        state.locked = false; state.wrongMode = true; renderWrongQuiz(); };
      $('#wrongClear').onclick = function () {
        if (!window.confirm('确定清空本机错题本？')) return;
        var dd = store(); dd.wrong = {}; save(dd); renderWrong(); };
      return;
    }
    renderWrongQuiz();
  }
  function renderWrongQuiz() {
    var box = $('#p-wrong'), list = state.filtered;
    if (state.qi >= list.length) {
      box.innerHTML = '<div class="quiz"><div class="score"><div class="big">' + state.score + ' / ' + list.length +
        '</div><div class="st">错题重练完成，答对的题已从错题本移除</div></div>' +
        '<div class="qb-actions" style="justify-content:center"><button class="btn primary" id="wrongDone">完成</button></div></div>';
      $('#wrongDone').onclick = function () { state.wrongMode = false; renderWrong(); };
      return;
    }
    var q = list[state.qi], multi = isMulti(q);
    var keys = ['A', 'B', 'C', 'D'].filter(function (k) { return (q.options[k] || '').trim(); });
    var order = keys;  // 选项按 A→B→C→D 原始顺序展示，不再打乱（全库统一）
    var d = store(), wn = d.wrong[q.id] ? d.wrong[q.id].n : 0;
    box.innerHTML = '<div class="quiz"><div class="qbar">' +
      '<span class="qnum">错题重练 第 <b>' + (state.qi + 1) + '</b> / ' + list.length + ' 题</span>' +
      '<span class="qk">曾错 ' + wn + ' 次</span></div>' +
      '<div class="qtext"><span class="qtype">' + esc(q.type) + '</span>' + esc(q.stem) + '</div>' +
      '<div id="wOpts" role="' + (multi ? 'group' : 'radiogroup') + '">' +
      order.map(function (k) {
        return '<div class="opt' + (multi ? ' multi' : '') + '" role="' + (multi ? 'checkbox' : 'radio') +
          '" tabindex="0" data-k="' + k + '"><span class="mk">' + k +
          '</span><span>' + esc(q.options[k]) + '</span></div>'; }).join('') + '</div>' +
      '<div class="qfoot"><span class="qhint" id="wHint">' + (multi ? '可多选，选完点确认' : '请选择答案') + '</span>' +
      (multi ? '<button class="btn primary" id="wConfirm" disabled aria-disabled="true">确认</button>'
        : '<button class="btn primary" id="wNext" disabled aria-disabled="true">下一题</button>') + '</div>' +
      '<div class="qexplain" id="wExplain" style="display:none"></div></div>';
    state.picked = []; state.locked = false;
    var pick = function (el) { if (state.locked) return; var k = el.dataset.k;
      if (multi) { var i = state.picked.indexOf(k); if (i >= 0) { state.picked.splice(i, 1); el.classList.remove('sel'); }
        else { state.picked.push(k); el.classList.add('sel'); }
        var cf = $('#wConfirm'); if (cf) { cf.disabled = false; cf.removeAttribute('aria-disabled'); } }
      else { state.picked = [k]; $$('#wOpts .opt').forEach(function (x) { x.classList.remove('sel'); }); el.classList.add('sel'); judgeW(); } };
    $$('#wOpts .opt').forEach(function (o) { o.onclick = function () { pick(o); };
      o.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(o); } }; });
    if (multi) $('#wConfirm').onclick = function () { if (state.picked.length) judgeW(); };
    function judgeW() {
      if (state.locked) return; state.locked = true;
      var ok = state.picked.slice().sort().join(',') === normalizeAnswer(q);
      $$('#wOpts .opt').forEach(function (x) { var k = x.dataset.k;
        if (q.answer.indexOf(k) >= 0) x.classList.add('correct');
        else if (state.picked.indexOf(k) >= 0) x.classList.add('wrong');
        x.style.pointerEvents = 'none'; });
      $('#wHint').textContent = ok ? '✓ 答对了，已掌握' : '✗ 正确答案：' + q.answer.join('、');
      $('#wExplain').style.display = ''; $('#wExplain').innerHTML = '<b>解析：</b>' + esc(q.explain);
      var dd = store();
      if (ok) { state.score++; delete dd.wrong[q.id]; save(dd); } else { recordWrong(q); }
      var btn = $('#wNext') || $('#wConfirm');
      if (btn) { btn.textContent = (state.qi + 1 >= list.length) ? '完成' : '下一题';
        btn.disabled = false; btn.removeAttribute('aria-disabled'); btn.onclick = function () { state.qi++; renderWrongQuiz(); }; }
    }
  }

  // ---------- 成绩看板 ----------
  function renderBoard() {
    var box = $('#board'); if (!box) return;
    var d = store(), h = d.history, wrongN = Object.keys(d.wrong).length;
    var quizH = h.filter(function (x) { return x.id !== 'EXAM'; });
    var examH = h.filter(function (x) { return x.id === 'EXAM'; });
    var answered = quizH.length;
    var right = quizH.filter(function (x) { return x.ok; }).length;
    var rate = answered ? Math.round(right / answered * 100) : 0;
    var lastExam = examH.length ? examH[examH.length - 1] : null;
    if (!h.length && !wrongN) {
      box.innerHTML = '<div class="demo-line"><span class="demo-badge">自学模式</span> 练习不计分、不排名，成绩仅保存在本机</div>' +
        '<div class="board-self"><div class="bs-ic">◎</div><b>暂无个人成绩</b>' +
        '<span>完成顺序练习或模拟考试后，这里会显示你本机的真实统计。正式成绩看板将在账号体系上线后开放。</span>' +
        '<button class="btn primary" onclick="QF_GO(0)">去做顺序练习</button></div>';
      return;
    }
    box.innerHTML = '<div class="demo-line"><span class="demo-badge">自学模式</span> 仅本机统计，不计分、不排名</div>' +
      '<div class="stat-grid">' +
      '<div class="stat-card"><div class="n">' + answered + '</div><div class="t">累计作答</div></div>' +
      '<div class="stat-card"><div class="n">' + rate + '%</div><div class="t">正确率</div></div>' +
      '<div class="stat-card"><div class="n">' + wrongN + '</div><div class="t">待复习错题</div></div>' +
      '<div class="stat-card"><div class="n">' + examH.length + '</div><div class="t">模拟考试次数</div></div>' +
      '</div>' + (lastExam ? '<div class="qmeta">最近一次考试：' + esc(lastExam.correct) + '/' + esc(lastExam.total) +
        '（' + esc(lastExam.score) + '%），' + esc(new Date(lastExam.t).toLocaleString('zh-CN')) + '</div>' : '') +
      '<div class="qb-actions" style="margin-top:14px">' +
      '<button class="btn" id="bdWrong">查看错题本</button>' +
      '<button class="btn" id="bdReset">清除本机记录</button></div>';
    $('#bdWrong').onclick = openWrong;
    $('#bdReset').onclick = function () {
      if (!window.confirm('确定清除本机所有练习记录、错题和反馈？')) return;
      localStorage.removeItem(LS_KEY); renderBoard(); };
  }

  // ---------- Tab 切换 ----------
  function switchTab(tab) {
    // M2：离开考试 Tab 暂停计时，切回时恢复，避免后台偷时间
    if (state.tab === 'exam' && tab !== 'exam') pauseExamTimer();
    state.tab = tab;
    var tabs = $$('#examTabs .tab');
    tabs.forEach(function (t) { t.classList.toggle('active', t.dataset.tab === tab); });
    $$('#m-courses .panel').forEach(function (p) { p.classList.remove('show'); });
    var map = { quiz: 'p-quiz', exam: 'p-exam', wrong: 'p-wrong', board: 'p-board' };
    var el = $('#' + map[tab]); if (el) el.classList.add('show');
    if (tab === 'quiz') renderQuiz();
    else if (tab === 'exam') { if (!state.exam) renderExamIntro(); else resumeExamTimer(); }
    else if (tab === 'wrong') { state.wrongMode = false; renderWrong(); }
    else if (tab === 'board') renderBoard();
  }
  /* ═══════════════════════════════════════════════════════════════════
     v2.27.5 · 材料卡关联练习「精简答题视图」
     从材料卡进入练习题时不再跳转题库全库：移动端从底部升起弹窗、桌面端呈现为
     独立的全屏练习页；两端共用同一答题器，内容完全一致，只显示题目本身
     （题干 + 选项 + 判分 + 解析 + 前后题），无筛选栏、无子页切换。
     数据源与进度复用题库引擎的 QB / isMulti / normalizeAnswer / recordWrong /
     recordHistory，与全库练习同源。
     ═══════════════════════════════════════════════════════════════════ */
  var fq = { list: [], i: 0, picked: [], answers: {}, last: null };
  function fqInjectDom() {
    if ($('#qfocus')) return;
    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<div class="qfocus-mask" id="qfocusMask"></div>' +
      '<section class="qfocus" id="qfocus" role="dialog" aria-modal="true" aria-labelledby="qfocusTitle" aria-hidden="true">' +
        '<div class="qfocus-grab" aria-hidden="true"></div>' +
        '<button type="button" class="qfocus-close" id="qfocusClose" aria-label="关闭练习">×</button>' +
        '<div class="qfocus-head"><h3 id="qfocusTitle">相关练习</h3>' +
          '<span class="qfocus-sub" id="qfocusSub"></span></div>' +
        '<div class="qfocus-body" id="qfocusBody"></div>' +
      '</section>';
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
    $('#qfocusMask').addEventListener('click', fqClose);
    $('#qfocusClose').addEventListener('click', fqClose);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && $('#qfocus') && $('#qfocus').classList.contains('qfocus-on')) fqClose();
    });
  }
  function fqOpen(ids, fromMat) {
    fqInjectDom();
    var idset = {}; (ids || []).forEach(function (id) { idset[id] = 1; });
    var list = QB.filter(function (q) { return idset[q.id]; });
    list.sort(function (a, b) { return ids.indexOf(a.id) - ids.indexOf(b.id); });
    if (!list.length) return false;
    fq.list = list; fq.i = 0; fq.picked = []; fq.answers = {}; fq.last = document.activeElement;
    $('#qfocusTitle').textContent = '相关练习 · ' + list.length + ' 题';
    $('#qfocusSub').textContent = fromMat ? ('来自材料卡：' + fromMat) : '';
    fqRender();
    var el = $('#qfocus'), mask = $('#qfocusMask');
    el.setAttribute('aria-hidden', 'false');
    mask.classList.add('qfocus-on'); el.classList.add('qfocus-on');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { mask.classList.add('qfocus-in'); el.classList.add('qfocus-in'); });
    setTimeout(function () { try { $('#qfocusClose').focus({ preventScroll: true }); } catch (e) {} }, 60);
    return true;
  }
  function fqClose() {
    var el = $('#qfocus'), mask = $('#qfocusMask');
    if (!el || !el.classList.contains('qfocus-on')) return;
    mask.classList.remove('qfocus-in'); el.classList.remove('qfocus-in');
    el.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(function () { mask.classList.remove('qfocus-on'); el.classList.remove('qfocus-on'); }, 280);
    if (fq.last && fq.last.focus) try { fq.last.focus({ preventScroll: true }); } catch (e) {}
    fq.last = null;
  }
  window.QF_CLOSE = fqClose;
  function fqJudge(q) {
    if (fq.answers[q.id]) return;
    var picked = fq.picked.slice().sort().join(','), correct = normalizeAnswer(q), ok = picked === correct;
    fq.answers[q.id] = { picked: fq.picked.slice(), correct: ok };
    if (!ok) recordWrong(q);
    recordHistory(q, ok);
    fqRender();
  }
  function fqRender() {
    var box = $('#qfocusBody'); if (!box) return;
    var list = fq.list, i = fq.i;
    if (i >= list.length) {
      var right = 0; Object.keys(fq.answers).forEach(function (k) { if (fq.answers[k].correct) right++; });
      var pct = Math.round(right / list.length * 100);
      box.innerHTML = '<div class="fq-done"><div class="fq-done-ic">✓</div><h4>本组练习完成</h4>' +
        '<div class="fq-score">' + right + ' / ' + list.length + '</div>' +
        '<p>正确率 ' + pct + '% · ' + (pct === 100 ? '全部正确，掌握扎实' : pct >= 60 ? '及格，继续巩固薄弱点' : '建议回到材料卡再看看') + '</p>' +
        '<div class="fq-done-acts"><button class="btn primary" id="fqAgain">再练一遍</button>' +
        '<button class="btn" id="fqDoneClose">关闭返回</button></div></div>';
      $('#fqAgain', box).onclick = function () { fq.i = 0; fq.picked = []; fq.answers = {}; fqRender(); };
      $('#fqDoneClose', box).onclick = fqClose;
      box.scrollTop = 0; return;
    }
    var q = list[i], multi = isMulti(q);
    var keys = ['A', 'B', 'C', 'D'].filter(function (k) { return (q.options[k] || '').trim(); });
    var ans = fq.answers[q.id], picked = ans ? ans.picked : fq.picked;
    var meta = [q.boardName, q.courseId, q.topic].filter(Boolean).join(' · ');
    var opts = keys.map(function (k) {
      var cls = 'fq-opt';
      if (ans) { if (q.answer.indexOf(k) >= 0) cls += ' right'; else if (picked.indexOf(k) >= 0) cls += ' wrong'; }
      else if (multi && picked.indexOf(k) >= 0) cls += ' sel';
      return '<div class="' + cls + '" role="' + (multi ? 'checkbox' : 'radio') + '" tabindex="' + (ans ? -1 : 0) +
        '" aria-checked="' + (picked.indexOf(k) >= 0 ? 'true' : 'false') + '" data-k="' + k + '">' +
        '<span class="mk">' + k + '</span><span>' + esc(q.options[k]) + '</span></div>';
    }).join('');
    var ctrl = '';
    if (ans) {
      ctrl = '<div class="fq-fb ' + (ans.correct ? 'ok' : 'bad') + '">' +
        (ans.correct ? '✓ 答对了' : '✗ 再想想，已记入待复习') + '</div>' +
        '<div class="fq-explain"><b>解析：</b>' + esc(q.explain) + '</div>';
    } else if (multi) {
      ctrl = '<div class="fq-foot"><span class="fq-hint">可多选，选完点确认</span>' +
        '<button class="btn primary" id="fqConfirm" disabled aria-disabled="true">确认</button></div>';
    } else {
      ctrl = '<div class="fq-foot"><span class="fq-hint">点一个选项即判分</span></div>';
    }
    box.innerHTML =
      '<div class="fq-nav"><span>第 <b>' + (i + 1) + '</b> / ' + list.length + ' 题</span>' +
        '<span class="fq-type">' + esc(q.type) + '</span></div>' +
      '<div class="fq-meta">' + esc(meta) + '</div>' +
      '<div class="fq-stem">' + esc(q.stem) + '</div>' +
      '<div class="fq-opts" id="fqOpts">' + opts + '</div>' + ctrl +
      '<div class="fq-actions"><button class="btn" id="fqPrev"' + (i <= 0 ? ' disabled' : '') + '>上一题</button>' +
        (ans ? '<button class="btn primary" id="fqNext">' + (i >= list.length - 1 ? '查看结果' : '下一题') + '</button>' : '') +
      '</div>';
    fq.picked = ans ? ans.picked.slice() : [];
    if (!ans) {
      $$('#fqOpts .fq-opt', box).forEach(function (o) {
        var choose = function () {
          var k = o.getAttribute('data-k');
          if (multi) {
            var idx = fq.picked.indexOf(k);
            if (idx >= 0) fq.picked.splice(idx, 1); else fq.picked.push(k);
            o.classList.toggle('sel', fq.picked.indexOf(k) >= 0);
            o.setAttribute('aria-checked', fq.picked.indexOf(k) >= 0 ? 'true' : 'false');
            var cf = $('#fqConfirm', box); if (cf) { cf.disabled = false; cf.removeAttribute('aria-disabled'); }
          } else { fq.picked = [k]; fqJudge(q); }
        };
        o.addEventListener('click', choose);
        o.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } });
      });
      var cf = $('#fqConfirm', box);
      if (cf) cf.onclick = function () { if (fq.picked.length) fqJudge(q); };
    }
    var pv = $('#fqPrev', box); if (pv) pv.onclick = function () { if (fq.i > 0) { fq.i--; fq.picked = []; fqRender(); } };
    var nx = $('#fqNext', box); if (nx) nx.onclick = function () { fq.i++; fq.picked = []; fqRender(); };
    box.scrollTop = 0;
  }

  function renderExamIntro() {
    var box = $('#p-exam');
    box.innerHTML = '<div class="quiz"><div class="qtext">模拟考试</div>' +
      '<div class="qmeta">从 ' + QB.length + ' 道题库按题型配比随机组卷 20 题，限时 30 分钟，交卷后逐题解析。成绩仅保存在本机，不计入正式考核。</div>' +
      '<div class="qb-actions" style="margin-top:16px"><button class="btn primary" id="examStart">开始考试</button></div></div>';
    $('#examStart').onclick = startExam;
  }

  // ---------- 初始化 ----------
  function init() {
    migrateLegacy();   // v2.27.2：先迁移旧 qb_v1_<数字> 数据，再进入面板渲染
    // 【M4 加载顺序契约】本引擎必须在 app.js 之后加载：app.js 的旧 QUIZ 是兜底，
    // 这里通过「克隆替换 examTabs + 覆写 MAT_GO_QUIZ / QF_GO」接管四个面板。顺序不可调换。
    // 关键：app.js 用 addEventListener 绑定过旧 Tab 逻辑（会弹"即将上线"并切回占位）。
    // onclick 无法覆盖 addEventListener，故用「克隆节点整体替换」彻底清除旧监听器。
    var tabsBox = $('#examTabs');
    if (tabsBox) {
      var clone = tabsBox.cloneNode(true);
      tabsBox.parentNode.replaceChild(clone, tabsBox);
    }
    $$('#examTabs .tab').forEach(function (t) {
      t.classList.remove('soon'); t.removeAttribute('title');
      t.onclick = function () { switchTab(t.dataset.tab); };
    });
    // 覆写材料库跳题接口：支持题目 ID 数组（材料卡精准关联题），兼容旧单题索引
    window.MAT_GO_QUIZ = function (i, fromMat) {
      // v2.27.5：材料卡关联题（ID 数组）→ 精简答题视图（移动端弹窗 / 桌面独立页），
      // 不再跳转题库全库。记住来源材料卡，关闭后仍可原路重开。
      if (Array.isArray(i) && i.length) {
        if (window.MAT_RETURN) window.MAT_RETURN = {
          name: fromMat || '',
          face: (function () { var e = document.getElementById('expcard'); return e && e.classList && e.classList.contains('flipped') ? 'desc' : 'fig'; })()
        };
        if (fqOpen(i, fromMat)) return;   // 打开成功即止，不进全库
      }
      // 兼容旧调用：单题索引 / 单题 ID（保留跳全库行为）
      if (window.MAT_RETURN) window.MAT_RETURN = {
        name: fromMat || '',
        face: (function () { var e = document.getElementById('expcard'); return e && e.classList && e.classList.contains('flipped') ? 'desc' : 'fig'; })()
      };
      if (window.go) window.go('courses');
      if (window.CG_mode) window.CG_mode('practice');
      if (Array.isArray(i) && i.length) {
        // 按传入 ID 数组筛出这些题，保持题目原本顺序（课程顺序）
        var idset = {}; i.forEach(function (id) { idset[id] = 1; });
        var list = QB.filter(function (q) { return idset[q.id]; });
        // 按传入顺序排列（MAT_LINKS 已按课程顺序+L1优先排好）
        list.sort(function (a, b) {
          var pa = i.indexOf(a.id), pb = i.indexOf(b.id);
          return (pa < 0 ? 999 : pa) - (pb < 0 ? 999 : pb);
        });
        state.filtered = list;
        state.qi = 0; state.score = 0; state.picked = []; state.locked = false;
      } else {
        // 旧接口：单题索引 / 单题 ID
        var target = null;
        if (typeof i === 'string') target = QB.find(function (q) { return q.id === i; });
        if (!target && typeof i === 'number') target = QB[i % QB.length];
        state.filtered = QB.slice();
        if (target) { state.qi = Math.max(0, state.filtered.indexOf(target)); }
      }
      switchTab('quiz');
    };
    window.QF_GO = function (i) { window.MAT_GO_QUIZ(i); };
    switchTab('quiz');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
