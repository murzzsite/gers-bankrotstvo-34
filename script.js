const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/ZTYT85EDBC';
const BOT_LINK = 'https://t.me/Sergei_urist_bankrotstvo_bot';
// копия заявки на почту клиента (его скрипт Google Apps)
const MAIL_COPY = 'https://script.google.com/macros/s/AKfycbzv6s9ktFs09dyjOcmM5i2RChpiGEavWAz5z_IifW2_bCNMAaGe2X_IXN5BtUiBodOj/exec';
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);
  const offset = () => ($('#bar') ? $('#bar').offsetHeight : 60);
  const go = t => scrollTo({ top: t.getBoundingClientRect().top + scrollY - offset() + 1, behavior: reduce ? 'auto' : 'smooth' });

  const bar = $('#bar');
  const fb = () => bar.classList.toggle('show', scrollY > 20);
  addEventListener('scroll', fb, { passive: true }); fb();

  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const h = a.getAttribute('href'); if (h.length < 2) return;
    const t = $(h); if (!t) return;
    e.preventDefault(); go(t);
  }));

  // ===== hero: стопка писем уходит по одному =====
  safe(() => {
    const sheets = $$('#pile .sheet').reverse(), again = $('#pileAgain');
    if (!sheets.length) return;
    const away = () => sheets.forEach(s => s.classList.add('gone'));
    const setDir = (s, i) => {
      const side = i % 2 ? 1 : -1;
      s.style.setProperty('--gx', side * (260 + Math.random() * 160));
      s.style.setProperty('--gy', -60 + Math.random() * 160);
      s.style.setProperty('--gr', side * (18 + Math.random() * 26));
    };
    sheets.forEach(setDir);
    if (reduce) { away(); again.hidden = true; return; }
    let timers = [];
    const run = () => {
      again.hidden = true;
      timers.forEach(clearTimeout); timers = [];
      sheets.forEach((s, i) => timers.push(setTimeout(() => { setDir(s, i); s.classList.add('gone'); }, 900 + i * 650)));
      timers.push(setTimeout(() => { again.hidden = false; }, 900 + sheets.length * 650 + 600));
    };
    again.addEventListener('click', () => {
      sheets.forEach(s => s.classList.remove('gone'));
      setTimeout(run, 200);
    });
    run();
  });

  // ===== scene: подъём из ямы по пяти ступеням =====
  safe(() => {
    const scene = $('#path'); if (!scene) return;
    const walker = $('#walker'), steps = $$('#steps li'), marks = $$('#stepMarks path'), debts = $('#debts'), top = $('#groundTop'), n = $('#stepN');
    const P = [[130, 470], [240, 398], [320, 326], [400, 254], [480, 182], [560, 80]];
    let lastA = -1;
    const apply = p => {
      const s = clamp(p * 1.08) * 5;
      const i = Math.min(4, Math.floor(s)), f = ease(clamp(s - i));
      const a = P[i], b = P[i + 1];
      const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * 26;
      walker.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')');
      marks.forEach((m, j) => m.classList.toggle('on', s >= j + 0.95));
      debts.style.opacity = (1 - clamp(s / 5) * 0.75).toFixed(2);
      top.classList.toggle('on', s >= 4.95);
      const act = Math.min(4, Math.floor(s + 0.05));
      if (act !== lastA) {
        lastA = act; n.textContent = act + 1;
        steps.forEach((l, j) => { l.classList.toggle('on', j === act); l.classList.toggle('done', j < act); });
      }
    };
    if (reduce) { scene.classList.add('static'); apply(1); steps.forEach(l => l.classList.add('on')); return; }
    let tick = false;
    const upd = () => { tick = false; const r = scene.getBoundingClientRect(); apply(clamp((offset() - r.top) / Math.max(1, r.height - innerHeight + offset()))); };
    const on = () => { if (!tick) { tick = true; requestAnimationFrame(upd); } };
    addEventListener('scroll', on, { passive: true }); addEventListener('resize', on); upd();
  });

  // ===== подбор: с чем пришли =====
  safe(() => {
    const R = {
      debt: { h: 'Банкротство физлица', li: ['Через МФЦ: от 20 000 до 50 000 ₽', 'Через суд: от 100 000 ₽', 'Какой путь ваш, скажем на бесплатной консультации'], svc: 'Банкротство физлица' },
      dtp: { h: 'Страховка и ущерб по ДТП', li: ['Правовой анализ ситуации: от 2 000 ₽', 'Исковое заявление: от 5 000 ₽', 'Ведение дела в суде: от 30 000 ₽'], svc: 'ДТП: страховка или ущерб' },
      other: { h: 'Договор, иск или суд', li: ['Анализ договора: от 5 000 ₽', 'Исковое заявление: от 5 000 ₽', 'Ведение дела в суде: от 30 000 ₽'], svc: 'Иск или суд' }
    };
    const res = $('#pickRes'), btns = $$('.pick__opts button');
    btns.forEach(b => b.addEventListener('click', () => {
      const d = R[b.dataset.k];
      btns.forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      const box = document.createElement('div'); box.className = 'in';
      const h = document.createElement('h3'); h.textContent = d.h;
      const ul = document.createElement('ul'); d.li.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.append(li); });
      const p = document.createElement('p'); p.style.cssText = 'margin:0 0 16px;font-weight:700'; p.textContent = 'Первая консультация бесплатно.';
      const a = document.createElement('a'); a.className = 'btn'; a.href = '#form'; a.textContent = 'Записаться бесплатно';
      a.addEventListener('click', e => { e.preventDefault(); const s = $('#svc'); if (s) s.value = d.svc; go($('#form')); });
      box.append(h, ul, p, a); res.replaceChildren(box);
    }));
  });

  // ===== форма =====
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Вопрос: ' + payload.service + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent; delete payload._gotcha;
    // не ждём ответ и не показываем ошибку: основная отправка от почты не зависит
    safe(() => {
      const copy = Object.assign({}, payload, { page_url: location.href, _secret: 'cd56fa2b4e8665ec62228970' });
      fetch(MAIL_COPY, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(copy) }).catch(err => console.warn(err));
    });
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Скоро перезвоним.'; form.reset();
    } catch (err) {
      console.warn(err);
      msg.textContent = 'Заявка не ушла. Позвоните ';
      const t = document.createElement('a'); t.href = 'tel:+79880071303'; t.textContent = '+7 988 007-13-03';
      const b = document.createElement('a'); b.href = BOT_LINK; b.target = '_blank'; b.rel = 'noopener'; b.textContent = 'напишите юристу в Telegram';
      msg.append(t, ' или ', b, '.');
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
