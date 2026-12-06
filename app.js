(function () {
  const $ = (id) => document.getElementById(id);
  const TARGET_YEAR = 2027;
  const EL_ORDER = ['木', '火', '土', '金', '水'];
  const EL_COLORS = { 木: '#57b585', 火: '#e35d52', 土: '#d8b162', 金: '#d5d5de', 水: '#5e9ef0' };
  const STORAGE_KEY = 'wolryeong_vault_v2';
  const PREMIUM_KEY = 'wolryeong_premium_v1';
  const CFG = window.WOLRYEONG_CONFIG || { monetize: { enabled: true, priceDisplay: '4,900원', originalPrice: '12,000원', discountBadge: '오픈 특가', unlockCodes: ['WOL2027'], allowDemoUnlock: true }, ads: { enabled: false } };

  function isPremiumUnlocked() {
    try { return localStorage.getItem(PREMIUM_KEY) === '1'; } catch { return false; }
  }
  function unlockPremium() {
    try { localStorage.setItem(PREMIUM_KEY, '1'); } catch {}
    if (currentResult && currentInput) renderResult(currentResult, currentInput);
  }

  function renderPremiumSection(r, input) {
    const m = CFG.monetize || {};
    if (!m.enabled) return '';
    if (!isPremiumUnlocked()) {
      return `
        <div class="card card-gold" id="premium-card">
          <div class="card-head">
            <div>
              <div class="card-eyebrow">PREMIUM · 심층 비책서</div>
              <div class="card-title">${esc(m.productTitle || '2027 정미년 심층 비책서')}</div>
            </div>
            <span class="pill-tag">${esc(m.priceDisplay || '4,900원')}</span>
          </div>
          <p style="font-size:13.5px;color:var(--text-soft);line-height:1.65">
            향후 <b>10년 대운(2026~2035) 최고 황금년</b>, 만세력으로 뽑은 <b>2027년 실제 천을귀인 길일 6선</b>, 내 용신 맞춤 <b>개운 실천 비책</b>을 한 번에 확인하세요.
          </p>
          <div class="premium-lock-preview">
            <div class="blur-sample">
              <div class="decade-bars">
                <div class="dec-col"><div class="dec-yr">2027</div><div class="dec-ko">정미</div><div class="dec-sc">88점</div></div>
                <div class="dec-col peak"><div class="dec-yr">2029</div><div class="dec-ko">기유</div><div class="dec-sc">96점</div></div>
                <div class="dec-col"><div class="dec-yr">2030</div><div class="dec-ko">경술</div><div class="dec-sc">82점</div></div>
                <div class="dec-col"><div class="dec-yr">2031</div><div class="dec-ko">신해</div><div class="dec-sc">91점</div></div>
                <div class="dec-col"><div class="dec-yr">2032</div><div class="dec-ko">임자</div><div class="dec-sc">79점</div></div>
              </div>
            </div>
            <div class="lock-veil">
              <div class="lock-icon">秘</div>
              <div class="lock-title">심층 비책서 잠겨 있음</div>
              <div class="lock-desc">10년 대운 · 2027 실제 길일 날짜 · 개운 처방 3가지</div>
            </div>
          </div>
          <button type="button" class="btn-primary" id="btn-open-paywall" style="margin-top:4px">
            ${esc(m.productTitle || '심층 비책서')} 열기 · ${esc(m.priceDisplay || '4,900원')}
          </button>
        </div>
      `;
    }

    const p = Saju.readPremium(input, TARGET_YEAR);
    return `
      <div class="card card-gold" id="premium-card">
        <div class="card-head">
          <div>
            <div class="card-eyebrow">UNLOCKED · 월령관 심층 비책서</div>
            <div class="card-title">10년 대운 로드맵 (2026~2035)</div>
          </div>
          <span class="pill-tag">황금년 ${p.peakYear.year}년 (${p.peakYear.score}점)</span>
        </div>
        <p style="font-size:13.5px;color:var(--text-soft);line-height:1.65">
          향후 10년 중 가장 기운이 크게 열리는 해는 <b style="color:var(--gold-bright)">${p.peakYear.year}년 ${esc(p.peakYear.ko)}(${esc(p.peakYear.ganzhi)})년</b>입니다.
        </p>
        <div class="decade-bars">
          ${p.decade.map((d) => `
            <div class="dec-col ${d.year === p.peakYear.year ? 'peak' : ''}">
              <div class="dec-yr">${d.year}</div>
              <div class="dec-ko">${esc(d.ko)}</div>
              <div class="dec-sc">${d.score}</div>
              <div class="dec-ph">${esc(d.phase)}</div>
            </div>
          `).join('')}
        </div>

        <div class="card-head" style="margin-top:20px;margin-bottom:4px">
          <div>
            <div class="card-eyebrow">2027 REAL LUCKY DATES</div>
            <div class="card-title">만세력 실제 길일 캘린더</div>
          </div>
        </div>
        <div class="date-list">
          ${p.luckyDates.map((ld) => `
            <div class="date-row">
              <div>
                <div class="dr-date">${esc(ld.date)} · ${esc(ld.gz)}</div>
                <div class="dr-use">${esc(ld.use)}</div>
              </div>
              <span class="dr-tag">${esc(ld.tag)}</span>
            </div>
          `).join('')}
        </div>

        <div class="card-head" style="margin-top:20px;margin-bottom:4px">
          <div>
            <div class="card-eyebrow">CUSTOM RITUALS</div>
            <div class="card-title">맞춤 개운(開運) 실천 비책 3가지</div>
          </div>
        </div>
        ${p.rituals.map((rt) => `<div class="habit-box"><strong>${esc(rt.title)}</strong>${esc(rt.text)}</div>`).join('')}
      </div>
    `;
  }

  function renderAdSlot() {
    const ad = CFG.ads || {};
    if (!ad.enabled) return '';
    if (ad.provider === 'custom' && ad.customBanner) {
      const b = ad.customBanner;
      const href = b.url ? `href="${esc(b.url)}" target="_blank" rel="noopener"` : 'href="javascript:void(0)"';
      return `
        <a class="ad-card" ${href} id="native-ad-slot">
          <div class="ad-eyebrow">${esc(b.eyebrow)}</div>
          <div class="ad-title">${esc(b.title)}</div>
          <div class="ad-desc">${esc(b.desc)}</div>
          <span class="ad-cta">${esc(b.cta)}</span>
        </a>
      `;
    }
    return '';
  }

  // Modal bindings
  function openPayModal() {
    const m = CFG.monetize || {};
    $('pm-title').textContent = m.productTitle || '2027 정미년 심층 비책서';
    $('pm-sub').textContent = m.productSub || '';
    $('pm-badge').textContent = m.discountBadge || '특가';
    $('pm-orig').textContent = m.originalPrice || '';
    $('pm-price').textContent = m.priceDisplay || '4,900원';
    $('pm-pay-btn').textContent = `${m.priceDisplay || '4,900원'} 결제하고 즉시 열람하기`;
    $('pm-demo-unlock').hidden = !m.allowDemoUnlock;
    $('pay-modal').classList.add('open');
  }
  function closePayModal() { $('pay-modal').classList.remove('open'); }

  $('pm-close').onclick = closePayModal;
  $('pay-modal').addEventListener('click', (e) => { if (e.target === $('pay-modal')) closePayModal(); });
  document.querySelectorAll('.pm-btn').forEach((b) =>
    b.addEventListener('click', () => {
      document.querySelectorAll('.pm-btn').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
    })
  );
  $('pm-pay-btn').onclick = () => {
    const m = CFG.monetize || {};
    if (m.checkoutUrl) {
      window.open(m.checkoutUrl, '_blank', 'noopener');
      showToast('결제 완료 후 받은 인증코드를 아래에 입력해 주세요');
    } else if (m.allowDemoUnlock) {
      closePayModal();
      unlockPremium();
      showToast('테스트 모드: 심층 비책서가 잠금 해제되었습니다');
    }
  };
  $('pm-code-btn').onclick = () => {
    const val = $('pm-code').value.trim().toUpperCase();
    const valid = ((CFG.monetize && CFG.monetize.unlockCodes) || []).map((c) => c.toUpperCase());
    if (valid.includes(val)) {
      closePayModal();
      unlockPremium();
      showToast('인증 완료! 심층 비책서가 열렸습니다');
    } else {
      showToast('인증코드를 다시 확인해 주세요');
    }
  };
  $('pm-demo-unlock').onclick = () => {
    closePayModal();
    unlockPremium();
    showToast('미리보기 모드: 심층 비책서를 열었습니다');
  };

  const CAT_LABELS = {
    wealth: '금전·재물운',
    love: '연애·결혼운',
    business: '사업·직장운',
    moving: '이사·변동운',
    overall: '2027 총운',
  };

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let currentInput = null;
  let currentResult = null;
  let activeCategory = 'wealth';
  let selectedZodiacIdx = 10; // 개띠
  let compatResult = null;

  function fill(sel, from, to, suffix, defVal) {
    sel.innerHTML = '';
    for (let i = from; i <= to; i++) {
      const o = document.createElement('option');
      o.value = i;
      o.textContent = i + suffix;
      if (i === defVal) o.selected = true;
      sel.appendChild(o);
    }
  }
  fill($('y'), 1935, 2025, '년', 1994);
  fill($('m'), 1, 12, '월', 8);
  fill($('d'), 1, 31, '일', 19);
  fill($('h'), 0, 23, '시', 14);
  fill($('mi'), 0, 59, '분', 30);

  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // Vault
  function loadVault() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
  }
  function saveToVault(input, reading) {
    const list = loadVault();
    const key = `${input.calendar}-${input.y}-${input.m}-${input.d}-${input.timeKnown ? input.hour : 'x'}`;
    const name = (input.nickname || '').trim() || `${reading.zodiac} (${input.y}.${input.m}.${input.d})`;
    const item = {
      key, name, input: { ...input, nickname: name },
      zodiac: reading.zodiac, dm: `${reading.dayMaster.hanja}(${reading.dayMaster.ko})`,
      score: reading.year.score, savedAt: Date.now(),
    };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify([item, ...list.filter((x) => x.key !== key)].slice(0, 12))); } catch {}
  }
  function removeFromVault(key) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(loadVault().filter((x) => x.key !== key))); } catch {}
    renderVault();
  }

  // Home 6-Category Selector
  function setHomeCategory(cat) {
    if (cat === 'compat') {
      switchTab('compat');
      return;
    }
    activeCategory = cat;
    document.querySelectorAll('#home-cat-grid .cat-tile').forEach((b) =>
      b.classList.toggle('active', b.dataset.cat === cat)
    );
    $('submit-saju-btn').textContent = `2027 ${CAT_LABELS[cat]} 풀이하기`;
  }
  document.querySelectorAll('#home-cat-grid .cat-tile').forEach((btn) =>
    btn.addEventListener('click', () => setHomeCategory(btn.dataset.cat))
  );

  // Tab switching
  function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${tab}`));
    if (tab === 'compat') renderCompat();
    if (tab === 'today') renderToday();
    if (tab === 'zodiac') renderZodiac();
    if (tab === 'vault') renderVault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelectorAll('.tab-btn').forEach((btn) =>
    btn.addEventListener('click', () => switchTab(btn.dataset.tab))
  );

  // URL hash deep-linking for Reels CTA (#love, #business, #moving, #wealth, #overall, #compat)
  function handleHash() {
    const h = location.hash.replace('#', '').trim();
    if (h === 'compat') switchTab('compat');
    else if (h === 'today') switchTab('today');
    else if (h === 'zodiac') switchTab('zodiac');
    else if (CAT_LABELS[h]) {
      setHomeCategory(h);
      if (currentResult) renderResult(currentResult, currentInput);
    }
  }
  window.addEventListener('hashchange', handleHash);

  // Form controls
  const getCal = () => document.querySelector('input[name=cal]:checked').value;
  const getGender = () => document.querySelector('input[name=gender]:checked').value;
  document.querySelectorAll('input[name=cal]').forEach((r) =>
    r.addEventListener('change', () => { $('leap-wrap').hidden = getCal() !== 'lunar'; })
  );
  $('unknown').addEventListener('change', (e) => { $('h').disabled = $('mi').disabled = e.target.checked; });

  function runReading(input, skipRitual = false) {
    let reading;
    try { reading = Saju.read(input, TARGET_YEAR); } catch {
      showToast('날짜를 다시 확인해 주세요 (없는 날짜이거나 윤달 오류)');
      return;
    }
    currentInput = input;
    currentResult = reading;
    saveToVault(input, reading);

    if (skipRitual) { renderResult(reading, input); return; }

    const overlay = $('ritual');
    const stepEl = $('ritual-step');
    const steps = [
      '만세력 절기를 환산하고 있습니다',
      '사주 강약과 용신 오행을 판별하고 있습니다',
      `2027 정미년 ${CAT_LABELS[activeCategory]}을 풀이하고 있습니다`,
    ];
    overlay.classList.add('open');
    stepEl.textContent = steps[0];
    setTimeout(() => (stepEl.textContent = steps[1]), 340);
    setTimeout(() => (stepEl.textContent = steps[2]), 680);
    setTimeout(() => {
      overlay.classList.remove('open');
      renderResult(reading, input);
    }, 1020);
  }

  $('saju-form').addEventListener('submit', (e) => {
    e.preventDefault();
    runReading({
      nickname: $('nickname').value.trim(),
      gender: getGender(),
      y: +$('y').value, m: +$('m').value, d: +$('d').value,
      calendar: getCal(), leap: getCal() === 'lunar' && $('leap').checked,
      hour: +$('h').value, minute: +$('mi').value,
      timeKnown: !$('unknown').checked, kstCorrection: true,
    });
  });

  $('demo-btn').addEventListener('click', () => {
    $('nickname').value = '서연';
    runReading({
      nickname: '서연', gender: 'female',
      y: 1994, m: 8, d: 19, calendar: 'solar', leap: false,
      hour: 14, minute: 30, timeKnown: true, kstCorrection: true,
    });
  });

  // Circular Score Gauge SVG (unique gradient ID per render)
  let gaugeSeq = 0;
  function gaugeSvg(score, label = '지수') {
    const gid = `goldGrad_${++gaugeSeq}`;
    const r = 36, c = 2 * Math.PI * r, offset = c * (1 - score / 100);
    return `
      <svg class="gauge-svg" viewBox="0 0 88 88">
        <defs>
          <linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#f7df99"/><stop offset="100%" stop-color="#c99335"/>
          </linearGradient>
        </defs>
        <circle cx="44" cy="44" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="6"/>
        <circle cx="44" cy="44" r="${r}" fill="none" stroke="url(#${gid})" stroke-width="6"
          stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
          stroke-linecap="round" transform="rotate(-90 44 44)"/>
        <text x="44" y="45" text-anchor="middle" fill="#f5db96" font-family="'Noto Serif KR',serif" font-weight="700" font-size="22">${score}</text>
        <text x="44" y="60" text-anchor="middle" fill="#9e9386" font-size="10">${esc(label)}</text>
      </svg>
    `;
  }

  function buildMonthlyChart(months, activeMonth) {
    const W = 380, H = 132, padX = 16, padTop = 18, padBot = 24;
    const stepX = (W - padX * 2) / 11;
    const pts = months.map((m, i) => ({
      x: padX + i * stepX,
      y: padTop + ((100 - m.pct) / 68) * (H - padTop - padBot),
      m,
    }));
    let lineD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const mx = ((pts[i].x + pts[i + 1].x) / 2).toFixed(1);
      const my = ((pts[i].y + pts[i + 1].y) / 2).toFixed(1);
      lineD += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}, ${mx} ${my}`;
    }
    const last = pts[pts.length - 1];
    lineD += ` T ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
    const areaD = `${lineD} L ${last.x.toFixed(1)} ${H - padBot} L ${pts[0].x.toFixed(1)} ${H - padBot} Z`;
    const dots = pts.map(({ x, y, m }) => {
      const isAct = m.month === activeMonth;
      const fill = m.status === 'golden' ? '#f5db96' : m.status === 'caution' ? '#e55e53' : '#9c9286';
      return `
        <g class="chart-dot" data-m="${m.month}">
          ${isAct ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="${fill}" fill-opacity="0.22"/>` : ''}
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${isAct ? 5.5 : 3.6}" fill="${fill}" stroke="#07060a" stroke-width="1.6"/>
          <text x="${x.toFixed(1)}" y="${H - 6}" text-anchor="middle" fill="${isAct ? '#f5db96' : '#7b7167'}" font-size="10" font-weight="${isAct ? 700 : 500}">${m.month}월</text>
        </g>
      `;
    }).join('');
    return `
      <svg class="chart-svg" viewBox="0 0 ${W} ${H}">
        <defs><linearGradient id="areaGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#e2be74" stop-opacity="0.34"/><stop offset="100%" stop-color="#e2be74" stop-opacity="0.01"/></linearGradient></defs>
        <line x1="${padX}" y1="${padTop + 26}" x2="${W - padX}" y2="${padTop + 26}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 4"/>
        <line x1="${padX}" y1="${padTop + 62}" x2="${W - padX}" y2="${padTop + 62}" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 4"/>
        <path d="${areaD}" fill="url(#areaGold)"/>
        <path d="${lineD}" fill="none" stroke="#e2be74" stroke-width="2.2" stroke-linecap="round"/>
        ${dots}
      </svg>
    `;
  }

  function pillarTile(part) {
    return `
      <div class="p-tile" style="background:var(--el-${part.el}-bg);border-color:var(--el-${part.el}-bd);color:var(--el-${part.el}-tx)">
        <div class="p-hanja">${esc(part.hanja)}</div>
        <div class="p-ko">${esc(part.ko)} · ${esc(part.el)}</div>
      </div>
    `;
  }

  function deepMyeongriCard(r) {
    return `
      <div class="card card-gold">
        <div class="card-head">
          <div><div class="card-eyebrow">DEEP MYEONGRI · 2027 丁未</div><div class="card-title">정통 명리 심층 풀이</div></div>
          <span class="pill-tag">${esc(r.strength.level)}</span>
        </div>
        <div class="strength-row">
          <div class="strength-chip">
            <div class="sc-kicker">사주 강약 (득령·득지)</div>
            <div class="sc-val">${esc(r.strength.level)}</div>
            <div class="sc-sub">생조 비율 ${r.strength.ratio}%</div>
          </div>
          <div class="strength-chip">
            <div class="sc-kicker">나를 살리는 용신(用神)</div>
            <div class="sc-val">${esc(r.strength.yongsinKo)}</div>
            <div class="sc-sub">${esc(r.strength.yongsinDomain.split('·').slice(0, 2).join('·'))}</div>
          </div>
        </div>
        <p style="font-size:13.5px;color:var(--text-soft);line-height:1.68">${esc(r.strength.summary)} ${esc(r.strength.yongsinReason)}</p>
        <div class="insight-list">
          ${r.interactions.map((ins) => `
            <div class="insight-item ${esc(ins.tone)}">
              <span class="ins-badge">${esc(ins.badge)}</span>
              <div class="ins-title">${esc(ins.title)}</div>
              <div class="ins-text">${esc(ins.text)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function pillarsCard(r) {
    return `
      <div class="card">
        <div class="card-head">
          <div><div class="card-eyebrow">FOUR PILLARS</div><div class="card-title">사주팔자 명식표</div></div>
          <span class="pill-tag">${r.timeKnown ? '진태양시 보정' : '삼주 기준'}</span>
        </div>
        <div class="pillars-grid">
          ${r.pillars.map((p) => `
            <div class="pillar-col ${p.label === '일주' ? 'is-day' : ''} ${p.known ? '' : 'unk'}">
              <div class="p-label">${esc(p.label)}</div>
              ${p.known
                ? `${pillarTile(p.stem)}<div class="p-god">${esc(p.stem.god)}</div>${pillarTile(p.branch)}<div class="p-god">${esc(p.branch.god)}</div>`
                : `<div class="p-tile" style="background:#1c1722;color:#6c635c"><div class="p-hanja">?</div><div class="p-ko">미상</div></div><div class="p-god">-</div><div class="p-tile" style="background:#1c1722;color:#6c635c"><div class="p-hanja">?</div><div class="p-ko">미상</div></div><div class="p-god">-</div>`}
            </div>
          `).join('')}
        </div>
        <p class="oracle-body" style="margin-top:14px;font-size:13.5px">${esc(r.dayMaster.text)}</p>
      </div>
    `;
  }

  function buildCategoryBody(r, input, goldenText, defaultMonth) {
    const maxEl = Math.max(1, ...Object.values(r.counts));
    const who = input.nickname ? `${input.nickname}님의 2027 정미년` : `${r.zodiac} · 2027 정미년`;

    if (activeCategory === 'love') {
      const lv = r.categories.love;
      return `
        <div class="card card-gold oracle-hero">
          <div class="seal-stamp">緣</div>
          <div class="oracle-who">${esc(who)} · 연애·결혼운</div>
          <div class="oracle-dm">${esc(r.dayMaster.hanja)} <span>${esc(r.dayMaster.ko)}${esc(r.dayMaster.elSimple)} 일간</span></div>
          <div class="oracle-epithet">배우자궁 ${esc(lv.spousePalace)}</div>
          <div class="gauge-wrap">
            ${gaugeSvg(lv.score, '연애 지수')}
            <div class="gauge-info">
              <div class="g-kicker">2027 정미년 인연 흐름</div>
              <div class="g-title">${esc(lv.headline)}</div>
            </div>
          </div>
          <p class="oracle-body">${esc(lv.summary)}</p>
        </div>

        <div class="card">
          <div class="card-head">
            <div><div class="card-eyebrow">LOVE TIMING & STYLE</div><div class="card-title">인연이 들어오는 달과 연애 기질</div></div>
            <span class="pill-tag">양력 ${esc(lv.peakMonths)}</span>
          </div>
          <div class="compass-grid">
            <div class="compass-item"><div class="ci-label">인연 황금월</div><div class="ci-val">양력 ${esc(lv.peakMonths)}</div></div>
            <div class="compass-item"><div class="ci-label">매력·도화 기운</div><div class="ci-val">${esc(lv.dohwa)}</div></div>
            <div class="compass-item"><div class="ci-label">잘 맞는 귀인 띠</div><div class="ci-val">${esc(r.lucky.nobleZodiacs.join(' · '))}</div></div>
            <div class="compass-item"><div class="ci-label">감정 조율 필요한 띠</div><div class="ci-val warn">${esc(r.lucky.cautionZodiac)}</div></div>
          </div>
          <div class="habit-box"><strong>타고난 연애 성향</strong>${esc(lv.style)}</div>
          <div class="habit-box" style="border-left-color:var(--red)"><strong>2027 연애 주의 처방</strong>${esc(lv.caution)}</div>
        </div>
        ${deepMyeongriCard(r)}
        <button class="btn-primary" id="btn-go-compat" type="button">상대방과 정통 사주 궁합 보러 가기 →</button>
      `;
    }

    if (activeCategory === 'business') {
      const bz = r.categories.business;
      return `
        <div class="card card-gold oracle-hero">
          <div class="seal-stamp">業</div>
          <div class="oracle-who">${esc(who)} · 사업·직장운</div>
          <div class="oracle-dm">${esc(r.dayMaster.hanja)} <span>${esc(r.dayMaster.ko)}${esc(r.dayMaster.elSimple)} 일간</span></div>
          <div class="oracle-epithet">${esc(bz.track)}</div>
          <div class="gauge-wrap">
            ${gaugeSvg(bz.score, '사업 지수')}
            <div class="gauge-info">
              <div class="g-kicker">2027 정미년 일·커리어 총운</div>
              <div class="g-title">${esc(bz.headline)}</div>
            </div>
          </div>
          <p class="oracle-body">${esc(bz.summary)}</p>
        </div>

        <div class="card">
          <div class="card-head">
            <div><div class="card-eyebrow">CAREER & PARTNERSHIP</div><div class="card-title">적성 업종 · 승부월 · 동업 진단</div></div>
            <span class="pill-tag">양력 ${esc(bz.peakMonths)}</span>
          </div>
          <div class="compass-grid">
            <div class="compass-item"><div class="ci-label">성공 확률 높은 트랙</div><div class="ci-val">${esc(bz.track.split('·')[0])}</div></div>
            <div class="compass-item"><div class="ci-label">계약·이직 승부월</div><div class="ci-val">양력 ${esc(bz.peakMonths)}</div></div>
            <div class="compass-item" style="grid-column:span 2"><div class="ci-label">돈이 붙는 용신 업종 (${esc(r.strength.yongsinKo)})</div><div class="ci-val">${esc(bz.domain)}</div></div>
          </div>
          <div class="habit-box"><strong>동업 · 협업 처방</strong>${esc(bz.partnership)}</div>
        </div>
        ${deepMyeongriCard(r)}
      `;
    }

    if (activeCategory === 'moving') {
      const mv = r.categories.moving;
      return `
        <div class="card card-gold oracle-hero">
          <div class="seal-stamp">動</div>
          <div class="oracle-who">${esc(who)} · 이사·변동운</div>
          <div class="oracle-dm">${esc(r.dayMaster.hanja)} <span>${esc(r.dayMaster.ko)}${esc(r.dayMaster.elSimple)} 일간</span></div>
          <div class="oracle-epithet">${esc(mv.intensity)}</div>
          <div class="gauge-wrap">
            ${gaugeSvg(mv.score, '이동 지수')}
            <div class="gauge-info">
              <div class="g-kicker">2027 정미년 이사·부동산·문서운</div>
              <div class="g-title">${esc(mv.headline)}</div>
            </div>
          </div>
          <p class="oracle-body">${esc(mv.summary)}</p>
        </div>

        <div class="card">
          <div class="card-head">
            <div><div class="card-eyebrow">RELOCATION COMPASS</div><div class="card-title">2027 이사 길월 · 길방위</div></div>
            <span class="pill-tag">양력 ${esc(mv.bestMonths)}</span>
          </div>
          <div class="compass-grid">
            <div class="compass-item"><div class="ci-label">이사·계약 길월</div><div class="ci-val">양력 ${esc(mv.bestMonths)}</div></div>
            <div class="compass-item"><div class="ci-label">기운 여는 길방위</div><div class="ci-val">${esc(mv.goodDir.split(' (')[0])}</div></div>
            <div class="compass-item" style="grid-column:span 2"><div class="ci-label">신중히 살필 방위</div><div class="ci-val warn">${esc(mv.avoidDir)}</div></div>
          </div>
          <div class="habit-box"><strong>부동산 · 계약 문서 처방</strong>${esc(mv.docTip)}</div>
        </div>
        ${deepMyeongriCard(r)}
      `;
    }

    if (activeCategory === 'overall') {
      return `
        <div class="card card-gold oracle-hero">
          <div class="seal-stamp">月靈</div>
          <div class="oracle-who">${esc(who)} · 종합 명식</div>
          <div class="oracle-dm">${esc(r.dayMaster.hanja)} <span>${esc(r.dayMaster.ko)}${esc(r.dayMaster.elSimple)} 일간</span></div>
          <div class="oracle-epithet">${esc(r.dayMaster.epithet)} · ${esc(r.strength.level)}</div>
          <div class="compass-grid" style="margin-top:14px;text-align:left">
            <div class="compass-item"><div class="ci-label">금전·재물운</div><div class="ci-val">${r.year.score}점</div></div>
            <div class="compass-item"><div class="ci-label">연애·결혼운</div><div class="ci-val">${r.categories.love.score}점</div></div>
            <div class="compass-item"><div class="ci-label">사업·직장운</div><div class="ci-val">${r.categories.business.score}점</div></div>
            <div class="compass-item"><div class="ci-label">이사·변동운</div><div class="ci-val">${r.categories.moving.score}점</div></div>
          </div>
        </div>
        ${pillarsCard(r)}
        ${deepMyeongriCard(r)}
        <div class="card">
          <div class="card-head"><div><div class="card-eyebrow">FIVE ELEMENTS</div><div class="card-title">오행 균형 분포</div></div></div>
          <div class="el-bars">
            ${EL_ORDER.map((el) => `
              <div class="el-row ${el === r.strength.yongsin ? 'is-wealth' : ''}">
                <span class="el-name">${esc(Saju.EL_KO[el])}${el === r.strength.yongsin ? ' ★' : ''}</span>
                <div class="el-track"><div class="el-fill" style="width:${Math.max(6, (r.counts[el] / maxEl) * 100)}%;background:${EL_COLORS[el]}"></div></div>
                <span class="el-count">${r.counts[el]}</span>
              </div>
            `).join('')}
          </div>
          <p class="privacy-note" style="text-align:left;margin-top:10px">★ 표시는 내 사주의 균형을 살리는 용신 <b>${esc(r.strength.yongsinKo)}</b>입니다.</p>
        </div>
      `;
    }

    // Default: wealth (금전·재물운)
    return `
      <div class="card card-gold oracle-hero">
        <div class="seal-stamp">財</div>
        <div class="oracle-who">${esc(who)} · 금전·재물운</div>
        <div class="oracle-dm">${esc(r.dayMaster.hanja)} <span>${esc(r.dayMaster.ko)}${esc(r.dayMaster.elSimple)} 일간</span></div>
        <div class="oracle-epithet">${esc(r.dayMaster.epithet)}</div>
        <div class="gauge-wrap">
          ${gaugeSvg(r.year.score, '재물 지수')}
          <div class="gauge-info">
            <div class="g-kicker">2027 정미년 재물 총운</div>
            <div class="g-title">${esc(r.year.title)}</div>
            <div class="g-stars">${'★'.repeat(r.year.stars)}${'☆'.repeat(5 - r.year.stars)}</div>
          </div>
        </div>
        <p class="oracle-body">${esc(r.year.text)}</p>
      </div>

      <div class="card">
        <div class="card-head">
          <div><div class="card-eyebrow">MONTHLY FLOW</div><div class="card-title">2027 월별 재물 골든타임</div></div>
          <span class="pill-tag">${esc(goldenText)}</span>
        </div>
        <div class="chart-box" id="chart-mount">${buildMonthlyChart(r.months, defaultMonth)}</div>
        <div class="month-pills" id="month-pills">
          ${r.months.map((m) => `<button type="button" class="m-pill ${m.status} ${m.month === defaultMonth ? 'active' : ''}" data-m="${m.month}">${m.month}월</button>`).join('')}
        </div>
        <div class="month-detail" id="month-detail"></div>
      </div>

      ${deepMyeongriCard(r)}

      <div class="card">
        <div class="card-head">
          <div><div class="card-eyebrow">WEALTH VESSEL</div><div class="card-title">타고난 재물 그릇 · 오행</div></div>
          <span class="pill-tag">${esc(r.wealthType.badge)}</span>
        </div>
        <div style="font-family:var(--serif);font-size:18px;font-weight:700;color:var(--gold-bright);margin-bottom:8px">${esc(r.wealthType.title)}</div>
        <p style="font-size:14px;color:var(--text-soft);line-height:1.7;margin-bottom:16px">${esc(r.wealthType.text)}</p>
        <div class="el-bars">
          ${EL_ORDER.map((el) => `
            <div class="el-row ${el === r.wealthEl ? 'is-wealth' : ''}">
              <span class="el-name">${esc(Saju.EL_KO[el])}${el === r.wealthEl ? ' ★' : ''}</span>
              <div class="el-track"><div class="el-fill" style="width:${Math.max(6, (r.counts[el] / maxEl) * 100)}%;background:${EL_COLORS[el]}"></div></div>
              <span class="el-count">${r.counts[el]}</span>
            </div>
          `).join('')}
        </div>
        <div class="habit-box">
          <strong>월령관 재물 처방 · 재물 기운 ${esc(r.wealthElKo)}</strong>
          ${esc(r.wealthType.habit)}
        </div>
      </div>
      ${pillarsCard(r)}
    `;
  }

  function renderResult(r, input) {
    const defaultMonth = r.golden.length ? r.golden[0].month : 5;
    const goldenRanges = [];
    for (const g of r.golden) {
      const prev = goldenRanges[goldenRanges.length - 1];
      if (prev && g.month === prev[1] + 1) prev[1] = g.month;
      else goldenRanges.push([g.month, g.month]);
    }
    const goldenText = goldenRanges.length
      ? '양력 ' + goldenRanges.map(([a, b]) => (a === b ? `${a}월` : `${a}~${b}월`)).join(', ')
      : '꾸준한 상승 흐름';

    const screen = $('saju-result-screen');
    screen.innerHTML = `
      <div class="result-header">
        <button class="back-btn" id="btn-back" type="button">← 생년월일 변경</button>
        <span class="pill-tag">${esc(r.zodiac)} · ${esc(r.strength.level)}</span>
      </div>

      <!-- Instant 5-Category Switcher -->
      <div class="cat-switcher" id="result-cat-sw">
        <button type="button" class="cat-sw-btn ${activeCategory === 'wealth' ? 'active' : ''}" data-c="wealth">금전</button>
        <button type="button" class="cat-sw-btn ${activeCategory === 'love' ? 'active' : ''}" data-c="love">연애</button>
        <button type="button" class="cat-sw-btn ${activeCategory === 'business' ? 'active' : ''}" data-c="business">사업</button>
        <button type="button" class="cat-sw-btn ${activeCategory === 'moving' ? 'active' : ''}" data-c="moving">이사</button>
        <button type="button" class="cat-sw-btn ${activeCategory === 'overall' ? 'active' : ''}" data-c="overall">총운</button>
      </div>

      ${buildCategoryBody(r, input, goldenText, defaultMonth)}

      ${renderPremiumSection(r, input)}
      ${renderAdSlot()}

      <button class="btn-primary" id="btn-save-card" type="button">인스타 스토리용 결과 카드 저장 (PNG)</button>
      <button class="btn-outline" id="btn-share" type="button">친구에게 결과 공유하기</button>
      <p class="disclaimer">전통 명리학 원리에 기반한 엔터테인먼트 해석입니다.<br>투자·법률·건강 결정의 직접적 근거로 삼지 마세요.</p>
    `;

    $('saju-input-screen').hidden = true;
    screen.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    screen.querySelectorAll('#result-cat-sw .cat-sw-btn').forEach((b) =>
      b.addEventListener('click', () => {
        activeCategory = b.dataset.c;
        renderResult(r, input);
      })
    );

    if ($('chart-mount')) {
      function selectMonth(mNum) {
        const m = r.months.find((x) => x.month === mNum);
        if (!m) return;
        $('chart-mount').innerHTML = buildMonthlyChart(r.months, mNum);
        $('chart-mount').querySelectorAll('.chart-dot').forEach((g) => g.addEventListener('click', () => selectMonth(+g.dataset.m)));
        screen.querySelectorAll('.m-pill').forEach((p) => p.classList.toggle('active', +p.dataset.m === mNum));
        const statusLabel = m.status === 'golden' ? '재물 골든타임' : m.status === 'caution' ? '지출 주의' : '안정 구간';
        $('month-detail').innerHTML = `
          <div class="md-top">
            <div class="md-month">양력 ${m.month}월 · ${esc(m.ko)}(${esc(m.ganzhi)})월</div>
            <span class="md-badge ${m.status}">${statusLabel} · ${m.pct}점</span>
          </div>
          <div class="md-tip">${esc(m.tip)}</div>
        `;
      }
      screen.querySelectorAll('.m-pill').forEach((p) => p.addEventListener('click', () => selectMonth(+p.dataset.m)));
      selectMonth(defaultMonth);
    }

    if ($('btn-open-paywall')) $('btn-open-paywall').onclick = openPayModal;
    if ($('btn-go-compat')) $('btn-go-compat').onclick = () => switchTab('compat');
    $('btn-back').onclick = () => {
      screen.hidden = true;
      $('saju-input-screen').hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    $('btn-save-card').onclick = () => exportStoryCard(r, input);
    $('btn-share').onclick = async () => {
      const shareData = {
        title: `월령관 · 2027 ${CAT_LABELS[activeCategory]}`,
        text: `2027 정미년 내 사주 (${r.dayMaster.ko}${r.dayMaster.elSimple} 일간 · ${r.strength.level}) 금전 ${r.year.score}점 / 연애 ${r.categories.love.score}점 / 사업 ${r.categories.business.score}점!`,
        url: location.href.split('#')[0],
      };
      try {
        if (navigator.share) await navigator.share(shareData);
        else { await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`); showToast('결과와 링크를 복사했어요'); }
      } catch {}
    };
  }

  function exportStoryCard(r, input) {
    const c = document.createElement('canvas');
    c.width = 1080; c.height = 1920;
    const ctx = c.getContext('2d');
    const bg = ctx.createRadialGradient(540, 420, 60, 540, 960, 1200);
    bg.addColorStop(0, '#2c1118'); bg.addColorStop(0.55, '#0b0810'); bg.addColorStop(1, '#050408');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1920);
    ctx.strokeStyle = 'rgba(216,177,98,0.42)'; ctx.lineWidth = 3; ctx.strokeRect(56, 56, 968, 1808);
    ctx.strokeStyle = 'rgba(216,177,98,0.16)'; ctx.lineWidth = 1.5; ctx.strokeRect(72, 72, 936, 1776);

    ctx.textAlign = 'center'; ctx.fillStyle = '#d8b162'; ctx.font = '700 32px "Noto Serif KR", serif';
    ctx.fillText('月 靈 館  ·  월 령 관', 540, 168);
    ctx.strokeStyle = '#d44538'; ctx.lineWidth = 4; ctx.strokeRect(486, 224, 108, 108);
    ctx.fillStyle = '#e5584b'; ctx.font = '700 44px "Noto Serif KR", serif'; ctx.fillText('月靈', 540, 294);

    const titleName = input.nickname ? `${input.nickname}님의 2027 정미년` : `${r.zodiac} · 2027 정미년`;
    ctx.fillStyle = '#f4ede2'; ctx.font = '600 40px sans-serif'; ctx.fillText(titleName, 540, 420);
    ctx.fillStyle = '#f5db96'; ctx.font = '700 84px "Noto Serif KR", serif';
    ctx.fillText(`${r.dayMaster.hanja} · ${r.dayMaster.ko}${r.dayMaster.elSimple} (${r.strength.hanja})`, 540, 534);

    const scoreMap = { wealth: r.year.score, love: r.categories.love.score, business: r.categories.business.score, moving: r.categories.moving.score, overall: r.year.score };
    const sc = scoreMap[activeCategory] || r.year.score;
    ctx.beginPath(); ctx.arc(540, 770, 140, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.lineWidth = 14; ctx.stroke();
    ctx.beginPath(); ctx.arc(540, 770, 140, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * sc) / 100); ctx.strokeStyle = '#f3d280'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke();
    ctx.fillStyle = '#f5db96'; ctx.font = '700 100px "Noto Serif KR", serif'; ctx.fillText(`${sc}`, 540, 795);
    ctx.fillStyle = '#b4a89a'; ctx.font = '600 30px sans-serif'; ctx.fillText(`2027 ${CAT_LABELS[activeCategory]}`, 540, 848);

    ctx.fillStyle = 'rgba(216,177,98,0.10)'; ctx.fillRect(104, 1010, 872, 540);
    ctx.strokeStyle = 'rgba(216,177,98,0.34)'; ctx.lineWidth = 2; ctx.strokeRect(104, 1010, 872, 540);

    const rows = [
      ['금전·재물운', `${r.year.score}점 · 양력 ${r.golden.map((g) => g.month + '월').join(', ') || '꾸준함'}`],
      ['연애·결혼운', `${r.categories.love.score}점 · 인연월 ${r.categories.love.peakMonths}`],
      ['사업·직장운', `${r.categories.business.score}점 · 승부월 ${r.categories.business.peakMonths}`],
      ['이사·변동운', `${r.categories.moving.score}점 · 길월 ${r.categories.moving.bestMonths}`],
      ['용신 · 귀인띠', `${r.strength.yongsinKo} · ${r.lucky.nobleZodiacs.join('·')}`],
    ];
    rows.forEach(([k, v], i) => {
      const y = 1095 + i * 94;
      ctx.textAlign = 'left'; ctx.fillStyle = '#b9ad9f'; ctx.font = '500 32px sans-serif'; ctx.fillText(k, 150, y);
      ctx.textAlign = 'right'; ctx.fillStyle = '#f5db96'; ctx.font = '700 34px "Noto Serif KR", serif'; ctx.fillText(v, 930, y);
    });
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(244,237,226,0.68)'; ctx.font = '500 30px sans-serif';
    ctx.fillText('2027 정통 사주·궁합 무료 풀이 · 월령관', 540, 1760);

    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `월령관_2027_${activeCategory}_${r.zodiac}.png`;
    a.click();
    showToast('스토리용 결과 카드 PNG를 저장했어요');
  }

  // TAB 2: Two-Person Compatibility (궁합)
  function optRange(from, to, suffix, sel) {
    let html = '';
    for (let i = from; i <= to; i++) html += `<option value="${i}" ${i === sel ? 'selected' : ''}>${i}${suffix}</option>`;
    return html;
  }

  function renderCompat() {
    const mount = $('view-compat');
    if (compatResult) {
      const c = compatResult;
      mount.innerHTML = `
        <div class="result-header">
          <button class="back-btn" id="compat-back" type="button">← 다른 두 사람 궁합 보기</button>
          <span class="pill-tag">정통 명리 궁합</span>
        </div>

        <div class="card card-gold oracle-hero">
          <div class="seal-stamp">合</div>
          <div class="oracle-who">${esc(c.personA.name)} × ${esc(c.personB.name)}</div>
          <div class="pair-row">
            <div class="pair-box">
              <div class="pair-name">${esc(c.personA.name)}</div>
              <div class="pair-dm">${esc(c.personA.dm)}</div>
              <div class="pair-meta">${esc(c.personA.zodiac)} · ${esc(c.personA.dayPillar)}일주</div>
            </div>
            <div class="pair-heart">合</div>
            <div class="pair-box">
              <div class="pair-name">${esc(c.personB.name)}</div>
              <div class="pair-dm">${esc(c.personB.dm)}</div>
              <div class="pair-meta">${esc(c.personB.zodiac)} · ${esc(c.personB.dayPillar)}일주</div>
            </div>
          </div>

          <div class="gauge-wrap">
            ${gaugeSvg(c.score, '궁합 지수')}
            <div class="gauge-info">
              <div class="g-kicker">천간합 · 일지 · 용신 종합</div>
              <div class="g-title">${esc(c.grade)}</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><div class="card-eyebrow">COMPATIBILITY POINTS</div><div class="card-title">두 사주의 실제 작용</div></div>
          </div>
          <div class="insight-list" style="margin-top:0">
            ${c.points.map((p) => `
              <div class="insight-item ${esc(p.tone)}">
                <span class="ins-badge">${esc(p.badge)}</span>
                <div class="ins-title">${esc(p.title)}</div>
                <div class="ins-text">${esc(p.text)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-head"><div><div class="card-eyebrow">RELATIONSHIP GUIDE</div><div class="card-title">연애 · 금전 · 동업 케미</div></div></div>
          <div class="habit-box" style="margin-top:0"><strong>연애 · 결혼 궁합</strong>${esc(c.areas.love)}</div>
          <div class="habit-box"><strong>함께할 때 금전 흐름</strong>${esc(c.areas.money)}</div>
          <div class="habit-box"><strong>사업 · 동업 호흡</strong>${esc(c.areas.business)}</div>
        </div>

        <button class="btn-outline" id="compat-share" type="button">궁합 결과 공유하기</button>
      `;
      $('compat-back').onclick = () => { compatResult = null; renderCompat(); };
      $('compat-share').onclick = async () => {
        const text = `${c.personA.name}(${c.personA.zodiac}) × ${c.personB.name}(${c.personB.zodiac}) 궁합 ${c.score}점 — '${c.grade}'!`;
        try {
          if (navigator.share) await navigator.share({ title: '월령관 정통 사주 궁합', text, url: location.href.split('#')[0] + '#compat' });
          else { await navigator.clipboard.writeText(text); showToast('궁합 결과를 복사했어요'); }
        } catch {}
      };
      return;
    }

    const baseA = currentInput || { nickname: '나', y: 1994, m: 8, d: 19, calendar: 'solar' };
    mount.innerHTML = `
      <div class="card-head" style="padding:4px 2px 10px">
        <div>
          <div class="card-eyebrow">TWO PILLARS COMPATIBILITY</div>
          <div class="card-title">정통 두 사람 궁합</div>
        </div>
        <span class="pill-tag">연인 · 부부 · 동업</span>
      </div>

      <form id="compat-form" class="card card-gold" autocomplete="off">
        <div class="sub-card-title"><span>첫 번째 사람 (나)</span></div>
        <div class="field"><input id="ca-name" class="input-text" type="text" maxlength="10" placeholder="이름/별명" value="${esc(baseA.nickname || '')}"></div>
        <div class="field">
          <div class="grid-3">
            <select id="ca-y" class="select-box">${optRange(1940, 2020, '년', baseA.y || 1994)}</select>
            <select id="ca-m" class="select-box">${optRange(1, 12, '월', baseA.m || 8)}</select>
            <select id="ca-d" class="select-box">${optRange(1, 31, '일', baseA.d || 19)}</select>
          </div>
        </div>

        <div class="ornament" style="margin:14px 0">合</div>

        <div class="sub-card-title"><span>두 번째 사람 (상대방)</span></div>
        <div class="field"><input id="cb-name" class="input-text" type="text" maxlength="10" placeholder="예: 연인, 배우자, 동업자"></div>
        <div class="field">
          <div class="grid-3">
            <select id="cb-y" class="select-box">${optRange(1940, 2020, '년', 1992)}</select>
            <select id="cb-m" class="select-box">${optRange(1, 12, '월', 3)}</select>
            <select id="cb-d" class="select-box">${optRange(1, 31, '일', 22)}</select>
          </div>
        </div>

        <button class="btn-primary" type="submit">두 사람 사주 궁합 풀이하기</button>
        <button class="btn-link" type="button" id="compat-demo">예시 커플(94년생 × 92년생) 궁합 미리보기</button>
      </form>
    `;

    function runCompat(aIn, bIn) {
      try {
        compatResult = Saju.compatibility(aIn, bIn);
        renderCompat();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch {
        showToast('생년월일을 다시 확인해 주세요');
      }
    }

    $('compat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      runCompat(
        { nickname: $('ca-name').value.trim() || '나', y: +$('ca-y').value, m: +$('ca-m').value, d: +$('ca-d').value, calendar: 'solar', timeKnown: false },
        { nickname: $('cb-name').value.trim() || '상대방', y: +$('cb-y').value, m: +$('cb-m').value, d: +$('cb-d').value, calendar: 'solar', timeKnown: false }
      );
    });
    $('compat-demo').onclick = () =>
      runCompat(
        { nickname: '서연', y: 1994, m: 8, d: 19, calendar: 'solar', timeKnown: false },
        { nickname: '도윤', y: 1992, m: 3, d: 22, calendar: 'solar', timeKnown: false }
      );
  }

  // TAB 3: Today
  function renderToday() {
    const mount = $('view-today');
    const vault = loadVault();
    const activeInput = currentInput || (vault[0] && vault[0].input);
    if (!activeInput) {
      mount.innerHTML = `
        <div class="card card-gold empty-state">
          <div class="es-icon">月</div>
          <div style="font-family:var(--serif);font-size:18px;color:var(--text);margin-bottom:8px">오늘의 일진 운세</div>
          <p>생년월일을 한 번만 입력하면<br>매일 바뀌는 오늘의 일진과 재물 길시를 알려드립니다.</p>
          <button class="btn-primary" id="today-go-input" type="button">내 생년월일 입력하기</button>
        </div>
      `;
      $('today-go-input').onclick = () => switchTab('saju');
      return;
    }
    const d = Saju.readDaily(activeInput);
    mount.innerHTML = `
      <div class="card card-gold oracle-hero">
        <div class="card-eyebrow">${esc(d.dateLabel)} · ${esc(d.todayKo)}(${esc(d.todayGz)})일</div>
        <div class="oracle-dm" style="font-size:26px;margin-top:8px">${esc(activeInput.nickname || '나')}의 <span>오늘 운세</span></div>
        <div style="margin:16px 0">
          <div class="gauge-wrap">
            ${gaugeSvg(d.score, '오늘 지수')}
            <div class="gauge-info"><div class="g-kicker">${esc(d.tag)} · 일간 ${esc(d.dayMaster)}</div><div class="g-title">${esc(d.title)}</div></div>
          </div>
        </div>
        <p class="oracle-body">${esc(d.advice)}</p>
      </div>
      <div class="card">
        <div class="card-head"><div><div class="card-eyebrow">TODAY'S LUCKY</div><div class="card-title">오늘의 길시와 방위</div></div></div>
        <div class="compass-grid">
          <div class="compass-item"><div class="ci-label">황금 시간</div><div class="ci-val">${esc(d.luckyHour)}</div></div>
          <div class="compass-item"><div class="ci-label">오늘의 길방위</div><div class="ci-val">${esc(d.luckyDir)}</div></div>
          <div class="compass-item" style="grid-column:span 2"><div class="ci-label">기운을 돋우는 색상</div><div class="ci-val">${esc(d.luckyColor)}</div></div>
        </div>
      </div>
    `;
  }

  // TAB 4: 12 Zodiacs
  function renderZodiac() {
    const mount = $('view-zodiac');
    const list = Saju.ZODIAC_2027;
    const z = list[selectedZodiacIdx];
    mount.innerHTML = `
      <div class="card-head" style="padding:4px 2px 10px">
        <div><div class="card-eyebrow">12 ZODIACS · 2027 丁未</div><div class="card-title">띠별 2027 정미년 운세</div></div>
      </div>
      <div class="zodiac-grid">
        ${list.map((item, i) => `
          <button type="button" class="z-btn ${i === selectedZodiacIdx ? 'active' : ''}" data-i="${i}">
            <span class="zh">${esc(item.hanja)}</span><span class="zk">${esc(item.zodiac)}</span>
          </button>
        `).join('')}
      </div>
      <div class="card card-gold">
        <div class="card-head">
          <div><div class="card-eyebrow">${esc(z.hanja)} · ${esc(z.zodiac)} · ${esc(z.relation)}</div><div class="card-title">${esc(z.keyword)}</div></div>
          <span class="pill-tag">${esc(z.golden)}</span>
        </div>
        <p style="font-size:14.5px;color:var(--text-soft);line-height:1.72">${esc(z.summary)}</p>
        <div class="habit-box"><strong>2027 핵심 행동 처방 · 주의 시기 ${esc(z.caution)}</strong>${esc(z.tip)}</div>
        <button class="btn-primary" id="z-go-detail" type="button">내 생년월일로 5대 분야 정밀 풀이</button>
      </div>
    `;
    mount.querySelectorAll('.z-btn').forEach((b) =>
      b.addEventListener('click', () => { selectedZodiacIdx = +b.dataset.i; renderZodiac(); })
    );
    $('z-go-detail').onclick = () => { $('saju-result-screen').hidden = true; $('saju-input-screen').hidden = false; switchTab('saju'); };
  }

  // TAB 5: Vault
  function renderVault() {
    const mount = $('view-vault');
    const list = loadVault();
    if (!list.length) {
      mount.innerHTML = `
        <div class="card empty-state">
          <div class="es-icon">藏</div>
          <div style="font-family:var(--serif);font-size:18px;color:var(--text);margin-bottom:8px">저장된 사주가 없습니다</div>
          <p>사주를 한 번 풀이하면 이곳에 자동 보관되어<br>가족·연인·친구의 운세를 언제든 다시 볼 수 있습니다.</p>
          <button class="btn-primary" id="vault-add" type="button">첫 사주 풀이하기</button>
        </div>
      `;
      $('vault-add').onclick = () => switchTab('saju');
      return;
    }
    mount.innerHTML = `
      <div class="card-head" style="padding:4px 2px 10px">
        <div><div class="card-eyebrow">SAJU VAULT</div><div class="card-title">내 사주 보관함 (${list.length})</div></div>
      </div>
      ${list.map((item) => `
        <div class="vault-item">
          <div class="vault-left" data-open="${esc(item.key)}">
            <div class="vault-name">${esc(item.name)}</div>
            <div class="vault-meta">${esc(item.zodiac)} · ${esc(item.dm)} 일간 · 2027 지수 ${item.score}점</div>
          </div>
          <div class="vault-actions">
            <button type="button" class="v-open" data-open="${esc(item.key)}">열기</button>
            <button type="button" class="v-del" data-del="${esc(item.key)}" aria-label="삭제">×</button>
          </div>
        </div>
      `).join('')}
      <p class="privacy-note">모든 보관 기록은 이 기기(브라우저) 안에만 저장됩니다.</p>
    `;
    mount.querySelectorAll('[data-open]').forEach((el) =>
      el.addEventListener('click', () => {
        const found = list.find((x) => x.key === el.dataset.open);
        if (!found) return;
        switchTab('saju');
        runReading(found.input, true);
      })
    );
    mount.querySelectorAll('[data-del]').forEach((el) =>
      el.addEventListener('click', () => removeFromVault(el.dataset.del))
    );
  }

  handleHash();
})();
