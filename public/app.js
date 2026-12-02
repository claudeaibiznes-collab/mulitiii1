const $ = s => document.querySelector(s);
const app = $('#app');
const S = { token: localStorage.getItem('token'), user: null };
let T = null, M = null; // T: joriy test, M: full mock holati
const SEC = {
  listening: ['Listening', 'Audio tinglang va savollarga javob bering'],
  reading: ['Reading', 'Matnlarni o\'qing, test savollariga javob bering'],
  writing: ['Writing', 'Xat va esse yozing — AI tekshiradi'],
  speaking: ['Speaking', 'Mikrofonga gapiring — AI baholaydi']
};
const ICON = { listening: '🎧', reading: '📖', writing: '✍️', speaking: '🎙️' };
const ORDER = ['listening', 'reading', 'writing', 'speaking'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const levelOf = s => s >= 65 ? 'C1' : s >= 51 ? 'B2' : s >= 38 ? 'B1' : 'B1 dan past';

async function api(path, o = {}) {
  const r = await fetch('/api' + path, {
    method: o.method || (o.body ? 'POST' : 'GET'),
    headers: { 'Content-Type': 'application/json', ...(S.token ? { Authorization: 'Bearer ' + S.token } : {}) },
    body: o.body ? JSON.stringify(o.body) : undefined
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && S.token) { logout(); }
  if (!r.ok) throw new Error(j.error || 'Xatolik yuz berdi');
  return j;
}
const setErr = (m, el = '#err') => { const e = $(el); if (e) e.innerHTML = m ? `<div class="err">${esc(m)}</div>` : ''; };

function header() {
  const h = $('#top');
  h.innerHTML = `<span class="logo" onclick="home()">Multilevel Trainer</span>` + (S.user ? `<nav>
    <button onclick="home()">Bosh sahifa</button><button onclick="history_()">Natijalarim</button>
    ${S.user.role === 'admin' ? '<button onclick="adminView()">Admin panel</button>' : ''}
    <button onclick="logout()">Chiqish (${esc(S.user.name)})</button></nav>` : '');
  footer();
}

// ---------- Fikr-mulohaza (har sahifaning eng pastida) ----------
let fbRating = 0;
function footer() {
  const f = $('#foot');
  if (!f) return;
  if (!S.user) { f.innerHTML = ''; return; }
  fbRating = 0;
  f.innerHTML = `<div class="fbox"><h3>Fikr-mulohaza qoldiring</h3>
    <p class="muted">Sayt sizga qanday ko'rindi? Taklif yoki xatolik haqida yozing — barchasini o'qib chiqamiz.</p>
    <div id="fberr"></div>
    <div class="stars" role="radiogroup" aria-label="Baho">${[1, 2, 3, 4, 5].map(n => `<button type="button" role="radio" aria-checked="false" aria-label="${n} yulduz" onclick="setStars(${n})">★</button>`).join('')}</div>
    <label for="fbmsg">Fikringiz</label>
    <textarea id="fbmsg" maxlength="1000" style="min-height:100px" placeholder="Fikr, taklif yoki xatolik haqida yozing…"></textarea>
    <div class="row" style="margin-top:12px"><button class="btn" id="fbsend" onclick="sendFeedback()">Yuborish</button></div></div>`;
}
function setStars(n) {
  fbRating = n;
  document.querySelectorAll('.stars button').forEach((b, i) => { b.classList.toggle('on', i < n); b.setAttribute('aria-checked', i === n - 1); });
}
async function sendFeedback() {
  const btn = $('#fbsend'), err = $('#fberr');
  err.innerHTML = '';
  if (!fbRating) { err.innerHTML = '<div class="err">Avval yulduz bilan baho bering</div>'; return; }
  btn.disabled = true;
  try {
    await api('/feedback', { body: { rating: fbRating, message: $('#fbmsg').value } });
    $('.fbox').innerHTML = '<h3>Rahmat! 🙌</h3><p class="muted">Fikringiz qabul qilindi.</p><button class="btn alt" onclick="footer()">Yana yozish</button>';
  } catch (e) { err.innerHTML = `<div class="err">${esc(e.message)}</div>`; btn.disabled = false; }
}
function logout() { localStorage.removeItem('token'); S.token = null; S.user = null; M = null; auth('login'); }

// ---------- Auth ----------
function auth(mode = 'login') {
  header();
  const reg = mode === 'register';
  app.innerHTML = `<div class="auth"><div><span class="pill">✦ CEFR · MULTILEVEL · AI</span><p class="big">75<small>CEFR Multilevel imtihoniga tayyorlaning: AI ekzaminator, real mock testlar va aniq ball.</small></p><div class="chips"><span>Listening</span><span>Reading</span><span>Writing</span><span>Speaking</span></div></div>
  <form class="card" onsubmit="return doAuth(event,'${mode}')">
    <h2>${reg ? 'Ro\'yxatdan o\'tish' : 'Kirish'}</h2><div id="err"></div>
    ${reg ? '<label for="n">Ism</label><input id="n" required>' : ''}
    <label for="e">Email</label><input id="e" type="email" required>
    <label for="p">Parol</label><input id="p" type="password" minlength="6" required>
    <div class="row" style="margin-top:18px"><button class="btn">${reg ? 'Hisob yaratish' : 'Kirish'}</button>
    <button type="button" class="btn alt" onclick="auth('${reg ? 'login' : 'register'}')">${reg ? 'Hisobim bor' : 'Yangi hisob'}</button></div>
  </form></div>`;
}
async function doAuth(ev, mode) {
  ev.preventDefault();
  try {
    const body = { email: $('#e').value, password: $('#p').value };
    if (mode === 'register') body.name = $('#n').value;
    const r = await api('/' + mode, { body });
    S.token = r.token; S.user = r.user; localStorage.setItem('token', r.token);
    home();
  } catch (e) { setErr(e.message); }
  return false;
}

// ---------- Home ----------
async function home() {
  header(); M = null; stopMedia();
  app.innerHTML = `<h1>Salom, <em>${esc(S.user.name)}</em> 👋</h1><p class="muted">Bo'limni tanlang yoki to'liq mock testni boshlang. Har bo'lim 75 balldan baholanadi.</p>
  <div class="card mock"><div><h3 style="margin:0 0 4px">🚀 To'liq Mock test</h3><span class="muted" style="color:#b9c5dc">Listening → Reading → Writing → Speaking, umumiy ball va daraja bilan</span></div>
  <button class="btn" onclick="startMock()">Mockni boshlash</button></div>
  <div class="grid g4">${ORDER.map(k => `<button class="sec ${k}" onclick="list('${k}')"><i class="ic">${ICON[k]}</i><b>${SEC[k][0]}</b><span>${SEC[k][1]}</span></button>`).join('')}</div>
  <h2 style="margin-top:34px">So'nggi natijalar</h2><div id="recent" class="card muted">Yuklanmoqda…</div>`;
  const h = await api('/history');
  $('#recent').innerHTML = h.length ? histTable(h.slice(0, 5)) : 'Hali test topshirmagansiz. Yuqoridan bo\'limni tanlang.';
}
const histTable = h => `<div class="tablewrap"><table><tr><th>Bo'lim</th><th>Test</th><th>Ball</th><th>Daraja</th><th>Sana</th></tr>${h.map(r =>
  `<tr style="cursor:pointer" onclick="openResult(${r.id})"><td><span class="tag ${r.section}">${SEC[r.section][0]}</span></td><td>${esc(r.title || '—')}</td><td><b>${r.score}</b>/75</td><td>${esc(r.level)}</td><td>${esc(r.created_at.slice(0, 16))}</td></tr>`).join('')}</table></div>`;
async function history_() { header(); const h = await api('/history'); app.innerHTML = `<h1>Natijalarim</h1><div class="card">${h.length ? histTable(h) : 'Hali natija yo\'q.'}</div>`; }

async function list(section) {
  const ts = await api('/tests?section=' + section);
  app.innerHTML = `<button class="btn alt" onclick="home()">Orqaga</button><h1 style="margin-top:18px">${SEC[section][0]} testlari</h1>
  <div class="grid g2">${ts.map(t => `<div class="card"><h3>${esc(t.title)}</h3><button class="btn" onclick="openTest(${t.id})">Boshlash</button></div>`).join('') || '<div class="card">Bu bo\'limda hali test yo\'q.</div>'}</div>`;
}

// ---------- Mock ----------
async function startMock() {
  const queue = [];
  for (const s of ORDER) { const ts = await api('/tests?section=' + s); if (ts.length) queue.push(ts[Math.floor(Math.random() * ts.length)].id); }
  if (!queue.length) return alert('Testlar yo\'q');
  M = { id: 'm' + Date.now(), queue, i: 0, results: [] };
  openTest(queue[0]);
}

// ---------- Test runner ----------
function stopMedia() { try { speechSynthesis.cancel(); } catch {} if (rec) { rec.onend = null; try { rec.stop(); } catch {} rec = null; } clearInterval(tm); clearInterval(ck); }
async function openTest(id) {
  stopMedia(); plays = {};
  T = await api('/tests/' + id);
  const c = T.content, sec = T.section;
  let body = '';
  if (sec === 'reading' || sec === 'listening') {
    body = c.parts.map((p, pi) => `<div class="card" style="margin-bottom:14px"><h3>${esc(p.title || 'Part ' + (pi + 1))}</h3>
      ${p.text ? `<div class="passage">${esc(p.text)}</div>` : ''}
      ${p.script || p.audioUrl ? `<div class="row"><button class="btn" onclick="playPart(${pi})">▶ Tinglash</button><span class="muted" id="pc${pi}">Ko'pi bilan 2 marta</span></div>` : ''}
      ${p.questions.map((q, qi) => `<div class="q"><p>${qi + 1}. ${esc(q.q)}</p>${q.options.map((o, oi) =>
        `<label class="opt"><input type="radio" name="a_${pi}_${qi}" value="${oi}"> ${esc(o)}</label>`).join('')}</div>`).join('')}</div>`).join('');
  } else if (sec === 'writing') {
    body = c.tasks.map((t, i) => `<div class="card" style="margin-bottom:14px"><h3>Task ${i + 1}</h3><p>${esc(t.prompt)}</p>
      <textarea id="w${i}" oninput="wc(${i},${t.minWords || 0})" placeholder="Javobingizni inglizcha yozing…"></textarea><p class="muted" id="wc${i}">0 so'z</p></div>`).join('');
  } else {
    body = `<p class="muted">Chrome brauzeri tavsiya etiladi. Mikrofonga ruxsat bering. Ovoz matnga aylantirilib AI ga yuboriladi; matnni tahrirlash ham mumkin.</p>` +
      c.parts.map((p, i) => `<div class="card" style="margin-bottom:14px"><h3>Part ${i + 1}</h3><p>${esc(p.prompt)}</p>
      <div class="row"><button class="btn red" id="rb${i}" onclick="toggleRec(${i})">Yozishni boshlash</button><span class="rec" id="dot${i}"></span><span class="muted" id="tm${i}">${p.seconds || 60} soniya</span></div>
      <textarea id="sp${i}" style="margin-top:12px;min-height:130px" placeholder="Gapirgan matningiz shu yerda paydo bo'ladi…"></textarea></div>`).join('');
  }
  app.innerHTML = `<div class="row sp"><h1 style="margin:0">${esc(T.title)}</h1><span class="row"><span class="clock" id="clock">00:00</span>${M ? `<span class="tag ${sec}">Mock: ${M.i + 1}/${M.queue.length}</span>` : `<button class="btn alt" onclick="home()">Chiqish</button>`}</span></div>${M ? `<div class="prog"><i style="width:${M.i / M.queue.length * 100}%"></i></div>` : ''}
  <div id="err"></div>${body}<button class="btn" id="sub" onclick="submitTest()">Yakunlash va tekshirish</button>`;
  window.scrollTo(0, 0); startClock();
}
let ck;
function startClock() { clearInterval(ck); const t0 = Date.now(); ck = setInterval(() => { const el = $('#clock'); if (!el) return clearInterval(ck); const s = ((Date.now() - t0) / 1000) | 0; el.textContent = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }, 1000); }
let plays = {};
function playPart(i) {
  const p = T.content.parts[i]; plays[i] = (plays[i] || 0) + 1;
  if (plays[i] > 2) { $('#pc' + i).textContent = 'Limit tugadi'; return; }
  speechSynthesis.cancel();
  if (p.audioUrl) new Audio(p.audioUrl).play();
  else { const u = new SpeechSynthesisUtterance(p.script); u.lang = 'en-GB'; u.rate = .92; speechSynthesis.speak(u); }
  $('#pc' + i).textContent = `Qolgan urinish: ${2 - plays[i]}`;
}
function wc(i, min) { const n = ($('#w' + i).value.trim().match(/\S+/g) || []).length; $('#wc' + i).textContent = `${n} so'z` + (min ? ` (kamida ${min})` : ''); }

let rec = null, recIdx = -1, tm;
function toggleRec(i) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return alert('Brauzer ovoz tanishni qo\'llamaydi. Chrome ishlating yoki javobni qo\'lda yozing.');
  if (rec && recIdx === i) { rec.stop(); return; }
  if (rec) rec.stop();
  const r = new SR(); rec = r; recIdx = i;
  r.lang = 'en-US'; r.continuous = true; r.interimResults = true;
  const ta = $('#sp' + i), base = ta.value ? ta.value + ' ' : ''; let fin = '';
  r.onresult = e => { let it = ''; for (let k = e.resultIndex; k < e.results.length; k++) { const t = e.results[k][0].transcript; e.results[k].isFinal ? fin += t + ' ' : it += t; } ta.value = base + fin + it; };
  let left = T.content.parts[i].seconds || 60;
  clearInterval(tm); tm = setInterval(() => { left--; const el = $('#tm' + i); if (el) el.textContent = left + ' soniya'; if (left <= 0) r.stop(); }, 1000);
  r.onend = () => { clearInterval(tm); if (rec === r) { rec = null; recIdx = -1; } const d = $('#dot' + i), b = $('#rb' + i); if (d) d.classList.remove('live'); if (b) b.textContent = 'Yozishni boshlash'; };
  r.onerror = e => { if (e.error === 'not-allowed') alert('Mikrofonga ruxsat bering'); };
  r.start(); $('#dot' + i).classList.add('live'); $('#rb' + i).textContent = 'To\'xtatish';
}

async function submitTest() {
  stopMedia(); const btn = $('#sub'); btn.disabled = true; setErr('');
  try {
    const c = T.content; let res;
    if (T.section === 'reading' || T.section === 'listening') {
      const answers = {}; document.querySelectorAll('input[type=radio]:checked').forEach(r => { answers[r.name.slice(2)] = +r.value; });
      res = await api('/submit', { body: { testId: T.id, answers, mockId: M?.id } });
    } else if (T.section === 'writing') {
      btn.textContent = 'AI tekshirmoqda…';
      res = await api('/ai/writing', { body: { testId: T.id, tasks: c.tasks.map((_, i) => $('#w' + i).value), mockId: M?.id } });
    } else {
      btn.textContent = 'AI tekshirmoqda…';
      res = await api('/ai/speaking', { body: { testId: T.id, answers: c.parts.map((_, i) => $('#sp' + i).value), mockId: M?.id } });
    }
    if (M) M.results.push({ section: T.section, score: res.score });
    showResult(res, T);
  } catch (e) { setErr(e.message); btn.disabled = false; btn.textContent = 'Yakunlash va tekshirish'; }
}

// ---------- Natija ----------
function aiBlock(ai) {
  return `<div class="crit">${(ai.criteria || []).map(c => `<div><div class="row sp"><b>${esc(c.name)}</b><span>${esc(c.score)}/10</span></div><div class="bar"><i style="width:${Math.min(100, c.score * 10)}%"></i></div><div class="muted">${esc(c.comment)}</div></div>`).join('')}</div>
  <h3>Kuchli tomonlar</h3><ul class="fb">${(ai.strengths || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul>
  <h3>Yaxshilash kerak</h3><ul class="fb">${(ai.improvements || []).map(s => `<li>${esc(s)}</li>`).join('')}</ul>
  <h3>Xulosa</h3><p>${esc(ai.summary)}</p>`;
}
function reviewBlock(test, d) {
  let n = 0;
  return test.content.parts.map((p, pi) => `<div class="card" style="margin-top:14px"><h3>${esc(p.title || 'Part ' + (pi + 1))}</h3>${p.questions.map((q, qi) => {
    const mine = d.answers?.[`${pi}_${qi}`], right = d.key[n++];
    return `<div class="q"><p>${esc(q.q)}</p>${q.options.map((o, oi) => `<div class="opt ${oi === right ? 'ok' : (oi === mine ? 'bad' : '')}">${esc(o)}${oi === right ? ' ✓' : (oi === mine ? ' ✗ (sizning javobingiz)' : '')}</div>`).join('')}</div>`;
  }).join('')}</div>`).join('');
}
function showResult(res, test) {
  const d = res.detail, isAI = !!d.ai;
  let next = '';
  if (M) {
    if (M.i < M.queue.length - 1) next = `<button class="btn" onclick="nextMock()">Keyingi bo'lim</button>`;
    else {
      const avg = Math.round(M.results.reduce((a, r) => a + r.score, 0) / M.results.length);
      next = `<div class="card" style="margin:16px 0"><h2>Mock natijasi</h2><p class="score"><i data-n="${avg}">0</i><span class="muted" style="font-size:1rem">/75</span></p><p><b>Umumiy daraja: ${levelOf(avg)}</b></p>
      ${M.results.map(r => `<div class="row sp"><span class="tag ${r.section}">${SEC[r.section][0]}</span><b>${r.score}/75</b></div>`).join('')}</div><button class="btn" onclick="home()">Bosh sahifa</button>`;
    }
  } else next = `<div class="row"><button class="btn" onclick="home()">Bosh sahifa</button><button class="btn alt" onclick="list('${test.section}')">Boshqa test</button></div>`;
  app.innerHTML = `<span class="tag ${test.section}">${SEC[test.section][0]}</span><h1 style="margin-top:8px">${esc(test.title)}</h1>
  <div class="card"><div class="ring"><svg viewBox="0 0 120 120"><defs><linearGradient id="rg"><stop offset="0" stop-color="#4f8cff"/><stop offset="1" stop-color="#ff5d9e"/></linearGradient></defs><circle class="bg" cx="60" cy="60" r="52"/><circle class="fg" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="0 100" data-p="${res.score / 75 * 100}"/></svg><b><i data-n="${res.score}">0</i></b><small>/ 75</small></div><p><span class="lvl">Daraja: ${esc(res.level)}</span>${isAI ? '' : ` &nbsp;·&nbsp; To'g'ri javoblar: ${d.correct}/${d.total}`}</p>${isAI ? aiBlock(d.ai) : ''}</div>
  ${!isAI ? reviewBlock(test, d) : ''}<div style="margin-top:18px">${next}</div>`;
  window.scrollTo(0, 0); afterResult(res.score, !M || M.i >= M.queue.length - 1);
}
function nextMock() { M.i++; openTest(M.queue[M.i]); }
async function openResult(id) {
  const r = await api('/results/' + id); const t = await api('/tests/' + r.test_id).catch(() => null);
  if (!t) return alert('Test o\'chirilgan');
  M = null; showResult({ score: r.score, level: r.level, detail: r.detail }, t);
}

// ---------- Admin ----------
const TEMPLATES = {
  reading: { parts: [{ title: 'Part 1', text: 'Matn…', questions: [{ q: 'Savol?', options: ['A', 'B', 'C', 'D'], answer: 0 }] }] },
  listening: { parts: [{ title: 'Part 1', script: 'Tinglash matni (brauzer ovozi o\'qiydi)…', audioUrl: '', questions: [{ q: 'Savol?', options: ['A', 'B', 'C', 'D'], answer: 0 }] }] },
  writing: { tasks: [{ prompt: 'Task matni…', minWords: 120 }] },
  speaking: { parts: [{ prompt: 'Savol…', seconds: 60 }] }
};
async function adminView(tab = 'stats') {
  header();
  const tabs = [['stats', 'Statistika'], ['users', 'Foydalanuvchilar'], ['results', 'Natijalar'], ['tests', 'Testlar'], ['feedback', 'Fikr-mulohazalar']];
  app.innerHTML = `<h1>Admin panel</h1><div class="tabs">${tabs.map(([k, l]) => `<button class="${k === tab ? 'on' : ''}" onclick="adminView('${k}')">${l}</button>`).join('')}</div><div id="adm"></div>`;
  const box = $('#adm');
  if (tab === 'stats') {
    const s = await api('/admin/stats');
    const chart = (rows, label) => { const mx = Math.max(1, ...rows.map(r => r.c)); return `<div class="chart">${rows.map(r => `<div style="height:${r.c / mx * 100}%" title="${r.d}: ${r.c}"><span>${r.c}</span></div>`).join('') || '<span class="muted">Ma\'lumot yo\'q</span>'}</div><p class="muted">${label} (oxirgi 14 kun)</p>`; };
    box.innerHTML = `<div class="grid g4">${[['Foydalanuvchilar', s.users], ['Topshirilgan testlar', s.attempts], ['Bugun faol', s.activeToday], ['Testlar bazasi', s.tests], ['Fikr-mulohazalar', s.feedbacks], ['O\'rtacha baho', s.avgRating ? s.avgRating + ' ★' : '—']].map(([l, v]) => `<div class="card"><p class="stat">${v}</p><span class="muted">${l}</span></div>`).join('')}</div>
    <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Urinishlar</h3>${chart(s.daily, 'Kunlik topshirilgan testlar')}</div><div class="card"><h3>Ro'yxatdan o'tganlar</h3>${chart(s.signups, 'Kunlik yangi foydalanuvchilar')}</div></div>
    <div class="card" style="margin-top:14px"><h3>Bo'limlar bo'yicha</h3><table><tr><th>Bo'lim</th><th>Urinishlar</th><th>O'rtacha ball</th><th>Eng yuqori</th></tr>${s.bySection.map(r => `<tr><td><span class="tag ${r.section}">${SEC[r.section][0]}</span></td><td>${r.attempts}</td><td>${r.avg}</td><td>${r.best}</td></tr>`).join('')}</table></div>
    <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Darajalar taqsimoti</h3><table>${s.levels.map(l => `<tr><td>${esc(l.level)}</td><td>${l.c}</td></tr>`).join('')}</table></div>
    <div class="card"><h3>Eng faol foydalanuvchilar</h3><table>${s.topUsers.map(u => `<tr><td>${esc(u.name)}</td><td>${u.attempts} ta</td><td>${u.avg} ball</td></tr>`).join('')}</table></div></div>
    <div class="card" style="margin-top:14px"><h3>Eng qiyin testlar (o'rtacha ball bo'yicha)</h3><table>${s.hardest.map(t => `<tr><td>${esc(t.title)}</td><td>${SEC[t.section][0]}</td><td>${t.attempts} urinish</td><td>${t.avg}</td></tr>`).join('')}</table></div>`;
  } else if (tab === 'users') {
    const u = await api('/admin/users');
    box.innerHTML = `<div class="card tablewrap"><table><tr><th>Ism</th><th>Email</th><th>Rol</th><th>Urinish</th><th>O'rtacha</th><th>Ro'yxatdan</th><th>Oxirgi faollik</th><th></th></tr>${u.map(x => `<tr><td>${esc(x.name)}</td><td>${esc(x.email)}</td><td>${x.role}</td><td>${x.attempts}</td><td>${x.avg ?? '—'}</td><td>${esc(x.created_at.slice(0, 10))}</td><td>${esc((x.last_active || '—').slice(0, 16))}</td><td>${x.role === 'user' ? `<button class="btn alt" onclick="delUser(${x.id})">O'chirish</button>` : ''}</td></tr>`).join('')}</table></div>`;
  } else if (tab === 'results') {
    const r = await api('/admin/results');
    box.innerHTML = `<div class="card tablewrap"><table><tr><th>Foydalanuvchi</th><th>Bo'lim</th><th>Test</th><th>Ball</th><th>Daraja</th><th>Sana</th></tr>${r.map(x => `<tr style="cursor:pointer" onclick="openResult(${x.id})"><td>${esc(x.name)}<div class="muted">${esc(x.email)}</div></td><td><span class="tag ${x.section}">${SEC[x.section][0]}</span></td><td>${esc(x.title || '—')}</td><td>${x.score}</td><td>${esc(x.level)}</td><td>${esc(x.created_at.slice(0, 16))}</td></tr>`).join('')}</table></div>`;
  } else if (tab === 'feedback') {
    const f = await api('/admin/feedback');
    box.innerHTML = `<div class="grid g4" style="margin-bottom:14px"><div class="card"><p class="stat">${f.count}</p><span class="muted">Jami fikrlar</span></div><div class="card"><p class="stat">${f.avg ?? '—'}${f.avg ? ' ★' : ''}</p><span class="muted">O'rtacha baho</span></div></div>
    ${f.items.map(x => `<div class="card" style="margin-bottom:10px"><div class="row sp"><div><b>${esc(x.name || '(o\'chirilgan foydalanuvchi)')}</b> <span class="muted">${esc(x.email || '')}</span></div><span class="muted">${esc(x.created_at.slice(0, 16))}</span></div>
      <div class="starsrow" aria-label="${x.rating} yulduz">${'★'.repeat(x.rating)}<span>${'★'.repeat(5 - x.rating)}</span></div>
      <p style="white-space:pre-wrap;margin:6px 0 10px">${esc(x.message)}</p><button class="btn alt" onclick="delFb(${x.id})">O'chirish</button></div>`).join('') || '<div class="card muted">Hali fikr-mulohaza yo\'q.</div>'}`;
  } else {
    const ts = await api('/tests');
    box.innerHTML = `<div class="card"><h3>Yangi test qo'shish</h3><div id="err"></div>
      <label for="ns">Bo'lim</label><select id="ns" onchange="tpl()">${ORDER.map(k => `<option value="${k}">${SEC[k][0]}</option>`).join('')}</select>
      <label for="nt">Nomi</label><input id="nt" placeholder="Reading Mock 2">
      <label for="nc">Kontent (JSON)</label><textarea id="nc" style="font-family:monospace;min-height:220px"></textarea>
      <div class="row" style="margin-top:14px"><button class="btn" onclick="addTest()">Qo'shish</button></div></div>
      <div class="card tablewrap" style="margin-top:14px"><table><tr><th>ID</th><th>Bo'lim</th><th>Nomi</th><th></th></tr>${ts.map(t => `<tr><td>${t.id}</td><td><span class="tag ${t.section}">${SEC[t.section][0]}</span></td><td>${esc(t.title)}</td><td><button class="btn alt" onclick="delTest(${t.id})">O'chirish</button></td></tr>`).join('')}</table></div>`;
    tpl();
  }
}
function tpl() { $('#nc').value = JSON.stringify(TEMPLATES[$('#ns').value], null, 2); }
async function addTest() {
  try { await api('/admin/tests', { body: { section: $('#ns').value, title: $('#nt').value, content: JSON.parse($('#nc').value) } }); adminView('tests'); }
  catch (e) { setErr(e.message); }
}
async function delTest(id) { if (confirm('Test o\'chirilsinmi?')) { await api('/admin/tests/' + id, { method: 'DELETE' }); adminView('tests'); } }
async function delFb(id) { if (confirm('Fikr o\'chirilsinmi?')) { await api('/admin/feedback/' + id, { method: 'DELETE' }); adminView('feedback'); } }
async function delUser(id) { if (confirm('Foydalanuvchi va uning natijalari o\'chirilsinmi?')) { await api('/admin/users/' + id, { method: 'DELETE' }); adminView('users'); } }

// ---------- Effektlar ----------
function afterResult(score, final) {
  requestAnimationFrame(() => setTimeout(() => {
    document.querySelectorAll('.ring .fg').forEach(c => c.setAttribute('stroke-dasharray', c.dataset.p + ' 100'));
    document.querySelectorAll('[data-n]').forEach(el => { const to = +el.dataset.n, t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 1600); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    if (score >= 51 && final) confetti();
  }, 150));
}
const CF = [];
function confetti() { const cols = ['#4f8cff', '#a46bff', '#ff5d9e', '#22d3a0', '#ffb020']; for (let i = 0; i < 160; i++) CF.push({ x: innerWidth / 2, y: innerHeight * .35, vx: (Math.random() - .5) * 18, vy: -Math.random() * 16 - 4, s: Math.random() * 8 + 4, r: Math.random() * 6, c: cols[i % 5], l: 140 + Math.random() * 60 }); }
(function fx() {
  document.body.insertAdjacentHTML('afterbegin', '<div class="aurora"><i></i><i></i><i></i></div><canvas id="fx"></canvas>');
  const c = $('#fx'), x = c.getContext('2d'); let W, H, P = [], m = { x: -999, y: -999 };
  const rs = () => { W = c.width = innerWidth; H = c.height = innerHeight; P = Array.from({ length: Math.min(80, W / 16 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 })); };
  addEventListener('resize', rs); rs();
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  addEventListener('pointermove', e => { m.x = e.clientX; m.y = e.clientY; });
  document.addEventListener('pointermove', e => {
    const t = e.target.closest('.sec,.mock'); document.querySelectorAll('.tl').forEach(n => { if (n !== t) { n.style.transform = ''; n.classList.remove('tl'); } });
    if (!t || reduce) return; const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    t.classList.add('tl'); t.style.transform = `perspective(800px) rotateY(${(px - .5) * 16}deg) rotateX(${(.5 - py) * 16}deg) translateY(-6px)`;
    t.style.setProperty('--gx', px * 100 + '%'); t.style.setProperty('--gy', py * 100 + '%');
  });
  if (reduce) return;
  (function loop() {
    x.clearRect(0, 0, W, H);
    P.forEach((p, i) => {
      const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy); if (d < 140) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
      p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
      x.fillStyle = 'rgba(190,200,255,.7)'; x.beginPath(); x.arc(p.x, p.y, 1.6, 0, 7); x.fill();
      for (let j = i + 1; j < P.length; j++) { const q = P[j], e = Math.hypot(p.x - q.x, p.y - q.y); if (e < 120) { x.strokeStyle = `rgba(150,120,255,${.22 * (1 - e / 120)})`; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(q.x, q.y); x.stroke(); } }
    });
    for (let i = CF.length - 1; i >= 0; i--) { const f = CF[i]; f.vy += .35; f.vx *= .99; f.x += f.vx; f.y += f.vy; f.r += .2; if (--f.l < 0) { CF.splice(i, 1); continue; } x.save(); x.translate(f.x, f.y); x.rotate(f.r); x.fillStyle = f.c; x.globalAlpha = Math.min(1, f.l / 40); x.fillRect(-f.s / 2, -f.s / 4, f.s, f.s / 2); x.restore(); }
    requestAnimationFrame(loop);
  })();
})();

// ---------- Start ----------
(async () => {
  if (S.token) { try { S.user = await api('/me'); return home(); } catch {} }
  auth('login');
})();
