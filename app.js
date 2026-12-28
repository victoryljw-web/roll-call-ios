const STORAGE_KEY = 'roll_call_students_mobile_v1';

const STATUS_OPTIONS = [
  { key: 'present', label: '已到', color: '#16a34a', bg: '#f0fdf4', text: '#15803d' },
  { key: 'personal_leave', label: '事假', color: '#f59e0b', bg: '#fffbeb', text: '#b45309' },
  { key: 'sick_leave', label: '病假', color: '#0284c7', bg: '#f0f9ff', text: '#0369a1' },
  { key: 'absent', label: '未到', color: '#dc2626', bg: '#fef2f2', text: '#b91c1c' },
  { key: 'truant', label: '旷课', color: '#7c3aed', bg: '#f5f3ff', text: '#6d28d9' }
];

function parseNames(raw) {
  return String(raw || '')
    .split(/[\n,，、;\t\s]+/)
    .map(s => s.trim())
    .filter(Boolean);
}

function loadStudents() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStudents(list) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Graceful fallback under opaque origins
  }
}

function getStats(students) {
  const by = key => students.filter(s => s.status === key);
  return {
    total: students.length,
    marked: students.filter(s => s.status !== null).length,
    present: by('present'),
    personalLeave: by('personal_leave'),
    sickLeave: by('sick_leave'),
    absent: by('absent'),
    truant: by('truant')
  };
}

function formatSummaryText(students) {
  const st = getStats(students);
  const joinNames = arr => (arr.length ? arr.map(s => s.name).join('、') : '无');
  return (
    `点名统计：总人数 ${st.total}，已到 ${st.present.length}，事假 ${st.personalLeave.length}，病假 ${st.sickLeave.length}，未到 ${st.absent.length}，旷课 ${st.truant.length}` +
    `\n事假：${joinNames(st.personalLeave)}` +
    `\n病假：${joinNames(st.sickLeave)}` +
    `\n未到：${joinNames(st.absent)}` +
    `\n旷课：${joinNames(st.truant)}`
  );
}

const state = {
  students: loadStudents(),
  showImport: false,
  showSummary: false
};
state.showImport = state.students.length === 0;

const $ = id => document.getElementById(id);
let toastTimer = null;

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

async function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fallback below */ }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  const ok = document.execCommand('copy');
  document.body.removeChild(ta);
  return ok;
}

function renderList() {
  const box = $('studentList');
  if (!state.students.length) {
    box.innerHTML = '<div class="empty-hint">请先在上方输入或导入学生名单</div>';
    return;
  }
  box.innerHTML = state.students.map((stu, idx) => {
    const btns = STATUS_OPTIONS.map(opt => {
      const active = stu.status === opt.key ? ' active' : '';
      return `<button type="button" class="status-btn${active}" data-id="${escapeHtml(stu.id)}" data-status="${opt.key}">${opt.label}</button>`;
    }).join('');
    return `<div class="student-row"><div class="student-head"><span class="student-name"><span class="student-idx">${idx + 1}.</span>${escapeHtml(stu.name)}</span></div><div class="status-group">${btns}</div></div>`;
  }).join('');
}

function renderSummary() {
  const st = getStats(state.students);
  const cards = [
    { label: '总人数', num: st.total, bg: '#eff6ff', text: '#1d4ed8' },
    { label: '已到', num: st.present.length, bg: '#f0fdf4', text: '#15803d' },
    { label: '事假', num: st.personalLeave.length, bg: '#fffbeb', text: '#b45309' },
    { label: '病假', num: st.sickLeave.length, bg: '#f0f9ff', text: '#0369a1' },
    { label: '未到', num: st.absent.length, bg: '#fef2f2', text: '#b91c1c' },
    { label: '旷课', num: st.truant.length, bg: '#f5f3ff', text: '#6d28d9' }
  ];
  $('statsGrid').innerHTML = cards.map(c =>
    `<div class="stat-box" style="background:${c.bg};color:${c.text}"><div class="stat-num">${c.num}</div><div class="stat-label">${c.label}</div></div>`
  ).join('');
  const join = arr => (arr.length ? escapeHtml(arr.map(x => x.name).join('、')) : '无');
  $('summaryDetails').innerHTML =
    `<div class="detail-row"><span class="detail-key">事假：</span>${join(st.personalLeave)}</div>` +
    `<div class="detail-row"><span class="detail-key">病假：</span>${join(st.sickLeave)}</div>` +
    `<div class="detail-row"><span class="detail-key">未到：</span>${join(st.absent)}</div>` +
    `<div class="detail-row"><span class="detail-key">旷课：</span>${join(st.truant)}</div>`;
}

function renderAll() {
  $('importCard').style.display = state.showImport ? 'block' : 'none';
  $('toggleImportBtn').textContent = state.showImport ? '收起导入' : '导入名单';
  const st = getStats(state.students);
  $('progressText').textContent = `已点 ${st.marked} / ${st.total} 人`;
  $('footerBar').style.display = state.students.length ? 'flex' : 'none';
  renderList();
  $('summaryModal').classList.toggle('hidden', !state.showSummary);
  if (state.showSummary) renderSummary();
}

$('toggleImportBtn').addEventListener('click', () => { state.showImport = !state.showImport; renderAll(); });
$('pickFileBtn').addEventListener('click', () => $('fileInput').click());
$('fileInput').addEventListener('change', async e => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    const buf = await file.arrayBuffer();
    let txt = new TextDecoder('utf-8', { fatal: false }).decode(buf);
    if (txt.includes('\ufffd')) {
      try { txt = new TextDecoder('gb18030').decode(buf); } catch {}
    }
    $('namesInput').value = txt;
  } catch {
    alert('读取失败：无法读取所选文件，请尝试直接粘贴名单。');
  }
  e.target.value = '';
});
$('startBtn').addEventListener('click', () => {
  const names = parseNames($('namesInput').value);
  if (!names.length) return alert('提示：请先输入或导入至少一个学生姓名');
  state.students = names.map((name, i) => ({ id: `${Date.now()}_${i}`, name, status: null }));
  saveStudents(state.students);
  state.showImport = false;
  renderAll();
});
$('studentList').addEventListener('click', e => {
  const btn = e.target.closest('.status-btn');
  if (!btn) return;
  const id = btn.dataset.id, next = btn.dataset.status;
  state.students = state.students.map(s => s.id === id ? { ...s, status: s.status === next ? null : next } : s);
  saveStudents(state.students);
  renderAll();
});
$('resetBtn').addEventListener('click', () => {
  if (!confirm('清空本次点名状态（保留学生名单）？')) return;
  state.students = state.students.map(s => ({ ...s, status: null }));
  saveStudents(state.students);
  renderAll();
});
$('summaryBtn').addEventListener('click', () => { state.showSummary = true; renderAll(); });
$('backBtn').addEventListener('click', () => { state.showSummary = false; renderAll(); });
$('summaryModal').addEventListener('click', e => { if (e.target === $('summaryModal')) { state.showSummary = false; renderAll(); } });
$('copyBtn').addEventListener('click', async () => {
  const ok = await copyText(formatSummaryText(state.students));
  showToast(ok ? '已复制：点名统计结果已复制到剪贴板，可直接粘贴到班级群！' : '复制失败，请手动长按复制');
});

renderAll();
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
