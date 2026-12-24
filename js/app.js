/* ================================================================
   서울동북노회장로회 — 화면 코드
   회원: 공지 · 게시판(나눔·기도제목·경조사, 사진·댓글) · 일정(참석 표시) · 회원 명부 · 자료실
   최고관리자: 가입 승인 · 운영자 지정/해제 · 회원 명부 · 백업 + 운영자 권한 전부
   운영자: 공지/일정/자료 등록·수정 · 글·댓글 관리
   ================================================================ */
(function () {
  const C = window.APP_CONFIG;
  const S = window.createStore();
  const $app = document.getElementById('app');
  let me = null, unread = 0, unreadNotices = 0;
  const TODAY = new Date();
  const todayStr = ymd(TODAY);

  /* ---------- 도구 ---------- */
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const kdate = s => { if (!s) return ''; const d = new Date(s.slice(0, 10) + 'T00:00:00'); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})`; };
  const kdt = s => { if (!s) return ''; const d = new Date(s); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const ago = s => {
    const m = (Date.now() - new Date(s).getTime()) / 60000;
    if (m < 1) return '방금'; if (m < 60) return Math.floor(m) + '분 전'; if (m < 1440) return Math.floor(m / 60) + '시간 전';
    if (m < 10080) return Math.floor(m / 1440) + '일 전'; return kdate(s);
  };
  const digits = s => String(s || '').replace(/[^\d]/g, '');
  const telHref = s => 'tel:' + digits(s);
  const smsHref = s => 'sms:' + digits(s);
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const mapHref = addr => { const q = encodeURIComponent(String(addr || '').replace(/^\d{5}\s*/, '')); return isMobile ? 'https://m.map.kakao.com/actions/searchView?q=' + q : 'https://map.kakao.com/link/search/' + q; };
  const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
  const boardName = id => (C.boards.find(b => b.id === id) || {}).name || '';
  const isNew = s => s && (Date.now() - new Date(s).getTime()) < 3 * 864e5;
  const canEdit = item => me && (me.admin || item.uid === me.id);
  /* 권한 두 단계: 최고관리자(앱을 만든 분) = 모든 권한 / 운영자 = 공지·일정·자료 등록과 글 관리 */
  const isOwnerM = m => !!m && (S.mode === 'demo' ? m.id === 'm01' : (m.email || '').toLowerCase() === C.ownerEmail.toLowerCase());
  const isTop = () => !!(me && me.admin && isOwnerM(me));
  const roleName = m => isOwnerM(m) ? '최고관리자' : '운영자';
  const CH = window.CHURCHES;
  /* 교회 → 시찰 */
  const sichalOf = church => { const c = CH.find(x => x[0] === church); return c ? c[4] : '기타'; };
  const SICHALS = C.sichals.concat(['기타']);
  const shortS = s => s.replace(/시찰$/, '');
  /* 시찰별로 묶은 교회 고르기 목록 */
  const churchOptions = sel => C.sichals.map(sc => `<optgroup label="${esc(sc)}">${CH.filter(c => c[4] === sc).map(c => `<option value="${esc(c[0])}" ${c[0] === sel ? 'selected' : ''}>${esc(c[0])}</option>`).join('')}</optgroup>`).join('');
  /* 시찰 고르기 버튼줄 */
  const sichalSeg = cur => `<div class="seg scroll"><button data-sc="" class="${!cur ? 'on' : ''}">전체</button>${C.sichals.map(sc => `<button data-sc="${esc(sc)}" class="${cur === sc ? 'on' : ''}">${esc(shortS(sc))}</button>`).join('')}</div>`;
  const INSTALL_URL = 'https://reau5789-wq.github.io/sdb-elders/install.html';
  const INVITE = `[서울동북노회장로회 앱 안내]\n\n장로님, 평안하십니까.\n우리 서울동북노회 장로회 공지·일정·나눔·회원 명부를 휴대폰에서 보실 수 있는 앱이 생겼습니다.\n\n아래 주소를 눌러 설치 방법대로 따라 해 주세요.\n${INSTALL_URL}\n\n설치가 어려우시면 월례회 때 도와드리겠습니다.`;

  const I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 20a1.9 1.9 0 0 0 3.4 0"/>',
    news: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.8A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>',
    cal: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2a5 5 0 0 1 5.5 5"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>',
    left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
    phone: '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    msg: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    map: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
    church: '<path d="M12 2v5M9.5 4.5h5M5 21V12l7-5 7 5v9"/><path d="M10 21v-4a2 2 0 0 1 4 0v4M3 21h18"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
    play: '<circle cx="12" cy="12" r="10" fill="#e0322b" stroke="none"/><path d="M10 8.2v7.6L16.2 12z" fill="#fff" stroke="none"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 16l-4-4 4-4M6 12h10"/>'
  };
  const ic = (n, s = 22, w = 1.8) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2400);
  }
  function sheet(title, html, onMount) {
    const bg = document.createElement('div'); bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet" role="dialog" aria-label="${esc(title)}"><h3>${esc(title)}</h3>${html}</div>`;
    bg.addEventListener('click', e => { if (e.target === bg) bg.remove(); });
    document.body.appendChild(bg);
    onMount && onMount(bg.querySelector('.sheet'), () => bg.remove());
  }
  function confirmBox(msg, okText = '확인') {
    return new Promise(res => sheet('확인', `<p style="margin:0 0 16px;white-space:pre-wrap">${esc(msg)}</p><div class="btns"><button class="btn line" data-n>취소</button><button class="btn" data-y>${esc(okText)}</button></div>`,
      (el, close) => { el.querySelector('[data-n]').onclick = () => { close(); res(false); }; el.querySelector('[data-y]').onclick = () => { close(); res(true); }; }));
  }
  const go = h => { if (location.hash === h) route(); else location.hash = h; };
  const busy = (btn, on, label) => { if (!btn) return; btn.disabled = on; if (on) { btn._l = btn.innerHTML; btn.textContent = label || '처리 중…'; } else if (btn._l) btn.innerHTML = btn._l; };
  /* 공유: 휴대폰 공유 창(카카오톡 등) → 안 되면 복사 → 그것도 안 되면 직접 복사할 수 있게 보여 줌 */
  const shareText = (title, text) => {
    const manual = () => sheet('공유할 내용', `<p class="small muted" style="margin:0 0 8px">아래 글을 길게 눌러 복사한 뒤 카카오톡에 붙여 넣으세요.</p><textarea class="input" readonly style="min-height:200px">${esc(text)}</textarea><div class="btns"><button class="btn" data-x>닫기</button></div>`, (el, close) => { el.querySelector('[data-x]').onclick = close; el.querySelector('textarea').select(); });
    if (navigator.share) return navigator.share({title, text}).catch(e => { if (e && e.name !== 'AbortError') manual(); });
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('내용을 복사했습니다. 카카오톡에 붙여 넣으세요'), manual);
    else manual();
  };

  /* 사진을 휴대폰에서 줄여서(긴 변 1080px, JPEG) 글자 데이터로 바꿉니다 — Firestore 무료 요금제에 저장하기 위해 */
  function shrinkPhoto(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const tryAt = (size, q) => {
          const r = Math.min(1, size / Math.max(img.width, img.height));
          const c = document.createElement('canvas'); c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
          const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
          const out = c.toDataURL('image/jpeg', q);
          return out.length > 600000 && size > 500 ? tryAt(size - 200, Math.max(.5, q - .08)) : out;
        };
        URL.revokeObjectURL(url); res(tryAt(C.photo.size, C.photo.quality));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('사진을 열 수 없습니다')); };
      img.src = url;
    });
  }

  /* ---------- 앱으로 열기 안내 ----------
     휴대폰 인터넷(웹)으로 열었을 때, 승인된 회원에게 설치된 앱으로 옮겨 가도록 안내합니다.
     웹 화면이 설치된 앱을 스스로 열 수는 없어서(휴대폰 보안), 한 번에 설치하거나 아이콘을 누르도록 돕습니다. */
  const UA = navigator.userAgent;
  const IS_IOS = /iPhone|iPad|iPod/i.test(UA) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(UA));
  const IS_PHONE = IS_IOS || /Android/i.test(UA);
  const IS_KAKAO = /KAKAOTALK/i.test(UA);
  const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let installEvt = null, justInstalled = false;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
  window.addEventListener('appinstalled', () => { justInstalled = true; installEvt = null; });
  /* 앱 설치: 휴대폰이 허락하면 버튼 한 번으로 설치 창을 띄우고, 아니면 짧은 설치 안내로 갑니다 */
  document.addEventListener('click', async e => {
    if (!e.target.closest('[data-putapp]')) return;
    if (!installEvt) { location.href = 'install.html'; return; }
    installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null;
    if (r.outcome === 'accepted') toast('바탕화면에 앱을 놓았습니다. 바탕화면의 아이콘을 눌러 여세요.');
  });
  const GATE_SKIP = 'app_gate_skip';
  const needAppGate = () => IS_PHONE && !isStandalone() && !(() => { try { return sessionStorage.getItem(GATE_SKIP); } catch (e) { return false; } })();
  async function viewUseApp() {
    let installed = justInstalled;
    try { if (!installed && navigator.getInstalledRelatedApps) installed = (await navigator.getInstalledRelatedApps()).length > 0; } catch (e) {}
    const appIcon = `<b>${esc(C.appName)}</b> 아이콘`;
    let main;
    if (IS_KAKAO) main = `<p>지금은 <b>카카오톡 안</b>에서 보고 계십니다. 아래 버튼을 눌러 인터넷 앱으로 연 다음, 앱을 설치해 주세요.</p>
        <a class="btn" href="kakaotalk://web/openExternal?url=${encodeURIComponent(location.href.split('#')[0] + 'install.html')}">인터넷 앱으로 열기</a>`;
    else if (installed) main = `<p>휴대폰에 앱이 <b>이미 설치되어 있습니다.</b></p>
        <p>이 인터넷 화면은 닫으시고, 휴대폰 바탕화면의 ${appIcon}을 눌러 앱으로 여세요.${IS_IOS ? '' : ' 로그인은 그대로 되어 있습니다.'}</p>
        ${IS_IOS ? '' : `<div class="note small">크롬 오른쪽 위 <b>⋮</b> 메뉴에 <b>'앱에서 열기'</b>가 보이면 그것을 눌러도 바로 앱으로 넘어갑니다.</div>`}`;
    else if (installEvt) main = `<p>아래 버튼을 누르고 <b>[설치]</b>를 누르시면 휴대폰에 앱이 생깁니다.</p>
        <button class="btn" data-install>📲 앱 설치</button>
        <p class="small muted" style="margin-top:10px">설치가 끝나면 바탕화면의 ${appIcon}을 눌러 여세요. 로그인은 그대로 되어 있습니다.</p>`;
    else if (IS_IOS) main = `<ol class="steps">
          <li>꼭 <b>사파리(Safari)</b>에서 이 화면을 엽니다.</li>
          <li>아래쪽 가운데 <b>공유 □↑</b> 버튼을 누릅니다.</li>
          <li><b>홈 화면에 추가</b> → 오른쪽 위 <b>추가</b>를 누릅니다.</li>
          <li>바탕화면의 ${appIcon}을 눌러 열고, <b>같은 방법으로 한 번 더 로그인</b>하시면 됩니다.</li></ol>`;
    else main = `<p>크롬 오른쪽 위 <b>⋮</b> 메뉴에서 <b>'홈 화면에 추가'</b> 또는 <b>'앱 설치'</b>를 누르세요. (삼성 인터넷은 아래쪽 <b>≡</b> → <b>현재 페이지 추가 › 홈 화면</b>)</p>
        <button class="btn line" data-putapp>앱 설치</button>`;
    $app.innerHTML = `
      <div class="welcome">
        <div style="font-size:44px;line-height:1;text-align:center">🎉</div>
        <h1>${esc(me.name)} 장로님, 환영합니다</h1>
        <p class="sub">가입이 승인되었습니다. 이제 <b>휴대폰 앱</b>으로 편하게 쓰세요.</p>
        <div class="card gate">${main}</div>
        <div class="tinylink" style="margin-top:14px"><button data-web style="font-size:14px;color:#7a8596">이번에는 인터넷 화면으로 볼게요</button></div>
      </div>`;
    const ins = $app.querySelector('[data-install]');
    if (ins) ins.onclick = async () => {
      installEvt.prompt();
      const r = await installEvt.userChoice; installEvt = null;
      if (r.outcome === 'accepted') { justInstalled = true; toast('설치되었습니다'); }
      viewUseApp();
    };
    $app.querySelector('[data-web]').onclick = () => { try { sessionStorage.setItem(GATE_SKIP, '1'); } catch (e) {} route(); };
  }

  /* ---------- 관리자 푸시 알림 (ntfy) ----------
     개인정보(이름·연락처)는 보내지 않고 '새 가입 신청이 있다'는 사실만 보냅니다. */
  function pushAdmin(title, message) {
    const t = C.adminPush && C.adminPush.ntfyTopic;
    if (!t || S.mode !== 'live') return Promise.resolve();
    return fetch('https://ntfy.sh/', {method: 'POST', body: JSON.stringify({
      topic: t, title, message, tags: ['bell'], priority: 4, click: C.appUrl + '#admin/members'
    })}).catch(() => {});
  }
  /* 승인 문자: 휴대폰 문자 앱을 내용이 채워진 채로 엽니다 (관리자가 [보내기]만 누르면 됨) */
  function approvalSmsHref(m) {
    const body = `[${C.appName}] ${m.name} 장로님, 앱 가입이 승인되었습니다. 이제 앱을 열어 공지·일정·나눔을 보실 수 있습니다.\n앱 열기: ${C.appUrl}\n설치 방법: ${C.appUrl}install.html`;
    return 'sms:' + digits(m.phone) + (IS_IOS ? '&' : '?') + 'body=' + encodeURIComponent(body);
  }
  function smsSheet(m) {
    sheet('승인했습니다 ✅', `
      <p style="margin:0 0 6px"><b>${esc(m.name)} 장로님</b>께 승인 소식을 문자로 알려 드릴까요?</p>
      <p class="small muted" style="margin:0 0 14px">아래 버튼을 누르면 문자 앱이 내용이 채워진 채로 열립니다. <b>[보내기]</b>만 누르시면 됩니다.</p>
      ${m.phone ? `<a class="btn" href="${approvalSmsHref(m)}" data-x>${ic('msg', 20)} 문자로 알리기</a>` : '<div class="note gold">휴대폰 번호가 없어 문자를 보낼 수 없습니다.</div>'}
      <div class="btns"><button class="btn line sm" data-x>나중에</button></div>`,
      (el, close) => el.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', () => setTimeout(close, 300))));
  }

  /* ---------- 틀 ---------- */
  function frame({title, sub, back, tab, body, noTabs, fab, center}) {
    const tabs = [['home', '홈', 'home'], ['notices', '공지', 'news'], ['board', '게시판', 'chat'], ['calendar', '일정', 'cal'], ['members', '회원', 'people'], ['more', '더보기', 'more']];
    return `
      <header class="topbar${center ? ' center' : ''}">
        ${back ? `<button class="back" data-back aria-label="뒤로">${ic('back', 26, 2.2)}</button>` : center ? '<span class="sp" aria-hidden="true"></span>' : ''}
        ${center ? `<h1><img class="tlogo" src="icons/logo.png" alt=""><span class="tt"><span>${esc(title)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</span></h1>` : `<h1>${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</h1>`}
        <button class="iconbtn" data-go="#alerts" aria-label="알림">${ic('bell', 22)}${unread ? `<span class="dot">${unread > 9 ? '9+' : unread}</span>` : ''}</button>
      </header>
      ${S.mode === 'demo' ? `<div class="demo-band">체험판 · 입력한 내용은 이 휴대폰에만 저장됩니다 · 이름·연락처는 예시입니다</div>` : ''}
      <main class="${noTabs ? 'noTabs' : ''}">${body}</main>
      ${fab || ''}
      ${noTabs ? '' : `<nav class="tabs"><div class="wrap">${tabs.map(([k, l, i]) =>
        `<button class="${tab === k ? 'on' : ''}" data-go="#${k}">${ic(i, 24, tab === k ? 2.1 : 1.8)}<span>${l}</span>${k === 'notices' && unreadNotices ? `<span class="badge">${unreadNotices > 9 ? '9+' : unreadNotices}</span>` : ''}</button>`).join('')}</div></nav>`}`;
  }
  function bindCommon() {
    $app.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); go(b.dataset.go); }));
    const bk = $app.querySelector('[data-back]'); if (bk) bk.onclick = () => history.length > 1 ? history.back() : go('#home');
  }
  async function refreshBadges() {
    const [ns, notices, read] = await Promise.all([S.listNotifications(), S.listNotices(), S.readIds()]);
    unread = ns.filter(n => !n.read).length;
    unreadNotices = notices.filter(n => isNew(n.createdAt) && !read.includes(n.id)).length;
  }

  function logo(s) { return `<img class="biglogo" src="icons/logo.png" alt="서울동북노회장로회 로고" style="width:${s}px">`; }

  /* ---------- 첫 화면 · 가입 ---------- */
  function viewWelcome() {
    $app.innerHTML = `
      <div class="welcome">
        ${logo(132)}
        <h1>${esc(C.appName)}</h1>
        <p class="sub" style="margin-bottom:12px">${esc(C.fullName)}</p>
        <p class="verse">보라 형제가 연합하여 동거함이 어찌 그리 선하고 아름다운고<b>시편 133:1</b></p>
        <div class="card">
          ${S.mode === 'live' ? `
            <button class="btn google" data-login="google">구글 계정으로 로그인</button>
            ${C.login.kakao ? `<div class="btns"><button class="btn kakao" data-login="kakao">카카오 계정으로 로그인</button></div>` : ''}
            <div class="or"><span>또는 이메일로</span></div>
            <form id="lf">
              <div class="field"><input class="input" name="email" type="email" inputmode="email" autocomplete="username" placeholder="이메일" required></div>
              <div class="field"><input class="input" name="pw" type="password" autocomplete="current-password" placeholder="비밀번호" required></div>
              <button class="btn" type="submit">로그인</button>
            </form>
            <div style="text-align:right;margin-top:8px"><button class="linkbtn" data-reset-pw>비밀번호를 잊으셨나요?</button></div>
            <div style="border-top:1px solid var(--line);margin:18px 0 14px"></div>
            <p class="small muted" style="margin:0 0 10px">처음 오셨나요? 가입 신청 후 관리자 승인을 받으면 이용하실 수 있습니다.</p>
            <button class="btn line" data-join>이메일로 회원가입</button>` : `
            <h2 class="sec" style="margin-top:0">체험판으로 둘러보기</h2>
            <p class="small muted" style="margin:0 0 14px">실제 운영 전 화면을 미리 보실 수 있습니다. 글쓰기·사진·댓글·참석 표시 모두 직접 해 보세요.</p>
            <button class="btn" data-demo="member">회원(장로님)으로 체험</button>
            <div class="btns"><button class="btn soft" data-demo="admin">관리자로 체험</button></div>
            <div style="border-top:1px solid var(--line);margin:18px 0 14px"></div>
            <button class="btn line sm" style="width:100%" data-signup>가입 신청 화면 보기</button>`}
        </div>
        ${window.matchMedia('(display-mode: standalone)').matches || navigator.standalone ? '' : `<div class="btns"><button class="btn line" data-putapp>📲 앱 설치</button></div>`}
        <div class="foot">${esc(C.fullName)}<br>${esc(C.copyright)}</div>
      </div>`;
    const lf = $app.querySelector('#lf');
    if (lf) lf.onsubmit = async e => {
      e.preventDefault(); const b = lf.querySelector('button'); busy(b, true, '로그인 중…');
      try { me = await S.emailSignIn(lf.email.value.trim(), lf.pw.value); await route(); } catch (err) { toast(authMsg(err)); busy(b, false); }
    };
    const rp = $app.querySelector('[data-reset-pw]');
    if (rp) rp.onclick = async () => {
      const email = lf.email.value.trim(); if (!email) return toast('위 칸에 가입한 이메일을 먼저 적어 주세요');
      try { await S.resetPassword(email); toast('비밀번호 재설정 메일을 보냈습니다'); } catch (err) { toast(authMsg(err)); }
    };
    $app.querySelectorAll('[data-login]').forEach(b => b.onclick = () => doLogin(b.dataset.login, b));
    const jn = $app.querySelector('[data-join]'); if (jn) jn.onclick = viewJoin;
    const su = $app.querySelector('[data-signup]'); if (su) su.onclick = viewSignup;
    $app.querySelectorAll('[data-demo]').forEach(b => b.onclick = async () => { me = await S.demoLogin(b.dataset.demo); location.hash = '#home'; route(); });
  }
  function authMsg(e) {
    return ({
      'auth/popup-closed-by-user': '로그인 창이 닫혔습니다. 다시 눌러 주세요.',
      'auth/cancelled-popup-request': '로그인 창이 닫혔습니다. 다시 눌러 주세요.',
      'auth/popup-blocked': '팝업이 막혀 있습니다. 팝업을 허용해 주세요.',
      'auth/operation-not-allowed': '이 로그인 방법이 아직 준비되지 않았습니다.',
      'auth/unauthorized-domain': '로그인이 허용되지 않은 주소입니다. 관리자에게 알려 주세요.',
      'auth/network-request-failed': '인터넷 연결을 확인해 주세요.',
      'auth/invalid-email': '이메일 형식이 올바르지 않습니다.',
      'auth/invalid-credential': '이메일 또는 비밀번호가 맞지 않습니다.',
      'auth/invalid-login-credentials': '이메일 또는 비밀번호가 맞지 않습니다.',
      'auth/wrong-password': '이메일 또는 비밀번호가 맞지 않습니다.',
      'auth/user-not-found': '가입되지 않은 이메일입니다.',
      'auth/email-already-in-use': '이미 가입된 이메일입니다. 로그인해 주세요.',
      'auth/weak-password': '비밀번호는 6자 이상으로 해 주세요.',
      'auth/too-many-requests': '시도가 너무 많습니다. 잠시 후 다시 해 주세요.'
    })[e.code] || ('처리하지 못했습니다: ' + (e.code || e.message));
  }
  function viewJoin() {
    $app.innerHTML = frame({title: '회원가입', sub: C.appName, back: true, noTabs: true, body: `
      <div class="note" style="margin:0 0 16px">① 로그인 계정을 만들고 ② 교회·성함을 적어 가입 신청을 하시면, 관리자가 확인 후 승인해 드립니다.</div>
      <form id="jf">
        <div class="field"><label>이메일<em>*</em></label><input class="input" name="email" type="email" inputmode="email" autocomplete="email" required placeholder="예) name@naver.com"></div>
        <div class="field"><label>비밀번호<em>*</em></label><input class="input" name="pw" type="password" autocomplete="new-password" minlength="6" required placeholder="6자 이상"></div>
        <div class="field"><label>비밀번호 확인<em>*</em></label><input class="input" name="pw2" type="password" autocomplete="new-password" minlength="6" required></div>
        <button class="btn" type="submit">다음 (가입 정보 입력)</button>
      </form>`});
    bindCommon();
    $app.querySelector('[data-back]').onclick = viewWelcome;
    const f = $app.querySelector('#jf');
    f.onsubmit = async e => {
      e.preventDefault(); if (f.pw.value !== f.pw2.value) return toast('비밀번호가 서로 다릅니다');
      const b = f.querySelector('button'); busy(b, true, '계정 만드는 중…');
      try { me = await S.emailSignUp(f.email.value.trim(), f.pw.value); if (me) await route(); else viewSignup(); } catch (err) { toast(authMsg(err)); busy(b, false); }
    };
  }
  async function doLogin(kind, btn) {
    busy(btn, true, '로그인 중…');
    try { me = await S.socialSignIn(kind); if (me) await route(); else viewSignup(); }
    catch (e) {
      console.error(e); busy(btn, false);
      const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
      const quiet = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code);
      toast(ios && !quiet ? '아이폰에서 이 로그인이 막혔습니다. 아래 이메일로 로그인하시거나, Safari(사파리)에서 앱 주소를 열어 로그인해 주세요.' : authMsg(e));
    }
  }
  function viewSignup() {
    $app.innerHTML = frame({title: '가입 신청', sub: C.appName, back: true, noTabs: true, body: `
      <div class="note" style="margin:0 0 16px">이 앱은 ${esc(C.fullName)} 회원 전용입니다. 관리자가 확인 후 승인해 드립니다.</div>
      <form id="f">
        <div class="field"><label>소속 교회<em>*</em></label>
          <select class="input" name="church" required><option value="">교회를 골라 주세요</option>${churchOptions('')}<option value="_etc">목록에 없음 (직접 입력)</option></select></div>
        <div class="field" id="etc" hidden><label>교회 이름<em>*</em></label><input class="input" name="churchEtc" placeholder="교회 이름 ('교회'는 빼고)"></div>
        <div class="two">
          <div class="field"><label>성함<em>*</em></label><input class="input" name="name" required autocomplete="name" value="${esc(S.authName())}"></div>
          <div class="field"><label>구분<em>*</em></label><select class="input" name="type">${C.elderTypes.map(t => `<option>${t}</option>`).join('')}</select></div>
        </div>
        <div class="field"><label>휴대폰 번호<em>*</em></label><input class="input" name="phone" type="tel" inputmode="tel" required placeholder="010-0000-0000" autocomplete="tel"></div>
        <label class="check"><input type="checkbox" name="agree" required><span class="small">장로회 운영을 위해 성함·교회·구분·휴대폰 번호와 로그인 이메일을 수집하고, 승인된 회원끼리 명부로 볼 수 있게 하는 데 동의합니다. 정보는 Google Firebase(국외 서버)에서 처리됩니다. <a href="privacy.html" target="_blank">개인정보처리방침</a></span></label>
        <button class="btn" type="submit">가입 신청</button>
      </form>`});
    bindCommon();
    const f = $app.querySelector('#f');
    f.church.onchange = () => { const on = f.church.value === '_etc'; $app.querySelector('#etc').hidden = !on; f.churchEtc.required = on; };
    $app.querySelector('[data-back]').onclick = async () => { if (S.mode === 'live') await S.logout(); me = null; viewWelcome(); };
    f.onsubmit = async e => {
      e.preventDefault();
      if (digits(f.phone.value).length < 10) return toast('휴대폰 번호를 확인해 주세요');
      const church = f.church.value === '_etc' ? f.churchEtc.value.trim().replace(/교회$/, '') : f.church.value;
      me = await S.signup({church, name: f.name.value.trim(), type: f.type.value, phone: f.phone.value.trim()});
      if (me.status === 'pending') pushAdmin(`${C.appName} 새 가입 신청`, '새 가입 신청이 들어왔습니다. 눌러서 승인해 주세요.');
      if (me.status === 'approved') toast('관리자로 가입되었습니다');
      route();
    };
  }
  let pendTimer = null;
  function watchApproval() {
    clearInterval(pendTimer);
    pendTimer = setInterval(async () => {
      if (!me || me.status === 'approved' || !document.querySelector('[data-r]')) return clearInterval(pendTimer);
      if (document.hidden) return;
      const m = await S.refreshMe().catch(() => null);
      if (m && m.status === 'approved') { clearInterval(pendTimer); me = m; toast('가입이 승인되었습니다'); location.hash = '#home'; route(); }
    }, 15000);
  }
  function viewPending() {
    watchApproval();
    $app.innerHTML = `
      <div class="welcome">
        ${logo(96)}
        <h1>승인을 기다리고 있습니다</h1>
        <p class="sub">${esc(me.church)}교회 ${esc(me.name)} 장로님</p>
        <div class="card">
          <p style="margin:0 0 16px">${me.status === 'rejected' ? '가입 신청이 반려되었습니다. 관리자에게 문의해 주세요.' : '관리자가 확인하고 있습니다. 승인되면 <b>문자로 알려 드리고</b>, 이 화면도 저절로 넘어갑니다. 화면을 닫으셨다가 나중에 다시 여셔도 됩니다.'}</p>
          <button class="btn" data-r>승인 여부 다시 확인</button>
          ${S.mode === 'demo' ? `<div class="note gold">체험판: 관리자 화면으로 들어가 방금 신청을 직접 승인해 보실 수 있습니다.</div><div class="btns"><button class="btn soft" data-admin>관리자로 승인해 보기</button></div>` : ''}
          <div class="btns">${S.mode === 'live' ? `<button class="btn line sm" data-logout>다른 계정으로</button>` : ''}<button class="btn danger sm" data-cancel>신청 취소</button></div>
        </div>
      </div>`;
    $app.querySelector('[data-r]').onclick = async () => { me = await S.refreshMe(); if (me && me.status === 'approved') { toast('승인되었습니다'); go('#home'); } else toast('아직 승인 전입니다'); route(); };
    const a = $app.querySelector('[data-admin]'); if (a) a.onclick = async () => { me = await S.demoLogin('admin'); location.hash = '#admin/members'; route(); };
    $app.querySelector('[data-cancel]').onclick = async () => { if (await confirmBox('가입 신청을 취소할까요?', '취소하기')) { await S.withdraw(); me = null; route(); } };
    const lo = $app.querySelector('[data-logout]'); if (lo) lo.onclick = async () => { await S.logout(); me = null; route(); };
  }

  /* ---------- 홈 ---------- */
  async function viewHome() {
    const [notices, events, posts, read, pend] = await Promise.all([S.listNotices(), S.listEvents(), S.listPosts('', 5), S.readIds(), isTop() ? S.listMembers('pending') : []]);
    const next = events.filter(e => e.date >= todayStr)[0];
    const my = next && (next.attend || {})[me.id];
    $app.innerHTML = frame({title: C.appName, sub: '대한예수교장로회 서울동북노회', tab: 'home', center: true, body: `
      <div class="hello">
        <div class="who">${esc(me.name)} 장로님, 평안하십니까</div>
        <div class="ch">${esc(me.church)}교회${me.office ? ' · ' + esc(me.office) : ''}</div>
      </div>
      ${me.admin ? `<button class="adminbar" data-go="#admin">${ic('shield', 26)}<span class="grow"><b>${roleName(me)}</b><span class="small">${pend.length ? `가입 승인 대기 ${pend.length}명 · ` : ''}공지·일정·자료 등록${isTop() ? ' · 회원 관리' : ''}</span></span>${ic('chev', 20)}</button>` : ''}
      <h2 class="sec">공지 <a href="#notices">전체 보기</a></h2>
      <div class="list">${notices.slice(0, 3).map(n => noticeRow(n, read)).join('') || '<div class="empty">공지가 없습니다</div>'}</div>
      <h2 class="sec">게시판 새 글 <a href="#board">전체 보기</a></h2>
      <div class="list">${posts.slice(0, 4).map(p => postRow(p, read)).join('') || '<div class="empty">아직 글이 없습니다</div>'}</div>
      ${next ? `<h2 class="sec">다음 모임 <a href="#calendar">일정 보기</a></h2>${eventCard(next)}` : ''}
      <h2 class="sec">바로가기</h2>
      <div class="quick" style="margin-top:0">
        <button data-go="#write"><span class="ic">${ic('pen')}</span><b>글쓰기</b><span>나눔·기도제목·경조사</span></button>
        <button data-go="#members"><span class="ic">${ic('people')}</span><b>회원 명부</b><span>전화·문자 바로 하기</span></button>
        <button data-go="#files"><span class="ic gold">${ic('folder')}</span><b>자료실</b><span>회칙·회의록·회비</span></button>
        <button data-go="#churches"><span class="ic gold">${ic('church')}</span><b>소속교회</b><span>${CH.length}개 교회 · 길찾기</span></button>
        <button data-go="#youtube"><span class="ic red">${ic('play', 30)}</span><b>유튜브 설교</b><span>노회 목사님들의 설교 말씀</span></button>
        <button data-invite><span class="ic">${ic('share')}</span><b>앱 설치 안내 공유</b><span>다른 장로님께 설치 방법 보내기</span></button>
      </div>
    `});
    bindCommon(); bindAttend(events, viewHome);
    $app.querySelector('[data-invite]').onclick = () => shareText(C.appName + ' 앱 설치 안내', INVITE);
  }
  function noticeRow(n, read) {
    const nw = isNew(n.createdAt) && !read.includes(n.id);
    return `<a class="row ${nw ? 'unread' : ''}" href="#notice/${n.id}"><span class="grow"><span class="t">${n.pinned ? '<span class="pill gold">필독</span> ' : ''}${n.urgent ? '<span class="pill bad">긴급</span> ' : ''}${esc(n.title)}</span><span class="s">${kdate(n.createdAt)}</span></span><span class="chev">${ic('chev', 18)}</span></a>`;
  }
  function postRow(p, read) {
    const nw = isNew(p.createdAt) && !read.includes(p.id);
    return `<a class="row ${nw ? 'unread' : ''}" href="#post/${p.id}"><span class="grow"><span class="t"><span class="pill navy">${esc(boardName(p.cat))}</span> ${esc(p.title)}</span><span class="s">${esc(p.name)} · ${esc(p.church)} · ${ago(p.createdAt)}${p.photoCount ? ' · 사진 ' + p.photoCount : ''}${p.commentCount ? ' · 댓글 ' + p.commentCount : ''}</span></span><span class="chev">${ic('chev', 18)}</span></a>`;
  }

  /* ---------- 공지 ---------- */
  async function viewNotices() {
    const [all, read] = await Promise.all([S.listNotices(), S.readIds()]);
    $app.innerHTML = frame({title: '공지', sub: C.appName, tab: 'notices', body: `
      <div class="list">${all.map(n => noticeRow(n, read)).join('') || '<div class="empty">공지가 없습니다</div>'}</div>`,
      fab: me.admin ? `<button class="btn fab" data-go="#admin/notice">${ic('plus', 22)} 공지 쓰기</button>` : ''});
    bindCommon();
  }
  async function viewNotice(id) {
    const n = (await S.listNotices()).find(x => x.id === id); if (!n) return go('#notices');
    await S.markRead(id); await refreshBadges();
    $app.innerHTML = frame({title: '공지', back: true, tab: 'notices', body: `
      <div class="card article">
        ${n.pinned ? '<span class="pill gold">필독</span> ' : ''}${n.urgent ? '<span class="pill bad">긴급</span>' : ''}
        <h3>${esc(n.title)}</h3>
        <div class="meta">${kdate(n.createdAt)} · 관리자${n.updatedAt ? ' · 수정됨' : ''}</div>
        <div class="body">${esc(n.body)}</div>
        ${safeUrl(n.link) ? `<div class="btns"><a class="btn soft" href="${esc(n.link)}" target="_blank" rel="noopener">${ic('ext', 18)} 첨부 자료 열기</a></div>` : ''}
      </div>
      <div class="btns"><button class="btn line" data-share>${ic('share', 18)} 공유</button></div>
      ${me.admin ? `<div class="btns"><button class="btn soft" data-edit>${ic('pen', 18)} 수정</button><button class="btn danger" data-del>삭제</button></div>` : ''}`});
    bindCommon();
    $app.querySelector('[data-share]').onclick = () => shareText(n.title, `[${C.appName}] ${n.title}\n\n${n.body}`);
    const ed = $app.querySelector('[data-edit]'); if (ed) ed.onclick = () => go('#noticeedit/' + id);
    const del = $app.querySelector('[data-del]');
    if (del) del.onclick = async () => { if (await confirmBox('이 공지를 삭제할까요?', '삭제')) { await S.deleteNotice(id); toast('삭제했습니다'); go('#notices'); } };
  }

  async function viewNoticeEdit(id) {
    if (!me.admin) return go('#notices');
    const n = (await S.listNotices()).find(x => x.id === id); if (!n) return go('#notices');
    $app.innerHTML = frame({title: '공지 수정', back: true, tab: 'notices', body: `<form id="f">
        <div class="field"><label>제목<em>*</em></label><input class="input" name="title" required maxlength="60" value="${esc(n.title)}"></div>
        <div class="field"><label>내용<em>*</em></label><textarea class="input" name="body" required style="min-height:200px">${esc(n.body)}</textarea></div>
        <div class="field"><label>첨부 자료 주소 (선택)</label><input class="input" name="link" type="url" value="${esc(n.link || '')}" placeholder="구글 드라이브 링크 등"></div>
        <label class="check"><input type="checkbox" name="pinned" ${n.pinned ? 'checked' : ''}><span>필독 공지로 맨 위에 고정</span></label>
        <label class="check"><input type="checkbox" name="urgent" ${n.urgent ? 'checked' : ''}><span>긴급 공지 표시</span></label>
        <div class="hint" style="margin-bottom:12px">수정해도 회원들에게 알림이 다시 가지는 않습니다.</div>
        <button class="btn" type="submit">수정 완료</button></form>`});
    bindCommon();
    const f = $app.querySelector('#f');
    f.onsubmit = async e => {
      e.preventDefault(); const b = f.querySelector('button[type=submit]'); busy(b, true, '저장 중…');
      try {
        await S.updateNotice(id, {title: f.title.value.trim(), body: f.body.value.trim(), link: safeUrl(f.link.value.trim()), pinned: f.pinned.checked, urgent: f.urgent.checked});
        toast('공지를 수정했습니다'); location.replace('#notice/' + id);
      } catch (err) { console.error(err); toast('저장하지 못했습니다'); busy(b, false); }
    };
  }

  /* ---------- 게시판 ---------- */
  let boardTab = '';
  async function viewBoard() {
    const [posts, read] = await Promise.all([S.listPosts(boardTab), S.readIds()]);
    $app.innerHTML = frame({title: '게시판', sub: '나눔 · 기도제목 · 경조사', tab: 'board', body: `
      <div class="seg"><button data-t="" class="${!boardTab ? 'on' : ''}">전체</button>${C.boards.map(b => `<button data-t="${b.id}" class="${boardTab === b.id ? 'on' : ''}">${b.name}</button>`).join('')}</div>
      <div class="list">${posts.map(p => postRow(p, read)).join('') || '<div class="empty">아직 글이 없습니다. 첫 글을 남겨 주세요.</div>'}</div>`,
      fab: `<button class="btn fab" data-go="#write">${ic('pen', 22)} 글쓰기</button>`});
    bindCommon();
    $app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { boardTab = b.dataset.t; viewBoard(); });
  }
  async function viewPost(id) {
    const p = await S.getPost(id); if (!p) { toast('삭제된 글입니다'); return go('#board'); }
    const [photos, cmts] = await Promise.all([S.getPhotos(p), S.listComments(id)]);
    await S.markRead(id);
    $app.innerHTML = frame({title: boardName(p.cat), sub: '게시판', back: true, tab: 'board', body: `
      <div class="card article post">
        <div class="who"><span class="avatar">${esc(p.name.slice(0, 1))}</span><span class="grow"><b>${esc(p.name)} 장로</b><div class="small muted">${esc(p.church)}교회 · ${kdt(p.createdAt)}${p.updatedAt ? ' (수정됨)' : ''}</div></span></div>
        <h3>${esc(p.title)}</h3>
        <div class="body">${esc(p.body)}</div>
        ${photos.length ? `<div class="photos">${photos.map(src => `<img src="${src}" alt="첨부 사진" loading="lazy">`).join('')}</div>` : ''}
      </div>
      <div class="btns"><button class="btn line sm" data-share>${ic('share', 18)} 공유</button>${canEdit(p) ? `<button class="btn soft sm" data-edit>수정</button><button class="btn danger sm" data-del>삭제</button>` : ''}</div>
      <h2 class="sec">댓글 ${cmts.length}</h2>
      <div class="card">
        ${cmts.map(c => `<div class="cmt"><div class="h"><span><b>${esc(c.name)}</b> · ${esc(c.church)} · ${ago(c.createdAt)}</span>${canEdit(c) ? `<span>${c.uid === me.id ? `<button class="linkbtn" data-edc="${c.id}">수정</button> · ` : ''}<button class="linkbtn" data-delc="${c.id}">삭제</button></span>` : ''}</div><div class="b">${esc(c.body)}${c.updatedAt ? ' <span class="muted small">(수정됨)</span>' : ''}</div></div>`).join('') || '<div class="muted small">첫 댓글을 남겨 주세요</div>'}
        <form id="cf" style="margin-top:14px"><textarea class="input" name="body" style="min-height:70px" placeholder="${p.cat === 'prayer' ? '예) 함께 기도하겠습니다' : '댓글을 적어 주세요'}" required maxlength="1000"></textarea>
        <div class="btns"><button class="btn" type="submit">댓글 남기기</button></div></form>
      </div>`});
    bindCommon();
    $app.querySelector('[data-share]').onclick = () => shareText(p.title, `[${C.appName} ${boardName(p.cat)}] ${p.title}\n${p.name} 장로 (${p.church})\n\n${p.body}`);
    const ed = $app.querySelector('[data-edit]'); if (ed) ed.onclick = () => go('#write/' + id);
    const del = $app.querySelector('[data-del]');
    if (del) del.onclick = async () => { if (await confirmBox('이 글을 삭제할까요? 사진과 댓글도 함께 지워집니다.', '삭제')) { await S.deletePost(id); toast('삭제했습니다'); go('#board'); } };
    $app.querySelectorAll('[data-edc]').forEach(b => b.onclick = () => {
      const c = cmts.find(x => x.id === b.dataset.edc);
      sheet('댓글 수정', `<form id="ef"><textarea class="input" name="body" required maxlength="1000" style="min-height:120px">${esc(c.body)}</textarea><div class="btns"><button class="btn" type="submit">수정 완료</button></div></form>`, (el, close) => {
        const ef = el.querySelector('#ef');
        ef.onsubmit = async e => { e.preventDefault(); await S.updateComment(c, ef.body.value.trim()); close(); toast('댓글을 수정했습니다'); viewPost(id); };
      });
    });
    $app.querySelectorAll('[data-delc]').forEach(b => b.onclick = async () => { if (await confirmBox('댓글을 삭제할까요?', '삭제')) { await S.deleteComment(cmts.find(c => c.id === b.dataset.delc)); viewPost(id); } });
    const cf = $app.querySelector('#cf');
    cf.onsubmit = async e => {
      e.preventDefault(); const b = cf.querySelector('button'); busy(b, true, '올리는 중…');
      try { await S.addComment(id, cf.body.value.trim()); viewPost(id); } catch (err) { toast('올리지 못했습니다'); busy(b, false); }
    };
  }
  async function viewWrite(id) {
    const old = id ? await S.getPost(id) : null;
    if (id && (!old || !canEdit(old))) return go('#board');
    let photos = old && old.photoCount ? await S.getPhotos(old) : [], photosChanged = false;
    const draw = () => {
      $app.querySelector('#thumbs').innerHTML = photos.map((src, i) => `<div><img src="${src}" alt=""><button type="button" data-rm="${i}" aria-label="사진 빼기">×</button></div>`).join('');
      $app.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { photos.splice(+b.dataset.rm, 1); photosChanged = true; draw(); });
      const pb = $app.querySelector('[data-pick]'); if (pb) pb.disabled = photos.length >= C.photo.max;
    };
    $app.innerHTML = frame({title: old ? '글 수정' : '글쓰기', sub: '게시판', back: true, tab: 'board', body: `
      <form id="f">
        <div class="field"><label>분류</label><div class="seg" style="margin:0">${C.boards.map(b => `<button type="button" data-cat="${b.id}">${b.name}</button>`).join('')}</div></div>
        <div class="field"><label>제목<em>*</em></label><input class="input" name="title" required maxlength="60" value="${esc(old ? old.title : '')}"></div>
        <div class="field"><label>내용<em>*</em></label><textarea class="input" name="body" required style="min-height:180px" maxlength="5000">${esc(old ? old.body : '')}</textarea></div>
        <div class="field"><label>사진 (최대 ${C.photo.max}장)${old ? ' — × 를 누르면 빠집니다' : ''}</label>
          <input type="file" accept="image/*" multiple hidden id="pf">
          <button type="button" class="btn soft" data-pick>${ic('camera', 20)} 사진 고르기</button>
          <div class="thumbs" id="thumbs"></div>
          <div class="hint">사진은 휴대폰에서 알맞은 크기로 줄여서 올라갑니다.</div></div>
        <button class="btn" type="submit">${old ? '수정 완료' : '올리기'}</button>
      </form>`});
    bindCommon();
    const f = $app.querySelector('#f');
    let cat = old ? old.cat : (boardTab || 'share');
    const setCat = () => f.querySelectorAll('[data-cat]').forEach(b => b.classList.toggle('on', b.dataset.cat === cat));
    /* 경조사 양식: 경조사로 들어오거나 경조사를 고르면 내용 칸에 넣고, 다른 분류로 바꾸면 손대지 않은 양식은 지웁니다 */
    const TPL = '· 내용:\n· 일시:\n· 장소:\n· 연락처:';
    const applyTpl = () => {
      if (cat === 'family' && !f.body.value.trim()) f.body.value = TPL;
      else if (cat !== 'family' && f.body.value === TPL) f.body.value = '';
    };
    f.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { cat = b.dataset.cat; setCat(); applyTpl(); });
    setCat(); if (!old) applyTpl();
    const pf = $app.querySelector('#pf');
    if (pf) {
      $app.querySelector('[data-pick]').onclick = () => pf.click();
      pf.onchange = async () => {
        const files = [...pf.files].slice(0, C.photo.max - photos.length); pf.value = '';
        toast('사진을 준비하고 있습니다…');
        for (const file of files) { try { photos.push(await shrinkPhoto(file)); photosChanged = true; } catch (e) { toast(e.message); } }
        draw();
      };
      draw();
    }
    f.onsubmit = async e => {
      e.preventDefault(); const b = f.querySelector('button[type=submit]'); busy(b, true, '올리는 중…');
      try {
        const data = {cat, title: f.title.value.trim(), body: f.body.value.trim()};
        if (old) { await S.updatePost(id, data); if (photosChanged) await S.setPhotos(old, photos); toast('수정했습니다'); location.replace('#post/' + id); }
        else { const x = await S.addPost(data, photos); toast('글을 올렸습니다'); boardTab = ''; location.replace('#post/' + x.id); }
      } catch (err) { console.error(err); toast('올리지 못했습니다. 사진 수를 줄여 다시 해 주세요.'); busy(b, false); }
    };
  }

  /* ---------- 일정 ---------- */
  function eventCard(e) {
    const d = new Date(e.date + 'T00:00:00'), a = e.attend || {}, mine = a[me.id];
    const yes = Object.values(a).filter(v => v === 'y').length, no = Object.values(a).filter(v => v === 'n').length;
    const past = e.date < todayStr;
    return `<div class="evcard"><span class="datebox ${e.important ? 'imp' : ''}"><small>${d.getMonth() + 1}월</small><b>${d.getDate()}</b><small>${DOW[d.getDay()]}</small></span>
      <span class="grow"><span class="t">${esc(e.title)}</span><div class="s">${[e.time, e.place].filter(Boolean).map(esc).join(' · ') || kdate(e.date)}</div>
      <div class="s">참석 ${yes}명 · 불참 ${no}명${me.admin ? ` · <a href="#" data-who="${e.id}">명단</a> · <a href="#" data-edev="${e.id}">수정</a>` : ''}</div>
      ${past ? '' : `<div class="attend"><button class="y ${mine === 'y' ? 'on' : ''}" data-att="${e.id}" data-v="y">참석</button><button class="n ${mine === 'n' ? 'on' : ''}" data-att="${e.id}" data-v="n">불참</button></div>`}
      ${e.place && !past ? `<div class="btns" style="margin-top:6px"><a class="btn line sm" href="${mapHref(e.place.replace(/\(.*?\)/g, ''))}" target="_blank" rel="noopener">${ic('map', 16)} 길찾기</a><button class="btn line sm" data-ics="${e.id}">${ic('cal', 16)} 내 달력에</button></div>` : ''}
      </span></div>`;
  }
  function eventEditSheet(e, after) {
    sheet('일정 수정', `<form id="ef">
      <div class="field"><label>모임 이름<em>*</em></label><input class="input" name="title" required value="${esc(e.title)}"></div>
      <div class="two"><div class="field"><label>날짜<em>*</em></label><input class="input" type="date" name="date" required value="${esc(e.date)}"></div>
      <div class="field"><label>시간</label><input class="input" type="time" name="time" value="${esc(e.time || '')}"></div></div>
      <div class="field"><label>장소</label><input class="input" name="place" value="${esc(e.place || '')}"></div>
      <label class="check"><input type="checkbox" name="important" ${e.important ? 'checked' : ''}><span>중요 모임으로 표시</span></label>
      <div class="hint" style="margin-bottom:10px">참석 표시는 그대로 남습니다.</div>
      <button class="btn" type="submit">수정 완료</button></form>`, (el, close) => {
      const ef = el.querySelector('#ef');
      ef.onsubmit = async ev => { ev.preventDefault(); await S.updateEvent(e.id, {title: ef.title.value.trim(), date: ef.date.value, time: ef.time.value, place: ef.place.value.trim(), important: ef.important.checked}); close(); toast('일정을 수정했습니다'); after(); };
    });
  }
  function bindAttend(events, again) {
    $app.querySelectorAll('[data-edev]').forEach(b => b.onclick = ev => { ev.preventDefault(); eventEditSheet(events.find(x => x.id === b.dataset.edev), again); });
    $app.querySelectorAll('[data-att]').forEach(b => b.onclick = async () => {
      const e = events.find(x => x.id === b.dataset.att), cur = (e.attend || {})[me.id];
      await S.setAttend(e.id, cur === b.dataset.v ? null : b.dataset.v);
      toast(cur === b.dataset.v ? '표시를 지웠습니다' : b.dataset.v === 'y' ? '참석으로 표시했습니다' : '불참으로 표시했습니다'); again();
    });
    $app.querySelectorAll('[data-who]').forEach(b => b.onclick = async ev => {
      ev.preventDefault();
      const e = events.find(x => x.id === b.dataset.who), ms = await S.listMembers('approved'), a = e.attend || {};
      const nm = v => ms.filter(m => a[m.id] === v).map(m => `${esc(m.name)}(${esc(m.church)})`).join(', ') || '없음';
      const none = ms.filter(m => !a[m.id]).length;
      sheet(e.title, `<p class="small"><b>참석</b><br>${nm('y')}</p><p class="small"><b>불참</b><br>${nm('n')}</p><p class="small muted">아직 표시 안 함 ${none}명</p><button class="btn" data-x>닫기</button>`, (el, close) => el.querySelector('[data-x]').onclick = close);
    });
    $app.querySelectorAll('[data-ics]').forEach(b => b.onclick = () => {
      const e = events.find(x => x.id === b.dataset.ics); if (!e) return;
      const t = e.time ? e.time.replace(':', '') + '00' : '';
      const start = e.date.replace(/-/g, '') + (t ? 'T' + t : '');
      const end = t ? e.date.replace(/-/g, '') + 'T' + String(+t.slice(0, 2) + 2).padStart(2, '0') + t.slice(2) : ymd(new Date(new Date(e.date + 'T00:00:00').getTime() + 864e5)).replace(/-/g, '');
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//sdb-elders//KO', 'BEGIN:VEVENT', 'UID:' + e.id + '@sdb',
        (t ? 'DTSTART;TZID=Asia/Seoul:' : 'DTSTART;VALUE=DATE:') + start, (t ? 'DTEND;TZID=Asia/Seoul:' : 'DTEND;VALUE=DATE:') + end,
        'SUMMARY:[장로회] ' + e.title, e.place ? 'LOCATION:' + e.place : '', 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], {type: 'text/calendar'})); a.download = `${e.date}_${e.title}.ics`; a.click();
      toast('휴대폰 달력에 추가할 파일을 열었습니다');
    });
  }
  let calY = TODAY.getFullYear(), calM = TODAY.getMonth(), calSel = '';
  async function viewCalendar() {
    const events = await S.listEvents();
    const first = new Date(calY, calM, 1), start = first.getDay(), days = new Date(calY, calM + 1, 0).getDate();
    const has = new Set(events.map(e => e.date));
    let cells = '';
    for (let i = 0; i < start; i++) cells += `<span class="d other"></span>`;
    for (let d = 1; d <= days; d++) {
      const s = ymd(new Date(calY, calM, d)), dow = (start + d - 1) % 7;
      cells += `<button class="d ${dow === 0 ? 'sun' : ''} ${s === todayStr ? 'today' : ''} ${s === calSel ? 'sel' : ''}" data-d="${s}">${d}${has.has(s) ? '<i></i>' : ''}</button>`;
    }
    const upcoming = events.filter(e => e.date >= todayStr);
    const shown = calSel ? events.filter(e => e.date === calSel) : upcoming;
    $app.innerHTML = frame({title: '일정', sub: C.appName, tab: 'calendar', body: `
      <div class="cal">
        <div class="head"><button data-m="-1" aria-label="이전 달">${ic('left', 20, 2.2)}</button><b>${calY}년 ${calM + 1}월</b><button data-m="1" aria-label="다음 달">${ic('right', 20, 2.2)}</button></div>
        <div class="grid">${DOW.map(d => `<span class="dow">${d}</span>`).join('')}${cells}</div>
      </div>
      <h2 class="sec">${calSel ? kdate(calSel) : '앞으로의 일정'}${calSel ? ' <button data-all>앞으로의 일정 보기</button>' : ''}</h2>
      ${shown.map(eventCard).join('') || `<div class="list"><div class="empty">${calSel ? '이날 일정이 없습니다' : '예정된 일정이 없습니다'}</div></div>`}`,
      fab: me.admin ? `<button class="btn fab" data-go="#admin/event">${ic('plus', 22)} 일정 등록</button>` : ''});
    bindCommon(); bindAttend(events, viewCalendar);
    $app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { calM += +b.dataset.m; if (calM < 0) { calM = 11; calY--; } if (calM > 11) { calM = 0; calY++; } viewCalendar(); });
    $app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { calSel = calSel === b.dataset.d ? '' : b.dataset.d; viewCalendar(); });
    const al = $app.querySelector('[data-all]'); if (al) al.onclick = () => { calSel = ''; viewCalendar(); };
  }

  /* ---------- 회원 명부 ---------- */
  let memQ = '';
  let memSc = '';
  async function viewMembers() {
    const all = (await S.listMembers('approved')).sort((a, b) => SICHALS.indexOf(sichalOf(a.church)) - SICHALS.indexOf(sichalOf(b.church)) || a.church.localeCompare(b.church, 'ko') || a.name.localeCompare(b.name, 'ko'));
    const draw = () => {
      const q = memQ.trim();
      const rows = all.filter(m => (!q || (m.name + m.church + (m.office || '')).includes(q)) && (!memSc || sichalOf(m.church) === memSc));
      const officers = rows.filter(m => m.office).sort((a, b) => C.offices.indexOf(a.office) - C.offices.indexOf(b.office));
      const groups = {}; rows.forEach(m => { const k = sichalOf(m.church) + '|' + m.church; (groups[k] = groups[k] || []).push(m); });
      const one = m => `<div class="mem"><span class="avatar">${esc(m.name.slice(0, 1))}</span><span class="grow"><span class="t">${esc(m.name)} ${m.office ? `<span class="pill gold">${esc(m.office)}</span>` : ''}${m.admin ? ` <span class="pill navy">${roleName(m)}</span>` : ''}</span><span class="s">${esc(shortS(sichalOf(m.church)))} · ${esc(m.church)}교회 · ${esc(m.type || '')}</span></span>
        ${m.phone ? `<a class="call" href="${smsHref(m.phone)}" aria-label="${esc(m.name)} 문자">${ic('msg', 20)}</a><a class="call" href="${telHref(m.phone)}" aria-label="${esc(m.name)} 전화">${ic('phone', 20)}</a>` : ''}</div>`;
      $app.querySelector('#ml').innerHTML =
        (!q && !memSc && officers.length ? `<h2 class="sec">임원</h2><div class="list">${officers.map(one).join('')}</div>` : '') +
        `<h2 class="sec">${memSc ? esc(memSc) : '시찰·교회별'} <span class="muted small">${rows.length}명</span></h2><div class="list">${Object.keys(groups).map(g => { const [sc, ch] = g.split('|'); return `<div class="grp">${esc(shortS(sc))} · ${esc(ch)}교회 · ${groups[g].length}명</div>${groups[g].map(one).join('')}`; }).join('') || '<div class="empty">찾는 분이 없습니다</div>'}</div>`;
    };
    $app.innerHTML = frame({title: '회원 명부', sub: `승인된 회원 ${all.length}명`, tab: 'members', body: `
      <div class="search">${ic('search', 20)}<input class="input" id="q" type="search" placeholder="이름·교회로 찾기" value="${esc(memQ)}"></div>
      <div id="sc">${sichalSeg(memSc)}</div>
      <div id="ml"></div>
      <p class="hint" style="margin:12px 2px 0">명부는 승인된 회원만 볼 수 있습니다. 외부로 옮기지 말아 주세요.</p>`});
    bindCommon(); draw();
    $app.querySelector('#q').oninput = e => { memQ = e.target.value; draw(); };
    const bindSc = () => $app.querySelectorAll('#sc [data-sc]').forEach(b => b.onclick = () => { memSc = b.dataset.sc; $app.querySelector('#sc').innerHTML = sichalSeg(memSc); bindSc(); draw(); });
    bindSc();
  }

  /* ---------- 자료실 · 교회 ---------- */
  async function viewFiles() {
    const files = await S.listFiles();
    $app.innerHTML = frame({title: '자료실', sub: '회칙 · 회의록 · 회비', back: true, tab: 'more', body: `
      <div class="list">${files.map(f => {
        const textOnly = f.body && !safeUrl(f.url);
        return textOnly
          ? `<a class="row" href="#file/${f.id}"><span class="datebox">${ic('news', 22)}</span><span class="grow"><span class="t">${esc(f.title)}</span><span class="s">${esc(f.memo || '')}${f.memo ? ' · ' : ''}${kdate(f.createdAt)}</span></span><span class="chev">${ic('chev', 18)}</span></a>`
          : f.body
          ? `<a class="row" href="#file/${f.id}"><span class="datebox">${ic('folder', 22)}</span><span class="grow"><span class="t">${esc(f.title)}</span><span class="s">글 + 링크 · ${kdate(f.createdAt)}</span></span><span class="chev">${ic('chev', 18)}</span></a>`
          : `<a class="row" href="${esc(safeUrl(f.url) || '#')}" target="_blank" rel="noopener"><span class="datebox">${ic('folder', 22)}</span><span class="grow"><span class="t">${esc(f.title)}</span><span class="s">${esc(f.memo || '')}${f.memo ? ' · ' : ''}${kdate(f.createdAt)}</span></span><span class="chev">${ic('ext', 18)}</span></a>`;
      }).join('') || '<div class="empty">등록된 자료가 없습니다</div>'}</div>
      <div class="note">자료 파일(한글·PDF·엑셀)은 구글 드라이브 등에 두고 링크로 연결합니다. 회칙·연락처 안내처럼 글로 된 자료는 바로 적어서 올릴 수도 있습니다.</div>`,
      fab: me.admin ? `<button class="btn fab" data-go="#admin/files">${ic('plus', 22)} 자료 등록</button>` : ''});
    bindCommon();
  }
  function fileEditSheet(f, after) {
    sheet('자료 수정', `<form id="ef">
      <div class="field"><label>자료 이름<em>*</em></label><input class="input" name="title" required value="${esc(f.title)}"></div>
      <div class="field"><label>링크 주소</label><input class="input" name="url" type="url" value="${esc(f.url || '')}"></div>
      <div class="field"><label>내용 (글로 등록)</label><textarea class="input" name="body" style="min-height:160px">${esc(f.body || '')}</textarea></div>
      <div class="field"><label>설명 (선택)</label><input class="input" name="memo" value="${esc(f.memo || '')}"></div>
      <button class="btn" type="submit">수정 완료</button></form>`, (el, close) => {
      const ef = el.querySelector('#ef');
      ef.onsubmit = async ev => {
        ev.preventDefault();
        const raw = ef.url.value.trim(), u = safeUrl(raw), body = ef.body.value.trim();
        if (raw && !u) return toast('링크는 https:// 로 시작하는 주소를 넣어 주세요');
        if (!u && !body) return toast('링크 주소나 내용 중 하나는 넣어 주세요');
        await S.updateFile(f.id, {title: ef.title.value.trim(), url: u, body, memo: ef.memo.value.trim()}); close(); toast('자료를 수정했습니다'); after();
      };
    });
  }
  async function viewFile(id) {
    const f = (await S.listFiles()).find(x => x.id === id); if (!f) return go('#files');
    const u = safeUrl(f.url);
    $app.innerHTML = frame({title: '자료실', back: true, tab: 'more', body: `
      <div class="card article">
        <h3>${esc(f.title)}</h3>
        <div class="meta">${kdate(f.createdAt)}${f.memo ? ' · ' + esc(f.memo) : ''}</div>
        <div class="body">${esc(f.body || '')}</div>
        ${u ? `<div class="btns"><a class="btn soft" href="${esc(u)}" target="_blank" rel="noopener">${ic('ext', 18)} 링크 자료 열기</a></div>` : ''}
      </div>
      <div class="btns"><button class="btn line" data-share>${ic('share', 18)} 공유</button></div>
      ${me.admin ? `<div class="btns"><button class="btn soft" data-edf>${ic('pen', 18)} 수정</button><button class="btn danger" data-delf>삭제</button></div>` : ''}`});
    bindCommon();
    const edf = $app.querySelector('[data-edf]'); if (edf) edf.onclick = () => fileEditSheet(f, () => viewFile(id));
    const dlf = $app.querySelector('[data-delf]'); if (dlf) dlf.onclick = async () => { if (await confirmBox('이 자료를 삭제할까요?', '삭제')) { await S.deleteFile(id); toast('삭제했습니다'); go('#files'); } };
    $app.querySelector('[data-share]').onclick = () => shareText(f.title, `[${C.appName} 자료실] ${f.title}\n\n${f.body || ''}${u ? '\n' + u : ''}`);
  }
  function viewChurches() {
    $app.innerHTML = frame({title: '서울동북노회 소속교회', sub: `${CH.length}개 교회`, back: true, tab: 'more', body: `
      <div class="search">${ic('search', 20)}<input class="input" id="q" type="search" placeholder="교회 이름·지역·목사님으로 찾기"></div>
      <div id="sc"></div>
      <div id="cl"></div>`});
    bindCommon();
    let sc = '', q = '';
    const draw = () => {
      $app.querySelector('#sc').innerHTML = sichalSeg(sc);
      $app.querySelectorAll('#sc [data-sc]').forEach(b => b.onclick = () => { sc = b.dataset.sc; draw(); });
      const rows = CH.filter(c => (!q || (c[0] + c[1] + c[2]).includes(q)) && (!sc || c[4] === sc));
      $app.querySelector('#cl').innerHTML = C.sichals.filter(s => rows.some(c => c[4] === s)).map(s => `<h2 class="sec">${esc(s)} <span class="muted small">${rows.filter(c => c[4] === s).length}곳</span></h2>` + rows.filter(c => c[4] === s).map(c => `
      <div class="church"><div class="nm">${esc(c[0])}교회</div>${c[1] ? `<div class="ps">담임 ${esc(c[1])} 목사</div>` : ''}<div class="ad">${esc(c[2].replace(/^\d{5}\s*/, ''))}</div>
      <div class="acts">${c[3] ? `<a href="${telHref(c[3])}">${ic('phone', 16)} 전화</a>` : ''}<a href="${mapHref(c[2])}" target="_blank" rel="noopener">${ic('map', 16)} 길찾기</a></div></div>`).join('')).join('') || '<div class="list"><div class="empty">찾는 교회가 없습니다</div></div>';
    };
    draw();
    $app.querySelector('#q').oninput = e => { q = e.target.value.trim(); draw(); };
  }

  /* ---------- 유튜브 설교 ---------- */
  /* 채널 주소나 채널 ID에서 'UC…' 채널 ID를 찾아냅니다. @이름 주소만 있으면 채널 열기만 됩니다 */
  function parseYt(input) {
    const t = String(input || '').trim();
    const m = t.match(/(UC[A-Za-z0-9_-]{22})/);
    const channelId = m ? m[1] : '';
    let url = safeUrl(t) && /youtube\.com|youtu\.be/i.test(t) ? t : '';
    if (!url && channelId) url = 'https://www.youtube.com/channel/' + channelId;
    if (!url && /^@[\w.-]+$/.test(t)) url = 'https://www.youtube.com/' + t;
    return {channelId, url};
  }
  let ytSc = '';
  async function viewYoutube() {
    const all = (await S.listYoutube()).sort((a, b) => SICHALS.indexOf(sichalOf(a.church)) - SICHALS.indexOf(sichalOf(b.church)) || a.church.localeCompare(b.church, 'ko'));
    const list = all.filter(y => !ytSc || sichalOf(y.church) === ytSc);
    const pastor = name => { const c = CH.find(x => x[0] === name); return c && c[1] ? `담임 ${c[1]} 목사` : ''; };
    $app.innerHTML = frame({title: '유튜브 설교', sub: '서울동북노회 목사님들의 설교 말씀', back: true, tab: 'more', body: `
      ${all.length ? sichalSeg(ytSc) : ''}
      ${list.map((y, i) => `${i === 0 || sichalOf(list[i - 1].church) !== sichalOf(y.church) ? `<h2 class="sec">${esc(sichalOf(y.church))}</h2>` : ''}<div class="ytcard">
        <div class="yth"><span class="ytico">${ic('play', 34)}</span><span class="grow"><b>${esc(y.church)}교회</b><span class="s">${esc([pastor(y.church), y.memo].filter(Boolean).join(' · '))}</span></span></div>
        ${y.channelId
          ? `<button class="ytv" data-play="${esc(y.channelId)}"><span class="ytbig">${ic('play', 64)}</span><span>최신 설교 영상 보기</span></button>`
          : `<div class="ytv none"><span class="small">이 채널은 앱 안에서 바로 보기가 준비되지 않았습니다.<br>아래 [유튜브에서 열기]를 눌러 주세요.</span></div>`}
        <div class="btns" style="margin-top:10px">${y.url ? `<a class="btn line sm" href="${esc(y.url)}" target="_blank" rel="noopener">유튜브에서 열기</a>` : ''}${me.admin ? `<button class="btn soft sm" data-edy="${y.id}">수정</button><button class="btn danger sm" data-dely="${y.id}">삭제</button>` : ''}</div>
      </div>`).join('') || `<div class="list"><div class="empty">아직 등록된 교회 채널이 없습니다.${me.admin ? '<br>아래 [채널 등록]을 눌러 추가해 주세요.' : ''}</div></div>`}
      <p class="hint" style="margin:12px 2px 0">영상을 누르면 그 교회 채널에 가장 최근에 올라온 영상부터 재생됩니다. 와이파이에서 보시면 데이터 걱정이 없습니다.</p>`,
      fab: me.admin ? `<button class="btn fab" data-addy>${ic('plus', 22)} 채널 등록</button>` : ''});
    bindCommon();
    $app.querySelectorAll('[data-play]').forEach(b => b.onclick = () => {
      $app.querySelectorAll('.ytframe').forEach(f => { const btn = f._btn; f.replaceWith(btn); });
      const wrap = document.createElement('div'); wrap.className = 'ytframe'; wrap._btn = b;
      const list = 'UU' + b.dataset.play.slice(2);
      wrap.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(list)}&autoplay=1&rel=0" title="최신 설교 영상" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`;
      b.replaceWith(wrap);
    });
    $app.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { ytSc = b.dataset.sc; viewYoutube(); });
    const ay = $app.querySelector('[data-addy]'); if (ay) ay.onclick = () => ytSheet(null);
    $app.querySelectorAll('[data-edy]').forEach(b => b.onclick = () => ytSheet(list.find(x => x.id === b.dataset.edy)));
    $app.querySelectorAll('[data-dely]').forEach(b => b.onclick = async () => { if (await confirmBox('이 교회 채널을 목록에서 뺄까요?', '삭제')) { await S.deleteYoutube(b.dataset.dely); toast('삭제했습니다'); viewYoutube(); } });
  }
  function ytSheet(y) {
    sheet(y ? '채널 수정' : '유튜브 채널 등록', `<form id="yf">
      <div class="field"><label>교회<em>*</em></label><select class="input" name="church" required>${churchOptions(y ? y.church : '')}</select></div>
      <div class="field"><label>유튜브 채널 주소 또는 채널 ID<em>*</em></label><input class="input" name="ch" required value="${esc(y ? (y.channelId || y.url) : '')}" placeholder="https://www.youtube.com/channel/UC…">
        <div class="hint">앱 안에서 최신 영상을 바로 보려면 <b>UC로 시작하는 채널 ID</b>가 들어간 주소가 필요합니다.<br>PC 유튜브에서 그 교회 채널 › 채널 소개(더보기) › <b>채널 공유 › 채널 ID 복사</b>로 얻을 수 있습니다. @이름 주소만 넣으면 '유튜브에서 열기'만 됩니다.</div></div>
      <div class="field"><label>설명 (선택)</label><input class="input" name="memo" value="${esc(y ? y.memo || '' : '')}" placeholder="예) 주일 2부 예배 실황"></div>
      <button class="btn" type="submit">${y ? '수정 완료' : '등록'}</button></form>`, (el, close) => {
      const f = el.querySelector('#yf');
      f.onsubmit = async e => {
        e.preventDefault();
        const p = parseYt(f.ch.value);
        if (!p.channelId && !p.url) return toast('유튜브 채널 주소(https://…)나 UC로 시작하는 채널 ID를 넣어 주세요');
        const data = {church: f.church.value, channelId: p.channelId, url: p.url, memo: f.memo.value.trim()};
        if (y) await S.updateYoutube(y.id, data); else await S.addYoutube(data);
        close(); toast(p.channelId ? '등록했습니다' : '등록했습니다 (채널 ID가 없어 유튜브에서 열기만 됩니다)'); viewYoutube();
      };
    });
  }

  /* ---------- 더보기 · 알림 ---------- */
  function viewMore() {
    const fs = localStorage.getItem('sdb_fs') || 'm';
    $app.innerHTML = frame({title: '더보기', sub: C.appName, tab: 'more', body: `
      <div class="card"><b>${esc(me.name)} 장로님</b>${me.office ? ` <span class="pill gold">${esc(me.office)}</span>` : ''}${me.admin ? ` <span class="pill navy">${roleName(me)}</span>` : ''}
        <div class="small muted">${esc(me.church)}교회 · ${esc(me.type || '')} · ${esc(me.phone || '')}</div>
        <div class="btns"><button class="btn line sm" data-myedit>내 정보 고치기</button></div></div>
      <div class="list" style="margin-top:12px">
        <a class="row" href="#files"><span class="grow"><span class="t">자료실</span><span class="s">회칙·회의록·회비 내역</span></span><span class="chev">${ic('chev', 18)}</span></a>
        <a class="row" href="#churches"><span class="grow"><span class="t">노회 소속교회</span><span class="s">${CH.length}개 교회 · 전화·길찾기</span></span><span class="chev">${ic('chev', 18)}</span></a>
        <a class="row" href="#youtube"><span class="ytico">${ic('play', 30)}</span><span class="grow"><span class="t">유튜브 설교</span><span class="s">서울동북노회 목사님들의 설교 말씀</span></span><span class="chev">${ic('chev', 18)}</span></a>
        ${isStandalone() ? '' : `<button class="row" data-putapp><span class="grow"><span class="t">앱 설치</span></span><span class="chev">${ic('chev', 18)}</span></button>`}
        <button class="row" data-invite><span class="grow"><span class="t">앱 설치 안내 공유</span><span class="s">다른 장로님께 설치 방법 보내기</span></span><span class="chev">${ic('share', 18)}</span></button>
        ${me.admin ? `<a class="row" href="#admin"><span class="grow"><span class="t">${roleName(me)} 화면</span><span class="s">${isTop() ? '가입 승인 · 운영자 지정 · 등록' : '공지 · 일정 · 자료 등록'}</span></span><span class="chev">${ic('chev', 18)}</span></a>` : ''}
      </div>
      <h2 class="sec">글자 크기</h2>
      <div class="seg">${[['m', '보통'], ['l', '크게'], ['xl', '아주 크게']].map(([k, l]) => `<button data-fs="${k}" class="${fs === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <h2 class="sec">앱 정보</h2>
      <div class="list">
        <a class="row" href="privacy.html" target="_blank"><span class="grow"><span class="t">개인정보처리방침</span></span><span class="chev">${ic('chev', 18)}</span></a>
        <div class="row" style="cursor:default"><span class="grow"><span class="t">버전</span></span><span class="muted small">${C.version}${S.mode === 'demo' ? ' (체험판)' : ''}</span></div>
      </div>
      <div class="btns" style="justify-content:center"><button class="btn line sm" style="flex:0 0 auto;min-width:140px" data-logout>${ic('logout', 18)} ${S.mode === 'demo' ? '체험 마치기' : '로그아웃'}</button></div>
      <div class="foot">${esc(C.fullName)}<br>${esc(C.copyright)}</div>
      <div class="tinylink">${S.mode === 'live' ? `<button data-out>회원 탈퇴</button>` : `<button data-reset>체험 자료 초기화</button>`}</div>`});
    bindCommon();
    $app.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => { localStorage.setItem('sdb_fs', b.dataset.fs); applyFs(); viewMore(); });
    $app.querySelector('[data-invite]').onclick = () => shareText(C.appName + ' 앱 설치 안내', INVITE);
    $app.querySelector('[data-logout]').onclick = async () => {
      if (await confirmBox(S.mode === 'demo' ? '체험을 마치고 첫 화면으로 갈까요?' : '로그아웃할까요?', '확인')) { await S.logout(); me = null; location.hash = ''; route(); }
    };
    const out = $app.querySelector('[data-out]');
    if (out) out.onclick = async () => { if (await confirmBox('정말 회원 탈퇴를 하시겠습니까?\n탈퇴하면 회원 정보가 지워지고, 다시 쓰시려면 가입 신청과 승인을 새로 받으셔야 합니다.', '탈퇴 계속') && await confirmBox('마지막 확인입니다.\n정말 탈퇴할까요?', '탈퇴')) { await S.withdraw(); me = null; location.hash = ''; route(); } };
    const rs = $app.querySelector('[data-reset]');
    if (rs) rs.onclick = async () => { if (await confirmBox('체험 중 입력한 내용을 모두 지울까요?', '지우기')) { await S.resetDemo(); me = null; location.hash = ''; route(); } };
    $app.querySelector('[data-myedit]').onclick = () => sheet('내 정보 고치기', `<form id="mf">
        <div class="field"><label>성함</label><input class="input" name="name" value="${esc(me.name)}" required></div>
        <div class="field"><label>구분</label><select class="input" name="type">${C.elderTypes.map(t => `<option ${t === me.type ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
        <div class="field"><label>휴대폰</label><input class="input" name="phone" type="tel" value="${esc(me.phone || '')}" required></div>
        <div class="hint" style="margin-bottom:12px">교회를 옮기셨으면 관리자에게 말씀해 주세요.</div>
        <button class="btn" type="submit">저장</button></form>`, (el, close) => {
      const f = el.querySelector('#mf');
      f.onsubmit = async e => { e.preventDefault(); me = await S.updateMe({name: f.name.value.trim(), type: f.type.value, phone: f.phone.value.trim()}); close(); toast('저장했습니다'); viewMore(); };
    });
  }
  function applyFs() { const fs = localStorage.getItem('sdb_fs') || 'm'; document.documentElement.className = fs === 'm' ? '' : 'fs-' + fs; }

  async function viewAlerts() {
    const ns = await S.listNotifications();
    $app.innerHTML = frame({title: '알림', back: true, tab: 'home', body: `
      <div class="list">${ns.map(n => `<a class="row ${n.read ? '' : 'unread'}" href="#${esc(n.link || 'home')}"><span class="grow"><span class="t">${esc(n.title)}</span><span class="s">${esc(n.body)} · ${kdt(n.createdAt)}</span></span><span class="chev">${ic('chev', 18)}</span></a>`).join('') || '<div class="empty">새 알림이 없습니다</div>'}</div>
      <div class="note small">새 공지·일정·게시글, 내 글의 댓글 소식이 여기에 모입니다.</div>`});
    bindCommon();
    await S.markNotificationsRead(); unread = 0;
    const dot = $app.querySelector('.iconbtn .dot'); if (dot) dot.remove();
  }

  /* ---------- 관리자 ---------- */
  async function viewAdmin(sub) {
    if (!me.admin) return go('#home');
    const top = isTop();
    sub = sub || (top ? 'members' : 'notice');
    if (!top && (sub === 'members' || sub === 'backup')) sub = 'notice';
    const pend = top ? await S.listMembers('pending') : [];
    const tabs = [['members', '회원 관리' + (pend.length ? ` ${pend.length}` : '')], ['notice', '공지'], ['event', '일정'], ['files', '자료실'], ['backup', '백업']].filter(t => top || (t[0] !== 'members' && t[0] !== 'backup'));
    let body = `<div class="seg">${tabs.map(([k, l]) => `<button class="${sub === k ? 'on' : ''}" data-go="#admin/${k}">${l}</button>`).join('')}</div>`;

    if (sub === 'backup') return viewBackup(body);
    if (sub === 'members') {
      const ok = (await S.listMembers('approved')).sort((a, b) => (b.admin - a.admin) || a.church.localeCompare(b.church, 'ko'));
      const admins = ok.filter(m => m.admin).length;
      body += `<div class="stat"><div><b>${ok.length}</b><span>승인 회원</span></div><div><b>${pend.length}</b><span>승인 대기</span></div><div><b>${admins}</b><span>관리자·운영자</span></div></div>
        <h2 class="sec">가입 승인 대기 ${pend.length}명</h2>
        ${pend.length ? '<p class="hint" style="margin:-4px 2px 10px">성함·휴대폰이 잘못 적혀 있으면 고친 뒤 [승인]을 누르세요. 고친 내용으로 저장됩니다.</p>' : ''}
        ${pend.map(m => `<div class="card" style="margin-bottom:10px">
          <div class="two"><div class="field" style="margin-bottom:8px"><label>성함</label><input class="input" data-pn="${m.id}" value="${esc(m.name)}"></div>
          <div class="field" style="margin-bottom:8px"><label>휴대폰</label><input class="input" type="tel" inputmode="tel" data-pp="${m.id}" value="${esc(m.phone || '')}"></div></div>
          ${/[A-Za-z]/.test(m.name) ? '<div class="note gold small" style="margin:0 0 8px">영문 이름으로 가입하셨습니다. 한글 성함으로 고쳐서 승인해 주세요.</div>' : ''}
          <div class="small muted">${esc(m.church)}교회 · ${esc(m.type)} · ${kdt(m.createdAt)}${m.email ? ' · ' + esc(m.email) : ''}</div>
          <div class="btns"><button class="btn sm" data-ok="${m.id}">승인</button><button class="btn danger sm" data-no="${m.id}">반려</button><a class="btn line sm" href="${telHref(m.phone)}">${ic('phone', 16)} 확인 전화</a></div></div>`).join('') || '<div class="list"><div class="empty">승인 대기 중인 신청이 없습니다</div></div>'}
        <h2 class="sec">승인된 회원 ${ok.length}명</h2>
        <p class="hint" style="margin:-4px 2px 10px">이름을 누르면 성함·휴대폰을 고치거나, 직책을 정하거나, 운영자로 지정할 수 있습니다.</p>
        <div class="list">${ok.map(m => `<button class="row" data-m="${m.id}"><span class="grow"><span class="t">${esc(m.name)} ${m.office ? `<span class="pill gold">${esc(m.office)}</span>` : ''} ${m.admin ? `<span class="pill navy">${roleName(m)}</span>` : ''}</span><span class="s">${esc(m.church)}교회 · ${esc(m.type || '')}</span></span><span class="chev">${ic('chev', 18)}</span></button>`).join('')}</div>`;
      $app.innerHTML = frame({title: '관리자', sub: C.appName, back: true, tab: 'home', body}); bindCommon();
      $app.querySelectorAll('[data-ok]').forEach(b => b.onclick = async () => {
        const id = b.dataset.ok, m = pend.find(x => x.id === id);
        const name = $app.querySelector(`[data-pn="${id}"]`).value.trim(), phone = $app.querySelector(`[data-pp="${id}"]`).value.trim();
        if (!name) return toast('성함을 적어 주세요');
        busy(b, true, '승인 중…');
        if (name !== m.name || phone !== (m.phone || '')) await S.setMember(id, {name, phone});
        await S.setMemberStatus(id, 'approved'); await viewAdmin('members'); smsSheet({...m, name, phone});
      });
      $app.querySelectorAll('[data-no]').forEach(b => b.onclick = async () => { if (await confirmBox('가입 신청을 반려할까요?', '반려')) { await S.setMemberStatus(b.dataset.no, 'rejected'); viewAdmin('members'); } });
      $app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => memberSheet(ok.find(m => m.id === b.dataset.m), admins));
      return;
    }
    if (sub === 'notice') {
      body += `<form id="f">
        <div class="field"><label>제목<em>*</em></label><input class="input" name="title" required maxlength="60"><div class="hint">알림에 그대로 뜹니다. 30자 안쪽이 보기 좋습니다.</div></div>
        <div class="field"><label>내용<em>*</em></label><textarea class="input" name="body" required style="min-height:160px"></textarea></div>
        <div class="field"><label>첨부 자료 주소 (선택)</label><input class="input" name="link" type="url" placeholder="구글 드라이브 링크 등"></div>
        <label class="check"><input type="checkbox" name="pinned"><span>필독 공지로 맨 위에 고정</span></label>
        <label class="check"><input type="checkbox" name="urgent"><span>긴급 공지 (알림에 [긴급] 표시)</span></label>
        <button class="btn" type="submit">등록하고 전체 회원에게 알리기</button></form>`;
    }
    const evs = sub === 'event' ? (await S.listEvents()).filter(e => e.date >= todayStr) : [];
    if (sub === 'event') {
      body += `<form id="f">
        <div class="field"><label>모임 이름<em>*</em></label><input class="input" name="title" required placeholder="예) 1월 월례회"></div>
        <div class="two"><div class="field"><label>날짜<em>*</em></label><input class="input" type="date" name="date" required value="${todayStr}"></div>
        <div class="field"><label>시간</label><input class="input" type="time" name="time" value="11:00"></div></div>
        <div class="field"><label>장소</label><input class="input" name="place" placeholder="예) 마석교회"></div>
        <label class="check"><input type="checkbox" name="important"><span>중요 모임으로 표시</span></label>
        <button class="btn" type="submit">일정 등록하고 알리기</button></form>
        <h2 class="sec">앞으로의 일정</h2>
        <div class="list">${evs.map(e => `<div class="row" style="cursor:default"><span class="grow"><span class="t">${esc(e.title)}</span><span class="s">${kdate(e.date)} ${esc(e.time || '')} ${esc(e.place || '')}</span></span><button class="btn soft sm" data-edev="${e.id}">수정</button> <button class="btn danger sm" data-delev="${e.id}">삭제</button></div>`).join('') || '<div class="empty">등록된 일정이 없습니다</div>'}</div>`;
    }
    const fl = sub === 'files' ? await S.listFiles() : [];
    if (sub === 'files') {
      body += `<form id="f">
        <div class="field"><label>자료 이름<em>*</em></label><input class="input" name="title" required placeholder="예) 2026년 12월 월례회 회의록"></div>
        <div class="field"><label>링크 주소</label><input class="input" name="url" type="url" placeholder="https://drive.google.com/..."><div class="hint">구글 드라이브에서 [공유 › 링크가 있는 모든 사용자]로 바꾼 뒤 링크를 복사해 붙여 넣으세요.</div></div>
        <div class="field"><label>내용 (글로 등록)</label><textarea class="input" name="body" style="min-height:160px" placeholder="회칙, 회비 안내, 연락처 등 글로 된 자료를 바로 적어 주세요"></textarea><div class="hint">링크와 내용 중 하나만 있어도 되고, 둘 다 넣어도 됩니다.</div></div>
        <div class="field"><label>설명 (선택)</label><input class="input" name="memo"></div>
        <button class="btn" type="submit">자료 등록</button></form>
        <h2 class="sec">등록된 자료</h2>
        <div class="list">${fl.map(x => `<div class="row" style="cursor:default"><span class="grow"><span class="t">${esc(x.title)}</span><span class="s">${x.body ? '글' : '링크'}${x.body && safeUrl(x.url) ? '+링크' : ''} · ${kdate(x.createdAt)}</span></span><button class="btn soft sm" data-edf="${x.id}">수정</button> <button class="btn danger sm" data-delf="${x.id}">삭제</button></div>`).join('') || '<div class="empty">없습니다</div>'}</div>`;
    }
    $app.innerHTML = frame({title: '관리자', sub: C.appName, back: true, tab: 'home', body}); bindCommon();
    const f = $app.querySelector('#f');
    if (sub === 'notice') f.onsubmit = async e => {
      e.preventDefault();
      await S.addNotice({title: f.title.value.trim(), body: f.body.value.trim(), link: safeUrl(f.link.value.trim()), pinned: f.pinned.checked, urgent: f.urgent.checked});
      toast('공지를 등록하고 알림을 보냈습니다'); go('#notices');
    };
    if (sub === 'event') {
      f.onsubmit = async e => { e.preventDefault(); await S.addEvent({title: f.title.value.trim(), date: f.date.value, time: f.time.value, place: f.place.value.trim(), important: f.important.checked}); toast('일정을 등록했습니다'); viewAdmin('event'); };
      $app.querySelectorAll('[data-edev]').forEach(b => b.onclick = () => eventEditSheet(evs.find(x => x.id === b.dataset.edev), () => viewAdmin('event')));
      $app.querySelectorAll('[data-delev]').forEach(b => b.onclick = async () => { if (await confirmBox('이 일정을 삭제할까요? 참석 표시도 함께 지워집니다.', '삭제')) { await S.deleteEvent(b.dataset.delev); viewAdmin('event'); } });
    }
    if (sub === 'files') {
      f.onsubmit = async e => {
        e.preventDefault();
        const raw = f.url.value.trim(), u = safeUrl(raw), body = f.body.value.trim();
        if (raw && !u) return toast('링크는 https:// 로 시작하는 주소를 넣어 주세요');
        if (!u && !body) return toast('링크 주소나 내용 중 하나는 넣어 주세요');
        await S.addFile({title: f.title.value.trim(), url: u, body, memo: f.memo.value.trim()}); toast('등록했습니다'); viewAdmin('files');
      };
      $app.querySelectorAll('[data-edf]').forEach(b => b.onclick = () => fileEditSheet(fl.find(x => x.id === b.dataset.edf), () => viewAdmin('files')));
      $app.querySelectorAll('[data-delf]').forEach(b => b.onclick = async () => { if (await confirmBox('이 자료를 목록에서 뺄까요? (드라이브 파일은 그대로 있습니다)', '삭제')) { await S.deleteFile(b.dataset.delf); viewAdmin('files'); } });
    }
  }
  /* ---------- 백업 ---------- */
  function viewBackup(body) {
    const last = localStorage.getItem('sdb_last_backup');
    body += `
      <div class="card">
        <b>전체 자료 백업</b>
        <p class="small muted" style="margin:6px 0 0">회원 명부, 공지, 게시글·댓글, 일정, 자료실을 한 파일로 내려받아 휴대폰이나 PC에 보관합니다. 무료 요금제에는 자동 백업이 없으니 <b>한 달에 한 번</b> 정도 받아 두시길 권합니다.</p>
        ${last ? `<div class="note ok">마지막 백업: ${kdt(last)} (이 기기)</div>` : `<div class="note gold">이 기기에서 아직 백업한 적이 없습니다.</div>`}
      </div>
      <h2 class="sec">① 읽기용 문서 (HTML)</h2>
      <div class="card">
        <p class="small" style="margin:0 0 10px">앱 없이도 인터넷 브라우저로 열어서 <b>바로 읽을 수 있는</b> 문서입니다. 사진도 함께 들어가고, 인쇄도 할 수 있습니다.</p>
        <button class="btn" data-bk="html">${ic('news', 20)} 읽기용 문서 내려받기</button>
      </div>
      <h2 class="sec">② 원본 데이터 (JSON)</h2>
      <div class="card">
        <p class="small" style="margin:0 0 10px">앱에 저장된 그대로의 자료입니다. 나중에 앱을 옮기거나 자료를 되살릴 때 개발자가 쓰는 파일입니다.</p>
        <label class="check" style="padding-top:0"><input type="checkbox" id="wp" checked><span class="small">사진도 포함 (파일이 커집니다)</span></label>
        <button class="btn line" data-bk="json">${ic('folder', 20)} 원본 데이터 내려받기</button>
      </div>
      <div class="note small">내려받은 파일에는 회원 연락처가 들어 있습니다. 카카오톡 단체방 등에 올리지 마시고, 장로님 개인 PC나 구글 드라이브(비공개)에 보관해 주세요.</div>`;
    $app.innerHTML = frame({title: '관리자', sub: C.appName, back: true, tab: 'home', body}); bindCommon();
    $app.querySelectorAll('[data-bk]').forEach(b => b.onclick = async () => {
      const kind = b.dataset.bk; busy(b, true, '자료를 모으는 중…');
      try {
        const withPhotos = kind === 'html' || $app.querySelector('#wp').checked;
        const data = await S.exportAll(withPhotos);
        const stamp = ymd(new Date()), at = new Date().toISOString();
        if (kind === 'json') {
          const blob = new Blob([JSON.stringify({app: C.appName, version: C.version, exportedAt: at, exportedBy: me.name, ...data}, null, 1)], {type: 'application/json'});
          download(blob, `서울동북노회장로회_백업_${stamp}.json`);
        } else {
          download(new Blob([backupHtml(data, at)], {type: 'text/html'}), `서울동북노회장로회_백업_${stamp}.html`);
        }
        localStorage.setItem('sdb_last_backup', at);
        toast('백업 파일을 내려받았습니다'); setTimeout(() => viewAdmin('backup'), 1200);
      } catch (e) { console.error(e); toast('백업하지 못했습니다: ' + (e.code || e.message)); busy(b, false); }
    });
  }
  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  /* 앱 없이 읽을 수 있는 백업 문서 */
  function backupHtml(d, at) {
    const img = src => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src || '') ? `<img src="${src}" alt="">` : '';
    const br = t => esc(t).replace(/\n/g, '<br>');
    const byNew = (a, b) => (b.createdAt || '').localeCompare(a.createdAt || '');
    const ms = (d.members || []).filter(m => m.status === 'approved').sort((a, b) => a.church.localeCompare(b.church, 'ko') || a.name.localeCompare(b.name, 'ko'));
    const posts = (d.posts || []).slice().sort(byNew);
    const cm = pid => (d.comments || []).filter(c => c.postId === pid).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    const ph = p => { let h = ''; for (let i = 0; i < (p.photoCount || 0); i++) h += img((d.photos || {})[p.id + '_' + i]); return h; };
    return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(C.appName)} 백업 ${kdate(at)}</title>
<style>body{font-family:'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif;max-width:820px;margin:0 auto;padding:24px 18px 60px;color:#1c2430;line-height:1.7;word-break:keep-all}
h1{color:#0b166e;margin:0}h2{color:#0b166e;border-bottom:2px solid #0b166e;padding-bottom:4px;margin-top:40px}
.meta{color:#7a8596;font-size:.85em}.item{border:1px solid #e3e7ed;border-radius:10px;padding:14px 16px;margin:12px 0;page-break-inside:avoid}
.item h3{margin:0 0 2px;font-size:1.05em}.tag{display:inline-block;background:#e7eaf7;color:#0b166e;border-radius:99px;padding:0 8px;font-size:.78em;margin-right:6px}
img{max-width:100%;border-radius:8px;margin-top:8px;display:block}.c{border-top:1px dashed #e3e7ed;margin-top:8px;padding-top:6px;font-size:.9em}
table{border-collapse:collapse;width:100%;font-size:.9em}td,th{border:1px solid #e3e7ed;padding:6px 8px;text-align:left}th{background:#f1f6f3}td:last-child,td:first-child{white-space:nowrap}
nav a{margin-right:12px;color:#0b166e}</style></head><body>
<h1>${esc(C.appName)} 전체 자료</h1>
<div class="meta">${esc(C.fullName)} · 백업 일시 ${kdate(at)} ${kdt(at).split(' ')[1]} · 백업한 사람 ${esc(me.name)}</div>
<p class="meta">이 문서에는 회원 연락처가 들어 있습니다. 외부에 공유하지 마세요.</p>
<nav><a href="#m">회원 명부(${ms.length})</a><a href="#n">공지(${(d.notices || []).length})</a><a href="#p">게시판(${posts.length})</a><a href="#e">일정(${(d.events || []).length})</a><a href="#f">자료실(${(d.files || []).length})</a></nav>
<h2 id="m">회원 명부</h2><table><tr><th>시찰</th><th>교회</th><th>성함</th><th>구분</th><th>직책</th><th>휴대폰</th></tr>
${ms.map(m => `<tr><td>${esc(shortS(sichalOf(m.church)))}</td><td>${esc(m.church)}</td><td>${esc(m.name)}</td><td>${esc(m.type || '')}</td><td>${esc(m.office || '')}${m.admin ? ` (${roleName(m)})` : ''}</td><td>${esc(m.phone || '')}</td></tr>`).join('')}</table>
<h2 id="n">공지</h2>${(d.notices || []).slice().sort(byNew).map(n => `<div class="item"><h3>${n.pinned ? '<span class="tag">필독</span>' : ''}${esc(n.title)}</h3><div class="meta">${kdate(n.createdAt)} · 관리자</div><div>${br(n.body)}</div>${safeUrl(n.link) ? `<div class="meta">첨부: ${esc(n.link)}</div>` : ''}</div>`).join('') || '<p class="meta">없음</p>'}
<h2 id="p">게시판</h2>${posts.map(p => `<div class="item"><h3><span class="tag">${esc(boardName(p.cat))}</span>${esc(p.title)}</h3><div class="meta">${esc(p.name)} · ${esc(p.church)} · ${kdate(p.createdAt)}</div><div>${br(p.body)}</div>${ph(p)}${cm(p.id).map(c => `<div class="c"><b>${esc(c.name)}</b> <span class="meta">${kdate(c.createdAt)}</span><br>${br(c.body)}</div>`).join('')}</div>`).join('') || '<p class="meta">없음</p>'}
<h2 id="e">일정</h2><table><tr><th>날짜</th><th>모임</th><th>시간·장소</th><th>참석</th></tr>
${(d.events || []).slice().sort((a, b) => a.date.localeCompare(b.date)).map(e => { const a = e.attend || {}; const y = Object.keys(a).filter(k => a[k] === 'y').map(k => (ms.find(m => m.id === k) || {}).name).filter(Boolean); return `<tr><td>${esc(e.date)}</td><td>${esc(e.title)}</td><td>${esc([e.time, e.place].filter(Boolean).join(' · '))}</td><td>${y.length}명${y.length ? ': ' + esc(y.join(', ')) : ''}</td></tr>`; }).join('')}</table>
<h2 id="f">자료실</h2>${(d.files || []).slice().sort(byNew).map(f => `<div class="item"><h3>${esc(f.title)}</h3><div class="meta">${kdate(f.createdAt)}${f.memo ? ' · ' + esc(f.memo) : ''}</div>${f.body ? `<div>${br(f.body)}</div>` : ''}${safeUrl(f.url) ? `<div class="meta">링크: ${esc(f.url)}</div>` : ''}</div>`).join('') || '<p class="meta">없음</p>'}
<p class="meta" style="margin-top:40px">${esc(C.copyright)}</p></body></html>`;
  }

  /* 회원 한 분 관리: 직책 · 관리자 지정/해제 · 교회 변경 · 명부에서 내보내기 */
  function memberSheet(m, adminCount) {
    if (!isTop()) return;
    const self = m.id === me.id, owner = isOwnerM(m);
    sheet(`${m.name} 장로`, `
      <div class="small muted" style="margin:-6px 0 14px">${esc(m.church)}교회 · ${esc(m.type || '')} · ${esc(m.phone || '')}</div>
      <div class="two"><div class="field"><label>성함</label><input class="input" id="mname" value="${esc(m.name)}"></div>
      <div class="field"><label>휴대폰</label><input class="input" id="mphone" type="tel" inputmode="tel" value="${esc(m.phone || '')}"></div></div>
      <div class="field"><label>구분</label><select class="input" id="mtype">${C.elderTypes.map(t => `<option ${t === m.type ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="field"><label>장로회 직책</label><select class="input" id="office"><option value="">(없음)</option>${C.offices.map(o => `<option ${o === m.office ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
      <div class="field"><label>소속 교회</label><select class="input" id="church">${churchOptions(m.church)}${CH.some(c => c[0] === m.church) ? '' : `<option selected>${esc(m.church)}</option>`}</select></div>
      <button class="btn" data-save>저장</button>
      ${m.phone ? `<div class="btns"><a class="btn line sm" href="${approvalSmsHref(m)}">${ic('msg', 16)} 승인 문자 보내기</a></div>` : ''}
      <div style="border-top:1px solid var(--line);margin:18px 0 12px"></div>
      <b class="small">운영자 권한</b>
      <p class="small muted" style="margin:4px 0 10px">운영자는 공지·일정·자료 등록과 수정, 부적절한 글·댓글 삭제를 할 수 있습니다. 가입 승인, 회원 명부 관리, 운영자 지정, 백업은 최고관리자만 합니다.</p>
      ${m.admin
        ? (owner ? '<div class="note">최고관리자는 해제할 수 없습니다.</div>' : `<button class="btn line" data-adm="0">운영자에서 해제</button>`)
        : `<button class="btn soft" data-adm="1">${ic('shield', 20)} 운영자로 지정</button>`}
      ${!self && !owner ? `<div class="btns"><button class="btn danger sm" data-kick>명부에서 내보내기</button></div>` : ''}`,
      (el, close) => {
        el.querySelector('[data-save]').onclick = async () => { const nm = el.querySelector('#mname').value.trim(); if (!nm) return toast('성함을 적어 주세요');
          await S.setMember(m.id, {name: nm, phone: el.querySelector('#mphone').value.trim(), type: el.querySelector('#mtype').value, office: el.querySelector('#office').value, church: el.querySelector('#church').value}); if (m.id === me.id) me = await S.refreshMe(); close(); toast('저장했습니다'); viewAdmin('members'); };
        const ad = el.querySelector('[data-adm]');
        if (ad) ad.onclick = async () => {
          const on = ad.dataset.adm === '1';
          if (!on && adminCount <= 1) return toast('관리자가 한 명은 있어야 합니다');
          if (!(await confirmBox(on ? `${m.name} 장로님을 운영자로 지정할까요?` : `${m.name} 장로님의 운영자 권한을 해제할까요?`, on ? '지정' : '해제'))) return;
          await S.setMember(m.id, {admin: on}); close(); toast(on ? '운영자로 지정했습니다' : '운영자에서 해제했습니다');
          if (self && !on) { me = await S.refreshMe(); go('#home'); } else viewAdmin('members');
        };
        const k = el.querySelector('[data-kick]');
        if (k) k.onclick = async () => { if (await confirmBox(`${m.name} 장로님을 명부에서 내보낼까요?\n다시 쓰시려면 가입 신청부터 해야 합니다.`, '내보내기')) { await S.removeMember(m.id); close(); toast('내보냈습니다'); viewAdmin('members'); } };
      });
  }

  /* ---------- 길잡이 ---------- */
  async function route() {
    window.scrollTo(0, 0);
    document.querySelectorAll('.sheet-bg').forEach(x => x.remove());
    if (!me) me = await S.currentUser();
    if (!me) return (S.mode === 'live' && S.isSignedIn()) ? viewSignup() : viewWelcome();
    if (me.status !== 'approved') return viewPending();
    if (needAppGate()) return viewUseApp();
    const [page, arg] = location.hash.replace(/^#/, '').split('/');
    await refreshBadges();
    switch (page) {
      case 'notices': return viewNotices();
      case 'notice': return viewNotice(arg);
      case 'noticeedit': return viewNoticeEdit(arg);
      case 'board': return viewBoard();
      case 'post': return viewPost(arg);
      case 'write': return viewWrite(arg);
      case 'calendar': return viewCalendar();
      case 'members': return viewMembers();
      case 'files': return viewFiles();
      case 'file': return viewFile(arg);
      case 'churches': return viewChurches();
      case 'youtube': return viewYoutube();
      case 'more': return viewMore();
      case 'alerts': return viewAlerts();
      case 'admin': return viewAdmin(arg);
      default: return viewHome();
    }
  }

  window.addEventListener('hashchange', route);
  applyFs();
  S.init().then(route).catch(err => {
    $app.innerHTML = `<div class="welcome"><h1>연결할 수 없습니다</h1><p class="sub">인터넷 연결을 확인한 뒤 다시 열어 주세요.</p><div class="card small muted">${esc(err.message || err)}</div></div>`;
  });
  if ('serviceWorker' in navigator && location.protocol === 'https:' && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
